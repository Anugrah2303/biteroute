"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import Button from "@/components/ui/Button";
import ImageUploader from "@/components/ui/ImageUploader";
import Input from "@/components/ui/Input";
import Loader from "@/components/ui/Loader";
import api from "@/lib/axios";
import { ApiResponse, ICategory, IProduct, IProductOption } from "@/interfaces";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { categorySlice, optionSlice, productSlice } from "@/store/slices/catalogSlices";
import { getErrorMessage } from "@/utils/getError";

interface FormState {
  name: string;
  description: string;
  category: string;
  basePrice: string;
  image: string;
  gallery: string[];
  sizes: { label: string; price: string }[];
  options: string[];
  isVeg: boolean;
  isAvailable: boolean;
}

const blank: FormState = {
  name: "",
  description: "",
  category: "",
  basePrice: "",
  image: "",
  gallery: [],
  sizes: [],
  options: [],
  isVeg: true,
  isAvailable: true
};

export default function ProductForm({ productId }: { productId?: string }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const categories = useAppSelector((state) => state.categories.items) as ICategory[];
  const options = useAppSelector((state) => state.options.items) as IProductOption[];
  const saving = useAppSelector((state) => state.products.saving);
  const [form, setForm] = useState<FormState>(blank);
  const [loading, setLoading] = useState(Boolean(productId));

  useEffect(() => {
    dispatch(categorySlice.fetchAll({ all: true }));
    dispatch(optionSlice.fetchAll({ all: true }));
  }, [dispatch]);

  useEffect(() => {
    if (!productId) return;
    api
      .get<ApiResponse<IProduct>>(`/products/${productId}`)
      .then(({ data }) => {
        const p = data.data;
        setForm({
          name: p.name,
          description: p.description,
          category: p.category?._id ?? "",
          basePrice: String(p.basePrice),
          image: p.image,
          gallery: p.gallery,
          sizes: p.sizes.map((s) => ({ label: s.label, price: String(s.price) })),
          options: p.options.map((o) => o._id),
          isVeg: p.isVeg,
          isAvailable: p.isAvailable
        });
      })
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
  }, [productId]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((current) => ({ ...current, [key]: value }));

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const body = {
      ...form,
      sizes: form.sizes.filter((s) => s.label.trim())
    };
    try {
      if (productId) {
        await dispatch(productSlice.updateOne({ id: productId, body })).unwrap();
        toast.success("Product updated");
      } else {
        await dispatch(productSlice.createOne(body)).unwrap();
        toast.success("Product created");
      }
      router.push("/admin/products");
    } catch (message) {
      toast.error(String(message));
    }
  }

  if (loading) return <Loader />;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="card space-y-4 p-5">
        <h2 className="font-semibold">Basic details</h2>
        <Input label="Name" value={form.name} onChange={(e) => set("name", e.target.value)} required maxLength={120} />
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-stone-700">Description</span>
          <textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={3} maxLength={1000} className="field" />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-stone-700">Category</span>
            <select value={form.category} onChange={(e) => set("category", e.target.value)} required className="field">
              <option value="">Select a category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <Input
            label="Base price"
            type="number"
            min={0}
            value={form.basePrice}
            onChange={(e) => set("basePrice", e.target.value)}
            required
          />
        </div>
        <div className="flex flex-wrap gap-6 text-sm font-medium">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.isVeg} onChange={(e) => set("isVeg", e.target.checked)} className="h-4 w-4 accent-orange-500" />
            Vegetarian
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) => set("isAvailable", e.target.checked)}
              className="h-4 w-4 accent-orange-500"
            />
            Available to order
          </label>
        </div>
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="font-semibold">Images</h2>
        <ImageUploader label="Main image" value={form.image} onChange={(url) => set("image", url)} />
        <div>
          <p className="mb-2 text-sm font-medium text-stone-700">Gallery</p>
          <div className="flex flex-wrap gap-4">
            {form.gallery.map((url, index) => (
              <ImageUploader
                key={index}
                label={`Photo ${index + 1}`}
                value={url}
                onChange={(next) =>
                  set("gallery", next ? form.gallery.map((u, i) => (i === index ? next : u)) : form.gallery.filter((_, i) => i !== index))
                }
              />
            ))}
          </div>
          {form.gallery.length < 8 && (
            <Button type="button" variant="outline" className="mt-3" onClick={() => set("gallery", [...form.gallery, ""])}>
              Add gallery photo
            </Button>
          )}
        </div>
      </section>

      <section className="card space-y-3 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Sizes</h2>
          <Button type="button" variant="outline" onClick={() => set("sizes", [...form.sizes, { label: "", price: "" }])}>
            Add size
          </Button>
        </div>
        <p className="text-sm text-stone-500">Leave empty for a single-size dish. When sizes exist, each size has its own full price.</p>
        {form.sizes.map((size, index) => (
          <div key={index} className="flex items-end gap-3">
            <Input
              label="Size"
              value={size.label}
              placeholder="Medium"
              onChange={(e) => set("sizes", form.sizes.map((s, i) => (i === index ? { ...s, label: e.target.value } : s)))}
            />
            <Input
              label="Price"
              type="number"
              min={0}
              value={size.price}
              onChange={(e) => set("sizes", form.sizes.map((s, i) => (i === index ? { ...s, price: e.target.value } : s)))}
            />
            <Button type="button" variant="ghost" onClick={() => set("sizes", form.sizes.filter((_, i) => i !== index))}>
              Remove
            </Button>
          </div>
        ))}
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="font-semibold">Extras customers can add</h2>
        {options.length === 0 ? (
          <p className="text-sm text-stone-500">Create options first under Product options.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {options.map((option) => (
              <label key={option._id} className="flex items-center gap-2 rounded-lg border border-stone-200 px-3 py-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.options.includes(option._id)}
                  onChange={() =>
                    set("options", form.options.includes(option._id) ? form.options.filter((id) => id !== option._id) : [...form.options, option._id])
                  }
                  className="h-4 w-4 accent-orange-500"
                />
                {option.name}
              </label>
            ))}
          </div>
        )}
      </section>

      <div className="flex gap-3">
        <Button type="submit" loading={saving}>
          {productId ? "Save changes" : "Create product"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push("/admin/products")}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

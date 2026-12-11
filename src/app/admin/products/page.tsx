"use client";

import Link from "next/link";
import { useEffect } from "react";
import toast from "react-hot-toast";
import ActiveBadge from "@/components/admin/ActiveBadge";
import Thumb from "@/components/admin/Thumb";
import AdminShell from "@/components/layout/AdminShell";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Loader from "@/components/ui/Loader";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { productSlice } from "@/store/slices/catalogSlices";
import { formatPrice } from "@/utils/format";

export default function AdminProductsPage() {
  const dispatch = useAppDispatch();
  const { items, loading } = useAppSelector((state) => state.products);

  useEffect(() => {
    dispatch(productSlice.fetchAll({ all: true }));
  }, [dispatch]);

  async function remove(id: string) {
    if (!window.confirm("Delete this product?")) return;
    try {
      await dispatch(productSlice.deleteOne(id)).unwrap();
      toast.success("Product deleted");
    } catch (message) {
      toast.error(String(message));
    }
  }

  return (
    <AdminShell>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        <Link href="/admin/products/new">
          <Button>Add product</Button>
        </Link>
      </div>
      {loading && items.length === 0 ? (
        <Loader />
      ) : items.length === 0 ? (
        <EmptyState title="No products yet" text="Add your first dish to build the menu." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
              <tr>
                <th className="px-4 py-3">Image</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Sizes</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((product) => (
                <tr key={product._id} className="border-b border-stone-100 last:border-0">
                  <td className="px-4 py-3">
                    <Thumb src={product.image} />
                  </td>
                  <td className="px-4 py-3 font-medium">{product.name}</td>
                  <td className="px-4 py-3">{product.category?.name}</td>
                  <td className="px-4 py-3">{formatPrice(product.basePrice)}</td>
                  <td className="px-4 py-3">{product.sizes.length || "-"}</td>
                  <td className="px-4 py-3">
                    <ActiveBadge active={product.isAvailable} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <Link href={`/admin/products/${product._id}`} className="mr-3 font-medium text-brand-600 hover:underline">
                      Edit
                    </Link>
                    <button onClick={() => remove(product._id)} className="font-medium text-red-600 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}

"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import PageShell from "@/components/layout/PageShell";
import ProductConfigurator from "@/components/product/ProductConfigurator";
import ProductGrid from "@/components/product/ProductGrid";
import Loader from "@/components/ui/Loader";
import EmptyState from "@/components/ui/EmptyState";
import api from "@/lib/axios";
import { ApiResponse, IProduct } from "@/interfaces";

export default function ProductPage() {
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<IProduct | null>(null);
  const [related, setRelated] = useState<IProduct[]>([]);
  const [activeImage, setActiveImage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      api.get<ApiResponse<IProduct>>(`/products/${params.id}`),
      api.get<ApiResponse<IProduct[]>>(`/products/${params.id}/related`)
    ])
      .then(([main, others]) => {
        if (cancelled) return;
        setProduct(main.data.data);
        setActiveImage(main.data.data.image);
        setRelated(others.data.data);
      })
      .catch(() => {
        if (!cancelled) setProduct(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  if (loading) {
    return (
      <PageShell>
        <Loader />
      </PageShell>
    );
  }

  if (!product) {
    return (
      <PageShell>
        <EmptyState title="Dish not found" text="It may have been removed from the menu." />
      </PageShell>
    );
  }

  const images = [product.image, ...product.gallery];

  return (
    <PageShell>
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <img src={activeImage} alt={product.name} className="aspect-square w-full rounded-2xl object-cover" />
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((image) => (
                <button
                  key={image}
                  onClick={() => setActiveImage(image)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${image === activeImage ? "border-brand-500" : "border-transparent"}`}
                >
                  <img src={image} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-brand-600">{product.category?.name}</p>
          <h1 className="mt-1 text-3xl font-bold">{product.name}</h1>
          <p className="mt-3 text-stone-600">{product.description || "A freshly prepared favourite from our kitchen."}</p>
          <div className="my-6 h-px bg-stone-200" />
          <ProductConfigurator product={product} />
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-4 text-2xl font-bold">You might also like</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </PageShell>
  );
}

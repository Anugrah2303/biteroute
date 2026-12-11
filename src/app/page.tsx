"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PageShell from "@/components/layout/PageShell";
import HeroSlider from "@/components/home/HeroSlider";
import CategoryFilter from "@/components/product/CategoryFilter";
import ProductGrid from "@/components/product/ProductGrid";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { categorySlice, productSlice } from "@/store/slices/catalogSlices";

export default function HomePage() {
  const dispatch = useAppDispatch();
  const categories = useAppSelector((state) => state.categories.items);
  const { items: products, loading } = useAppSelector((state) => state.products);
  const [active, setActive] = useState("");

  useEffect(() => {
    dispatch(categorySlice.fetchAll(undefined));
  }, [dispatch]);

  useEffect(() => {
    dispatch(productSlice.fetchAll(active ? { category: active, limit: 8 } : { limit: 8 }));
  }, [dispatch, active]);

  return (
    <PageShell>
      <HeroSlider />
      <section className="mt-10">
        <h2 className="mb-4 text-2xl font-bold">What are you craving?</h2>
        <CategoryFilter categories={categories} active={active} onChange={setActive} />
      </section>
      <section className="mt-6">
        <ProductGrid products={products} loading={loading} />
        <div className="mt-8 text-center">
          <Link href="/menu" className="rounded-lg border border-brand-500 px-6 py-2.5 text-sm font-semibold text-brand-600 hover:bg-brand-50">
            See the full menu
          </Link>
        </div>
      </section>
    </PageShell>
  );
}

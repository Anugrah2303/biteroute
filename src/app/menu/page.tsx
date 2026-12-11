"use client";

import { useEffect, useState } from "react";
import PageShell from "@/components/layout/PageShell";
import CategoryFilter from "@/components/product/CategoryFilter";
import ProductGrid from "@/components/product/ProductGrid";
import { useDebounce } from "@/hooks/useDebounce";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { categorySlice, productSlice } from "@/store/slices/catalogSlices";

export default function MenuPage() {
  const dispatch = useAppDispatch();
  const categories = useAppSelector((state) => state.categories.items);
  const { items: products, loading } = useAppSelector((state) => state.products);
  const [active, setActive] = useState("");
  const [search, setSearch] = useState("");
  const query = useDebounce(search);

  useEffect(() => {
    dispatch(categorySlice.fetchAll(undefined));
  }, [dispatch]);

  useEffect(() => {
    const params: Record<string, string> = {};
    if (active) params.category = active;
    if (query.trim()) params.q = query.trim();
    dispatch(productSlice.fetchAll(params));
  }, [dispatch, active, query]);

  return (
    <PageShell>
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-3xl font-bold">Our menu</h1>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search dishes"
          className="field md:max-w-xs"
        />
      </div>
      <CategoryFilter categories={categories} active={active} onChange={setActive} />
      <div className="mt-6">
        <ProductGrid products={products} loading={loading} />
      </div>
    </PageShell>
  );
}

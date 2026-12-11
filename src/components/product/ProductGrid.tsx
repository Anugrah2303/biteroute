"use client";

import { useState } from "react";
import EmptyState from "@/components/ui/EmptyState";
import Loader from "@/components/ui/Loader";
import { IProduct } from "@/interfaces";
import ProductCard from "./ProductCard";
import ProductModal from "./ProductModal";

interface ProductGridProps {
  products: IProduct[];
  loading?: boolean;
}

export default function ProductGrid({ products, loading }: ProductGridProps) {
  const [selected, setSelected] = useState<IProduct | null>(null);

  if (loading && products.length === 0) return <Loader label="Loading dishes" />;
  if (products.length === 0) return <EmptyState title="No dishes found" text="Try another category or search term." />;

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} onSelect={setSelected} />
        ))}
      </div>
      <ProductModal product={selected} onClose={() => setSelected(null)} />
    </>
  );
}

"use client";

import { useParams } from "next/navigation";
import AdminShell from "@/components/layout/AdminShell";
import ProductForm from "@/components/admin/ProductForm";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();

  return (
    <AdminShell>
      <h1 className="mb-4 text-2xl font-bold">Edit product</h1>
      <ProductForm productId={params.id} />
    </AdminShell>
  );
}

"use client";

import AdminShell from "@/components/layout/AdminShell";
import ProductForm from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <AdminShell>
      <h1 className="mb-4 text-2xl font-bold">Add product</h1>
      <ProductForm />
    </AdminShell>
  );
}

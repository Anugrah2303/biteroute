"use client";

import ActiveBadge from "@/components/admin/ActiveBadge";
import CrudManager from "@/components/admin/CrudManager";
import Thumb from "@/components/admin/Thumb";
import AdminShell from "@/components/layout/AdminShell";
import { ICategory } from "@/interfaces";
import { categorySlice } from "@/store/slices/catalogSlices";

export default function AdminCategoriesPage() {
  return (
    <AdminShell>
      <CrudManager<ICategory>
        title="Categories"
        singular="Category"
        stateKey="categories"
        slice={categorySlice}
        fields={[
          { name: "image", label: "Image", type: "image" },
          { name: "name", label: "Name", type: "text", required: true, maxLength: 60 },
          { name: "isActive", label: "Visible to customers", type: "checkbox" }
        ]}
        columns={[
          { label: "Image", render: (c) => <Thumb src={c.image} /> },
          { label: "Name", render: (c) => <span className="font-medium">{c.name}</span> },
          { label: "Slug", render: (c) => <span className="text-stone-500">{c.slug}</span> },
          { label: "Status", render: (c) => <ActiveBadge active={c.isActive} /> }
        ]}
        toValues={(c) => ({ image: c.image, name: c.name, isActive: c.isActive })}
      />
    </AdminShell>
  );
}

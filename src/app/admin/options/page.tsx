"use client";

import ActiveBadge from "@/components/admin/ActiveBadge";
import CrudManager from "@/components/admin/CrudManager";
import AdminShell from "@/components/layout/AdminShell";
import { IProductOption } from "@/interfaces";
import { optionSlice } from "@/store/slices/catalogSlices";
import { formatPrice } from "@/utils/format";

export default function AdminOptionsPage() {
  return (
    <AdminShell>
      <CrudManager<IProductOption>
        title="Product options"
        singular="Option"
        stateKey="options"
        slice={optionSlice}
        fields={[
          { name: "name", label: "Name", type: "text", required: true, placeholder: "Extra cheese", maxLength: 60 },
          { name: "price", label: "Extra price", type: "number", required: true },
          { name: "isActive", label: "Available", type: "checkbox" }
        ]}
        columns={[
          { label: "Name", render: (o) => <span className="font-medium">{o.name}</span> },
          { label: "Price", render: (o) => formatPrice(o.price) },
          { label: "Status", render: (o) => <ActiveBadge active={o.isActive} /> }
        ]}
        toValues={(o) => ({ name: o.name, price: String(o.price), isActive: o.isActive })}
      />
    </AdminShell>
  );
}

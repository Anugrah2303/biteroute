"use client";

import ActiveBadge from "@/components/admin/ActiveBadge";
import CrudManager from "@/components/admin/CrudManager";
import AdminShell from "@/components/layout/AdminShell";
import { IDeliveryArea } from "@/interfaces";
import { areaSlice } from "@/store/slices/catalogSlices";
import { formatPrice } from "@/utils/format";

export default function AdminDeliveryAreasPage() {
  return (
    <AdminShell>
      <CrudManager<IDeliveryArea>
        title="Delivery areas"
        singular="Area"
        stateKey="areas"
        slice={areaSlice}
        fields={[
          { name: "name", label: "Area name", type: "text", required: true, maxLength: 80 },
          { name: "pincode", label: "Pincode", type: "text", required: true, maxLength: 6 },
          { name: "deliveryFee", label: "Delivery fee", type: "number", required: true },
          { name: "minOrder", label: "Minimum order", type: "number" },
          { name: "isActive", label: "Accepting orders", type: "checkbox" }
        ]}
        columns={[
          { label: "Area", render: (a) => <span className="font-medium">{a.name}</span> },
          { label: "Pincode", render: (a) => a.pincode },
          { label: "Fee", render: (a) => formatPrice(a.deliveryFee) },
          { label: "Min order", render: (a) => formatPrice(a.minOrder) },
          { label: "Status", render: (a) => <ActiveBadge active={a.isActive} /> }
        ]}
        toValues={(a) => ({
          name: a.name,
          pincode: a.pincode,
          deliveryFee: String(a.deliveryFee),
          minOrder: String(a.minOrder),
          isActive: a.isActive
        })}
      />
    </AdminShell>
  );
}

"use client";

import ActiveBadge from "@/components/admin/ActiveBadge";
import CrudManager from "@/components/admin/CrudManager";
import SliderAiHelper from "@/components/admin/SliderAiHelper";
import Thumb from "@/components/admin/Thumb";
import AdminShell from "@/components/layout/AdminShell";
import { ISlider } from "@/interfaces";
import { sliderSlice } from "@/store/slices/catalogSlices";

export default function AdminSlidersPage() {
  return (
    <AdminShell>
      <CrudManager<ISlider>
        title="Sliders"
        singular="Slider"
        stateKey="sliders"
        slice={sliderSlice}
        fields={[
          { name: "imageUrl", label: "Banner image", type: "image" },
          { name: "title", label: "Title", type: "text", required: true, maxLength: 120 },
          { name: "subtitle", label: "Subtitle", type: "textarea", maxLength: 240 },
          { name: "link", label: "Link", type: "text", placeholder: "/menu" },
          { name: "order", label: "Display order", type: "number" },
          { name: "isActive", label: "Visible on homepage", type: "checkbox" }
        ]}
        columns={[
          { label: "Image", render: (s) => <Thumb src={s.imageUrl} /> },
          { label: "Title", render: (s) => <span className="font-medium">{s.title}</span> },
          { label: "Order", render: (s) => s.order },
          { label: "Status", render: (s) => <ActiveBadge active={s.isActive} /> }
        ]}
        toValues={(s) => ({
          imageUrl: s.imageUrl,
          title: s.title,
          subtitle: s.subtitle,
          link: s.link,
          order: String(s.order),
          isActive: s.isActive
        })}
        renderToolbar={({ setValues }) => <SliderAiHelper setValues={setValues} />}
      />
    </AdminShell>
  );
}

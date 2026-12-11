"use client";

import { ICategory } from "@/interfaces";

interface CategoryFilterProps {
  categories: ICategory[];
  active: string;
  onChange: (slug: string) => void;
}

export default function CategoryFilter({ categories, active, onChange }: CategoryFilterProps) {
  const pill = (slug: string, label: string, image?: string) => (
    <button
      key={slug || "all"}
      onClick={() => onChange(slug)}
      className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
        active === slug ? "border-brand-500 bg-brand-500 text-white" : "border-stone-300 bg-white hover:bg-stone-100"
      }`}
    >
      {image && <img src={image} alt="" className="h-5 w-5 rounded-full object-cover" />}
      {label}
    </button>
  );

  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {pill("", "All")}
      {categories.map((category) => pill(category.slug, category.name, category.image))}
    </div>
  );
}

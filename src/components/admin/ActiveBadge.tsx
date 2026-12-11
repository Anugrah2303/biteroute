export default function ActiveBadge({ active }: { active: boolean }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${active ? "bg-green-100 text-green-700" : "bg-stone-200 text-stone-600"}`}>
      {active ? "Active" : "Hidden"}
    </span>
  );
}

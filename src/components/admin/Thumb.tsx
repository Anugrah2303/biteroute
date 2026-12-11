export default function Thumb({ src }: { src: string }) {
  return src ? (
    <img src={src} alt="" className="h-10 w-14 rounded object-cover" />
  ) : (
    <span className="flex h-10 w-14 items-center justify-center rounded bg-stone-100 text-xs text-stone-400">None</span>
  );
}

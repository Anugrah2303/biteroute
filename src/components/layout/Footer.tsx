import { APP_NAME } from "@/constants";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-white py-8 text-center text-sm text-stone-500">
      <p>
        {new Date().getFullYear()} {APP_NAME}. Fresh food, delivered fast.
      </p>
    </footer>
  );
}

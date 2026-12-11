"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { IoCartOutline, IoRestaurant } from "react-icons/io5";
import { APP_NAME } from "@/constants";
import { Role } from "@/enums";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setCartOpen } from "@/store/slices/uiSlice";
import NotificationBell from "@/components/notification/NotificationBell";

export default function Navbar() {
  const { data: session, status } = useSession();
  const dispatch = useAppDispatch();
  const count = useAppSelector((state) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0));
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const isAdmin = session?.user?.role === Role.ADMIN;

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-xl font-extrabold text-brand-600">
          <IoRestaurant />
          {APP_NAME}
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          <Link href="/" className="hover:text-brand-600">
            Home
          </Link>
          <Link href="/menu" className="hover:text-brand-600">
            Menu
          </Link>
          {session && (
            <Link href={isAdmin ? "/admin" : "/user"} className="hover:text-brand-600">
              Dashboard
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-1">
          {session && <NotificationBell />}
          {!isAdmin && (
            <button
              onClick={() => (session ? dispatch(setCartOpen(true)) : (window.location.href = "/login"))}
              aria-label="Open cart"
              className="relative rounded-full p-2 hover:bg-stone-100"
            >
              <IoCartOutline size={24} />
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white">
                  {count}
                </span>
              )}
            </button>
          )}

          {status === "loading" && <span className="ml-2 h-8 w-20 animate-pulse rounded-lg bg-stone-100" />}

          {status === "unauthenticated" && (
            <div className="ml-2 flex items-center gap-2">
              <Link href="/login" className="rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-stone-100">
                Log in
              </Link>
              <Link href="/register" className="rounded-lg bg-brand-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-600">
                Sign up
              </Link>
            </div>
          )}

          {session && (
            <div ref={menuRef} className="relative ml-2">
              <button
                onClick={() => setMenuOpen((value) => !value)}
                className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-brand-100 text-sm font-bold text-brand-700"
              >
                {session.user.image ? (
                  <img src={session.user.image} alt="" className="h-full w-full object-cover" />
                ) : (
                  (session.user.name ?? "U").charAt(0).toUpperCase()
                )}
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-stone-200 bg-white text-sm shadow-xl">
                  <p className="truncate border-b border-stone-100 px-4 py-2 font-medium">{session.user.name}</p>
                  <Link
                    href={isAdmin ? "/admin" : "/user"}
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 hover:bg-stone-50"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href={isAdmin ? "/admin/profile" : "/user/profile"}
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 hover:bg-stone-50"
                  >
                    Profile
                  </Link>
                  <button
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="block w-full px-4 py-2 text-left text-red-600 hover:bg-red-50"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

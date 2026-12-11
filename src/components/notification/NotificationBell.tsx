"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { IoNotificationsOutline } from "react-icons/io5";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { markAllRead, markRead } from "@/store/slices/notificationSlice";
import { formatDate } from "@/utils/format";

export default function NotificationBell() {
  const dispatch = useAppDispatch();
  const { items, unread } = useAppSelector((state) => state.notifications);
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (wrapper.current && !wrapper.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={wrapper} className="relative">
      <button
        onClick={() => setOpen((value) => !value)}
        aria-label="Notifications"
        className="relative rounded-full p-2 hover:bg-stone-100"
      >
        <IoNotificationsOutline size={22} />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3">
            <span className="text-sm font-semibold">Notifications</span>
            {unread > 0 && (
              <button onClick={() => dispatch(markAllRead())} className="text-xs font-medium text-brand-600 hover:underline">
                Mark all as read
              </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 && <p className="px-4 py-8 text-center text-sm text-stone-500">Nothing here yet</p>}
            {items.map((item) => {
              const body = (
                <div className={`border-b border-stone-100 px-4 py-3 text-sm hover:bg-stone-50 ${item.isRead ? "" : "bg-brand-50"}`}>
                  <p className="font-medium">{item.title}</p>
                  <p className="mt-0.5 text-stone-600">{item.message}</p>
                  <p className="mt-1 text-xs text-stone-400">{formatDate(item.createdAt)}</p>
                </div>
              );
              const onClick = () => {
                if (!item.isRead) dispatch(markRead(item._id));
                setOpen(false);
              };
              return item.link ? (
                <Link key={item._id} href={item.link} onClick={onClick}>
                  {body}
                </Link>
              ) : (
                <div key={item._id} onClick={onClick} className="cursor-pointer">
                  {body}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

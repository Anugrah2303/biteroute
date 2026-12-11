"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { Role } from "@/enums";
import { NOTIFICATION_POLL_MS } from "@/constants";
import { useAppDispatch } from "@/store/hooks";
import { fetchCart, resetCart } from "@/store/slices/cartSlice";
import { fetchNotifications, resetNotifications } from "@/store/slices/notificationSlice";

export default function AppBootstrap() {
  const { status, data } = useSession();
  const dispatch = useAppDispatch();
  const role = data?.user?.role;

  useEffect(() => {
    if (status === "unauthenticated") {
      dispatch(resetCart());
      dispatch(resetNotifications());
      return;
    }
    if (status !== "authenticated") return;

    if (role !== Role.ADMIN) dispatch(fetchCart());
    dispatch(fetchNotifications());
    const timer = setInterval(() => dispatch(fetchNotifications()), NOTIFICATION_POLL_MS);
    return () => clearInterval(timer);
  }, [status, role, dispatch]);

  return null;
}

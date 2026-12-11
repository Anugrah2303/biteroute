"use client";

import { ReactNode } from "react";
import { Provider } from "react-redux";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "react-hot-toast";
import { store } from "@/store";
import AppBootstrap from "./AppBootstrap";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <Provider store={store}>
        <AppBootstrap />
        {children}
        <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
      </Provider>
    </SessionProvider>
  );
}

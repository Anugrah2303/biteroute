import type { Metadata } from "next";
import { ReactNode } from "react";
import "./globals.css";
import Providers from "@/components/layout/Providers";
import { APP_NAME } from "@/constants";

export const metadata: Metadata = {
  title: `${APP_NAME} | Food delivery`,
  description: "Order fresh food from your favourite kitchens and get it delivered fast."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

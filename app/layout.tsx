import type { Metadata, Viewport } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { AddItemProvider } from "@/components/add-item-provider";
import { BottomNav } from "@/components/bottom-nav";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["500", "600"],
  variable: "--font-fraunces",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "ClosetMate — Your AI stylist",
  description:
    "ClosetMate turns the clothes you already own into outfits, and tells you the one piece worth buying to complete the look.",
  applicationName: "ClosetMate",
  openGraph: {
    title: "ClosetMate — Your AI stylist",
    description:
      "ClosetMate turns the clothes you already own into outfits, and tells you the one piece worth buying to complete the look.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FAF8F5",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${outfit.variable} h-full antialiased`}
    >
      <body suppressHydrationWarning className="min-h-dvh overflow-x-hidden bg-paper">
        <div className="relative mx-auto min-h-dvh w-full max-w-[430px] overflow-x-clip bg-paper">
          <AddItemProvider>
            {children}
            <BottomNav />
          </AddItemProvider>
        </div>
      </body>
    </html>
  );
}

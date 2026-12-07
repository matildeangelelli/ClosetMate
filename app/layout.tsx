import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import { AddItemProvider } from "@/components/add-item-provider";
import { BottomNav } from "@/components/bottom-nav";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-bricolage",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "ClosetMate",
  description: "Build outfits from the clothes you already own.",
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
      className={`${bricolage.variable} ${inter.variable} h-full antialiased`}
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

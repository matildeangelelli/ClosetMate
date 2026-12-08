"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Layers, Plus, Shirt, ShoppingBag } from "lucide-react";
import { motion } from "framer-motion";
import { useAddItem } from "@/components/add-item-provider";

const leftTabs = [
  { href: "/", label: "Closet", icon: Shirt },
  { href: "/outfits", label: "Outfits", icon: Layers },
] as const;

const rightTabs = [
  { href: "/shop", label: "Shop", icon: ShoppingBag },
  { href: "/saved", label: "Saved", icon: Heart },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/" || pathname === "/rate";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function BottomNav() {
  const openAddItem = useAddItem();

  return (
    <motion.nav
      aria-label="Primary"
      suppressHydrationWarning
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom,0px))] left-1/2 z-40 flex w-[min(390px,calc(100%-2.5rem))] -translate-x-1/2 items-end rounded-full bg-card px-2 py-2 shadow-float"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      {leftTabs.map((tab) => (
        <NavTab key={tab.href} {...tab} />
      ))}
      <motion.button
        type="button"
        aria-label="Add item"
        suppressHydrationWarning
        onClick={openAddItem}
        whileTap={{ scale: 0.98 }}
        className="relative -top-4 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-card shadow-float"
      >
        <Plus aria-hidden="true" size={22} strokeWidth={1.5} />
      </motion.button>
      {rightTabs.map((tab) => (
        <NavTab key={tab.href} {...tab} />
      ))}
    </motion.nav>
  );
}

function NavTab({
  href,
  label,
  icon: Icon,
}: {
  href: string;
  label: string;
  icon: typeof Shirt;
}) {
  const pathname = usePathname();
  const active = isActive(pathname, href);

  return (
    <motion.div suppressHydrationWarning whileTap={{ scale: 0.98 }} className="flex-1">
      <Link
        href={href}
        suppressHydrationWarning
        aria-current={active ? "page" : undefined}
        className={`flex min-h-11 flex-col items-center justify-center gap-1 rounded-full px-2 ${
          active ? "text-ink" : "text-idle"
        }`}
      >
        <Icon aria-hidden="true" size={22} strokeWidth={1.5} />
        <span className="text-[10px] font-medium leading-none">{label}</span>
        <span
          className={`h-1 w-1 rounded-full ${active ? "bg-ink" : "bg-transparent"}`}
          aria-hidden="true"
        />
      </Link>
    </motion.div>
  );
}

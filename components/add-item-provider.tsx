"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { AddItemSheet } from "@/components/add-item-sheet";

const AddItemContext = createContext<(() => void) | null>(null);

export function useAddItem() {
  const open = useContext(AddItemContext);
  if (!open) {
    throw new Error("useAddItem must be used within AddItemProvider");
  }
  return open;
}

export function AddItemProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openAddItem = useCallback(() => setOpen(true), []);

  return (
    <AddItemContext.Provider value={openAddItem}>
      {children}
      <AddItemSheet open={open} onClose={() => setOpen(false)} />
    </AddItemContext.Provider>
  );
}

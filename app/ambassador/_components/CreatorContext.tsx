"use client";

import { createContext, useContext } from "react";
import type { Creator } from "@/services/dtos/ambassador";

interface CreatorValue {
  creator: Creator;
  setCreator: (creator: Creator) => void;
}

export const CreatorContext = createContext<CreatorValue | null>(null);

export function useCreator(): CreatorValue {
  const value = useContext(CreatorContext);
  if (!value) throw new Error("useCreator must be used inside PortalShell");
  return value;
}

"use client";

import { createContext, useContext, useCallback, type ReactNode } from "react";

const OnboardingContext = createContext<{
  openSurvey: () => void;
  closeSurvey: () => void;
} | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const openSurvey = useCallback(() => {}, []);
  const closeSurvey = useCallback(() => {}, []);

  return (
    <OnboardingContext.Provider value={{ openSurvey, closeSurvey }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error("useOnboarding must be used within OnboardingProvider");
  return ctx;
}

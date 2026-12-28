"use client";

import { useEffect } from "react";
import { MotionConfig } from "motion/react";
import { ToastProvider } from "@/components/ui/Toast";
import { CurrentStopProvider } from "@/components/CurrentStopContext";
import { watchKeyboard } from "@/lib/keyboard";

/** Client-side app providers. Mounted once in the root layout wrapping
 *  {children} — pages stay Server Components (children arrive as a prop). */
export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => watchKeyboard(), []);

  return (
    <MotionConfig reducedMotion="user">
      <CurrentStopProvider>
        <ToastProvider>{children}</ToastProvider>
      </CurrentStopProvider>
    </MotionConfig>
  );
}

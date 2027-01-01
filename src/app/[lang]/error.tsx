"use client";

import { useEffect } from "react";
import { RotateCw } from "lucide-react";
import { Mark } from "@/components/Brand";
import { Button } from "@/components/ui/Button";
import { useT } from "@/components/LanguageProvider";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useT();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-full flex items-center justify-center bg-canvas px-4">
      <div className="text-center max-w-sm">
        <div className="mb-4 flex justify-center">
          <Mark className="w-10" tone="light" />
        </div>
        <h1 className="text-2xl font-display uppercase text-ink">
          {t.errorPage.title}
        </h1>
        <p className="text-title text-ink-2 mt-1">
          {t.errorPage.body}
        </p>
        <div className="mt-5 flex justify-center">
          <Button variant="primary" onClick={reset}>
            <RotateCw size={14} aria-hidden="true" />
            {t.common.retry}
          </Button>
        </div>
      </div>
    </div>
  );
}

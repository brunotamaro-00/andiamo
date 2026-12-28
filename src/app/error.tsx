"use client";

import { useEffect } from "react";
import { RotateCw } from "lucide-react";
import { Mark } from "@/components/Brand";
import { Button } from "@/components/ui/Button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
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
          Algo salió mal
        </h1>
        <p className="text-title text-ink-2 mt-1">
          No pudimos cargar esta sección. Probá de nuevo.
        </p>
        <div className="mt-5 flex justify-center">
          <Button variant="primary" onClick={reset}>
            <RotateCw size={14} strokeWidth={1.5} aria-hidden="true" />
            Reintentar
          </Button>
        </div>
      </div>
    </div>
  );
}

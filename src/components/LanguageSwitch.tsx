"use client";

import { useState } from "react";
import { Languages } from "lucide-react";
import { useLang, useT } from "@/components/LanguageProvider";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { switchLang } from "@/lib/i18n/switch-lang";

/** Cambia entre español e inglés. El país ya eligió uno al entrar; esto es para
 *  quien prefiere el otro. Vive en /login, en la hoja de persona (como en
 *  Spitwise) y al pie de /general, que no tiene esa hoja. */
export function LanguageSwitch({ className, disabled }: { className?: string; disabled?: boolean }) {
  const lang = useLang();
  const t = useT();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const other = lang === "es" ? "en" : "es";

  function handleClick() {
    if (!navigator.onLine) {
      toast(t.language.offline, "error");
      return;
    }
    setBusy(true);
    void switchLang(other);
  }

  return (
    <Button type="button" variant="ghost" className={className} onClick={handleClick} disabled={busy || disabled}>
      <Languages size={16} aria-hidden="true" />
      <span lang={other}>{t.language.switchTo}</span>
    </Button>
  );
}

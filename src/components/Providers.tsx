"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { t, type Lang } from "@/lib/i18n";

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  T: typeof t.ar;
  dir: "rtl" | "ltr";
};

const C = createContext<Ctx | null>(null);

export function Providers({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ar");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const l = (localStorage.getItem("lang") as Lang) || "ar";
    const th = (localStorage.getItem("theme") as "light" | "dark") || "light";
    setLangState(l);
    setTheme(th);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    localStorage.setItem("lang", lang);
  }, [lang, mounted]);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme, mounted]);

  const setLang = (l: Lang) => setLangState(l);
  const toggleTheme = () => setTheme((p) => (p === "dark" ? "light" : "dark"));

  return (
    <C.Provider value={{ lang, setLang, theme, toggleTheme, T: t[lang], dir: lang === "ar" ? "rtl" : "ltr" }}>
      {children}
    </C.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(C);
  if (!ctx) throw new Error("useI18n must be used within Providers");
  return ctx;
}

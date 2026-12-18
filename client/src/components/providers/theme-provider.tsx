"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
type Theme = "light" | "dark";
const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void }>({ theme: "light", toggleTheme: () => undefined });
export function ThemeProvider({ children }: { children: ReactNode }) { const [theme, setTheme] = useState<Theme>("light");
  useEffect(() => { const saved = localStorage.getItem("ecocycle-theme"); const initial = saved === "dark" || saved === "light" ? saved : document.documentElement.classList.contains("dark") ? "dark" : "light"; setTheme(initial); document.documentElement.classList.toggle("dark", initial === "dark"); }, []);
  const toggleTheme = () => setTheme((current) => { const next = current === "light" ? "dark" : "light"; document.documentElement.classList.toggle("dark", next === "dark"); localStorage.setItem("ecocycle-theme", next); return next; });
  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}
export function useTheme() { return useContext(ThemeContext); }

"use client";
import { useEffect, useState } from "react";
export function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  try { localStorage.setItem("theme", t); } catch {}
}
export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const t = document.documentElement.getAttribute("data-theme") || localStorage.getItem("theme") || "bechedaw";
    setDark(t.includes("dark"));
  }, []);
  const toggle = () => { const t = dark ? "bechedaw" : "bechedaw-dark"; applyTheme(t); setDark(!dark); };
  return <button onClick={toggle} className="btn btn-ghost btn-circle" aria-label="Toggle theme" title="Toggle theme">{dark ? "☀️" : "🌙"}</button>;
}

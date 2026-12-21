"use client"; // runs in browser (needs click + localStorage)
import { useEffect, useState } from "react";

//theme function
export default function ThemeToggle() {

  const[theme, setTheme] = useState("light")

  useEffect(() => { //on page load, restore saved mode

    const saved = localStorage.getItem("theme") || "dark";
    setTheme(saved);
    document.documentElement.dataset.theme = saved;
  }, []); //[] Run this only one time

  function toggle() { // on click, flip dark <-> light
    const next = theme === "dark" ? "light" :"dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next); // remember choice
  }

  return (
    <button className="btn btn-quiet" onClick={toggle}>
      {theme === "dark" ? "☀ Light" : "☾ Dark"}
    </button>
  );
}
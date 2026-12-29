"use client";

import { useState } from "react";
import { email } from "./profile";

export default function CopyEmail() {
  const [label, setLabel] = useState("Copy email");
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setLabel("Copied");
    } catch {
      setLabel("Copy manually");
    }
    setTimeout(() => setLabel("Copy email"), 2500);
  }
  return (
    <button aria-live="polite" onClick={copy}>
      {label}
    </button>
  );
}

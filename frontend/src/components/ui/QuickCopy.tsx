"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useToast } from "@/components/providers";

export function QuickCopyButton({
  value,
  label,
}: {
  value?: string | null;
  label?: string;
}) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  if (!value) return null;

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(label ? `Copied ${label}: ${value}` : `Copied: ${value}`);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy to clipboard");
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={`Copy ${label || value}`}
      className="size-5 rounded hover:bg-primary/15 text-muted-foreground hover:text-primary inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
    >
      {copied ? (
        <Check className="size-3 text-emerald-500" />
      ) : (
        <Copy className="size-2.5" />
      )}
    </button>
  );
}

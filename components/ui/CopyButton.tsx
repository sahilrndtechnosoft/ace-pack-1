'use client';

import React, { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';

const COPIED_FEEDBACK_MS = 1500;

/** Small icon button that copies `value` to the clipboard and briefly shows a tick. */
export function CopyButton({ value, label }: { value: string; label: string }) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), COPIED_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [isCopied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setIsCopied(true);
    } catch (error) {
      // Clipboard can be blocked (insecure origin, permissions); the visible link still works.
      console.warn('Copy to clipboard failed', error);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={isCopied ? `${label} copied` : `Copy ${label}`}
      title={isCopied ? 'Copied' : `Copy ${label}`}
      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-gray-400 hover:text-[#b99750] hover:bg-[#b99750]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#b99750] transition-colors cursor-pointer"
    >
      {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
      <span className="sr-only" aria-live="polite">{isCopied ? 'Copied' : ''}</span>
    </button>
  );
}

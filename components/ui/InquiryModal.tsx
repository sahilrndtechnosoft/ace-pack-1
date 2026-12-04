'use client';

import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { FactoryInquiryForm } from '@/components/sections/FactoryInquiryForm';

interface InquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  sourcePage: string;
}

/** The site inquiry form in a popup, so a "contact us" button doesn't take the visitor off the page. */
export function InquiryModal({ isOpen, onClose, title = 'Send an Inquiry', sourcePage }: InquiryModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.__lenis?.stop();
    closeRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      window.__lenis?.start();
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
      data-lenis-prevent
      onClick={onClose}
      className="fixed inset-0 z-[1000] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6"
    >
      {/* Phones: bottom sheet. Larger screens: centred card. Header stays put; only the form scrolls. */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 48 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-[28px] bg-white text-[var(--ace-ink)] shadow-2xl sm:max-h-[90svh] sm:max-w-2xl sm:rounded-[28px]"
      >
        <div className="relative shrink-0 overflow-hidden bg-[#111518] px-5 pb-5 pt-3 text-white sm:px-8 sm:pb-6 sm:pt-6">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(207,161,68,0.35),transparent_65%)]" />
          <span aria-hidden="true" className="mx-auto mb-4 block h-1 w-10 rounded-full bg-white/25 sm:hidden" />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white cursor-pointer sm:right-5 sm:top-5"
          >
            <X className="h-5 w-5" />
          </button>
          <span className="relative text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#cfa144] sm:text-[11px]">
            Ace Packaging · Sales Desk
          </span>
          <h2 id="inquiry-modal-title" className="relative mt-1.5 pr-10 text-xl font-extrabold leading-tight sm:text-2xl">
            {title}
          </h2>
          <p className="relative mt-1.5 max-w-md text-xs leading-relaxed text-white/60 sm:text-sm">
            Tell us the sizes, quantities or branding you need and our sales team will get back to you.
          </p>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 sm:px-8 sm:pb-7 sm:pt-6">
          <FactoryInquiryForm sourcePage={sourcePage} showCompany={false} compact />
        </div>
      </motion.div>
    </div>,
    document.body
  );
}

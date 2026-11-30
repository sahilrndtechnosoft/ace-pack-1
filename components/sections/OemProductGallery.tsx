'use client';

import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { X, ChevronLeft, ChevronRight, ShieldCheck, Maximize2 } from 'lucide-react';
import { OEM_GALLERY_ITEMS } from '@/lib/cms/pages/oem';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger, Flip);

const AUTO_SCROLL_MS = 4000;

export interface OemGalleryItem {
  id: string | number;
  title: string;
  category: string;
  description: string;
  image: string;
  specs?: string[];
}

interface OemProductGalleryProps {
  badge?: string;
  heading?: string;
  lead?: string;
  items?: OemGalleryItem[];
  kind?: 'oem' | 'customization' | 'oem_customization';
}


export function OemProductGallery({
  badge = 'PRODUCT GALLERY',
  heading = 'Round Glass & Custom Product Showcase',
  lead = 'Photographs of custom Round Glass containers, bespoke colour closures, and precision IML mouldings engineered for leading QSR chains, beverage brands, and foodservice distributors.',
  items = OEM_GALLERY_ITEMS,
  kind = 'oem',
}: OemProductGalleryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const modalContentRef = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const swipeStart = useRef<number | null>(null);
  const didSwipe = useRef(false);

  const galleryItems = items && items.length > 0 ? items : OEM_GALLERY_ITEMS;
  const total = galleryItems.length;
  const [activeModalIdx, setActiveModalIdx] = useState<number | null>(null);
  const [start, setStart] = useState(0);
  const [perView, setPerView] = useState(3);
  // The card that just left the row stays mounted (hidden) so Flip can shrink it away.
  const [leaving, setLeaving] = useState<{ slot: number; forward: boolean } | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  // `start` counts steps without wrapping, so every card position (slot) has its own Flip id. Like the
  // original caterpillar, the product that leaves one end can re-enter at the other.
  const itemAt = (slot: number) => ((slot % total) + total) % total;
  const visible = Math.max(1, Math.min(perView, total));
  const slots = Array.from({ length: visible }, (_, i) => start + i);
  const current = itemAt(start);

  useEffect(() => {
    const queries = [window.matchMedia('(min-width: 1024px)'), window.matchMedia('(min-width: 640px)')];
    const update = () => setPerView(queries[0].matches ? 3 : queries[1].matches ? 2 : 1);
    update();
    queries.forEach((q) => q.addEventListener('change', update));
    return () => queries.forEach((q) => q.removeEventListener('change', update));
  }, []);

  // Intro: heading words rise and cards fade up when the section scrolls into view.
  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const intro = { trigger: root, start: 'top 75%' };
        gsap.from('[data-word]', { yPercent: 110, duration: 0.9, ease: 'power4.out', stagger: 0.05, scrollTrigger: intro });
        gsap.from('[data-fade]', { y: 24, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, scrollTrigger: intro });
        gsap.from('[data-flip-id]', { y: 80, opacity: 0, scale: 0.92, duration: 1, ease: 'power3.out', stagger: 0.12, scrollTrigger: intro, clearProps: 'transform,opacity' });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const step = useCallback(
    (forward: boolean) => {
      if (isAnimating || total < 2 || !rowRef.current) return;
      setIsAnimating(true);
      flipState.current = Flip.getState(rowRef.current.querySelectorAll('[data-flip-id]'));
      setLeaving({ slot: forward ? start : start + visible - 1, forward });
      setStart((s) => (forward ? s + 1 : s - 1));
    },
    [isAnimating, total, start, visible]
  );

  // After React re-renders the row: animate from the recorded layout (the "caterpillar" step).
  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state || !leaving || !rowRef.current) return;
    flipState.current = null;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const { forward } = leaving;
    Flip.from(state, {
      targets: rowRef.current.querySelectorAll('[data-flip-id]'),
      duration: reduce ? 0 : 0.7,
      ease: 'power3.inOut',
      absoluteOnLeave: true,
      onEnter: (els) =>
        gsap.fromTo(els, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: reduce ? 0 : 0.7, ease: 'power3.out', transformOrigin: forward ? 'bottom right' : 'bottom left' }),
      onLeave: (els) =>
        gsap.to(els, {
          opacity: 0,
          scale: 0,
          duration: reduce ? 0 : 0.6,
          ease: 'power3.in',
          transformOrigin: forward ? 'bottom left' : 'bottom right',
        }),
      onComplete: () => {
        setLeaving(null);
        setIsAnimating(false);
      },
    });
  }, [start, leaving]);

  // GSAP Modal entrance animation
  useEffect(() => {
    if (activeModalIdx !== null && modalRef.current && modalContentRef.current) {
      gsap.fromTo(modalRef.current, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power2.out' });
      gsap.fromTo(
        modalContentRef.current,
        { opacity: 0, scale: 0.95, y: 12 },
        { opacity: 1, scale: 1, y: 0, duration: 0.25, ease: 'power3.out' }
      );
    }
  }, [activeModalIdx]);

  // Lightbox: pause page scrolling while it is open.
  const isModalOpen = activeModalIdx !== null;
  useEffect(() => {
    if (!isModalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.__lenis?.stop();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.__lenis?.start();
    };
  }, [isModalOpen]);

  // Keyboard navigation for lightbox modal
  useEffect(() => {
    if (activeModalIdx === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModalIdx(null);
      else if (e.key === 'ArrowRight') setActiveModalIdx((prev) => (prev !== null ? (prev + 1) % total : 0));
      else if (e.key === 'ArrowLeft') setActiveModalIdx((prev) => (prev !== null ? (prev - 1 + total) % total : 0));
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModalIdx, total]);

  // Auto-scroll: advance one card at a time while the carousel is on screen. Hover, keyboard
  // focus, an open lightbox, a hidden tab or reduced-motion settings pause it.
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  }, [step]);
  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting), { threshold: 0.3 });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!isInView || isPaused || isModalOpen || total < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => {
      if (!document.hidden) stepRef.current(true);
    }, AUTO_SCROLL_MS);
    return () => clearInterval(timer);
  }, [isInView, isPaused, isModalOpen, total]);

  const activeItem = activeModalIdx !== null ? galleryItems[activeModalIdx] : null;
  const pad = (n: number) => String(n).padStart(2, '0');
  const navButton =
    'flex h-12 w-12 items-center justify-center rounded-full border border-[#1A1D20]/20 bg-white text-[#1A1D20] transition-colors hover:border-[#cfa144] hover:bg-[#cfa144] hover:text-[#111518] disabled:opacity-40 cursor-pointer';

  const card = (slot: number, hidden = false) => {
    const idx = itemAt(slot);
    const item = galleryItems[idx];
    return (
      <article
        key={`slot-${slot}`}
        data-flip-id={`oem-${slot}`}
        aria-hidden={hidden || undefined}
        className={`oem-card group ${hidden ? 'oem-card--leaving' : ''}`}
      >
        <button
          type="button"
          onClick={() => !didSwipe.current && setActiveModalIdx(idx)}
          aria-label={`View ${item.title}`}
          tabIndex={hidden ? -1 : undefined}
          className="absolute inset-0 z-10 cursor-zoom-in"
        />
        {/* Phones/tablets: photo on top, text below it. Desktop: photo fills the card, text overlays it. */}
        <div className="oem-card-media">
          <Image
            src={item.image}
            alt={item.title}
            fill
            sizes="(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 400px"
            className="object-contain lg:object-cover transition-transform duration-[1.2s] ease-out lg:group-hover:scale-110"
          />
          <div aria-hidden="true" className="oem-card-scrim absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
          <span aria-hidden="true" className="oem-card-index">{pad(idx + 1)}</span>
        </div>
        <div className="oem-card-body pointer-events-none relative z-[11] p-5 sm:p-6 lg:mt-auto lg:p-7">
          <span className="inline-block rounded-full border border-[#cfa144]/40 bg-[#cfa144]/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#a8812f] lg:text-[#e9cf93] backdrop-blur-sm">
            {item.category}
          </span>
          <h3 className="mt-3 text-xl font-extrabold leading-tight text-[#1A1D20] lg:text-white sm:text-2xl">{item.title}</h3>
          <div className="oem-card-more">
            <div className="min-h-0">
              <p className="pt-3 text-sm leading-relaxed text-gray-600 lg:text-white/75 line-clamp-3 text-justify hyphens-auto">{item.description}</p>
              {item.specs && item.specs.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {item.specs.map((spec, sIdx) => (
                    <li key={sIdx} className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F4] border border-[#E6DBC6] lg:border-transparent lg:bg-white/10 px-2.5 py-1 text-[11px] font-medium text-[#1A1D20] lg:text-white/90 backdrop-blur-sm">
                      <ShieldCheck size={11} className="text-[#cfa144]" aria-hidden="true" />
                      {spec}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#a8812f] lg:text-[#cfa144]">
            <Maximize2 size={13} aria-hidden="true" /> View details
          </span>
        </div>
      </article>
    );
  };

  return (
    <section ref={sectionRef} className="overflow-hidden bg-[#FAF8F4] text-[#1A1D20]">
      <div className="relative bg-[#FAF8F4] py-16 text-[#1A1D20] sm:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-0 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(207,161,68,0.14),transparent_65%)] blur-3xl" />

        <div className="container-custom relative">
          <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span data-fade className="mb-3 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#a8812f] sm:text-xs">
                <span className="h-px w-8 bg-[#cfa144]" aria-hidden="true" />
                {badge}
              </span>
              <h2 className="text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl lg:text-5xl" aria-label={heading}>
                {heading.split(' ').map((word, i) => (
                  <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                    <span data-word className="inline-block">{word}&nbsp;</span>
                  </span>
                ))}
              </h2>
              <p data-fade className="mt-4 text-sm leading-relaxed text-gray-600 sm:text-base text-justify hyphens-auto">
                {lead}
              </p>
            </div>

            {total > 1 && (
              <div data-fade className="flex shrink-0 items-center gap-4">
                <p className="text-sm font-semibold tabular-nums text-gray-500" aria-live="polite">
                  <span className="text-2xl font-black text-[#1A1D20]">{pad(current + 1)}</span> / {pad(total)}
                </p>
                <button type="button" onClick={() => step(false)} disabled={isAnimating} aria-label="Previous product" className={navButton}>
                  <ChevronLeft size={20} />
                </button>
                <button type="button" onClick={() => step(true)} disabled={isAnimating} aria-label="Next product" className={navButton}>
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
          </div>

          <div
            ref={rowRef}
            className="oem-row"
            style={{ ['--per-view' as string]: visible }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsPaused(false);
            }}
            onPointerDown={(e) => (swipeStart.current = e.pointerType === 'mouse' ? null : e.clientX)}
            onPointerUp={(e) => {
              const from = swipeStart.current;
              swipeStart.current = null;
              didSwipe.current = from !== null && Math.abs(e.clientX - from) > 40;
              if (from !== null && didSwipe.current) step(e.clientX < from);
            }}
          >
            {leaving?.forward && card(leaving.slot, true)}
            {slots.map((slot) => card(slot))}
            {leaving && !leaving.forward && card(leaving.slot, true)}
          </div>

          {total > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2" aria-hidden="true">
              {galleryItems.map((_, i) => (
                <span key={i} className={`h-1 rounded-full transition-all duration-500 ${i === current ? 'w-8 bg-[#cfa144]' : 'w-2 bg-[#1A1D20]/20'}`} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeItem && typeof document !== 'undefined' && createPortal(
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          data-lenis-prevent
          className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-sm"
          onClick={() => setActiveModalIdx(null)}
        >
          <div
            ref={modalContentRef}
            className="relative w-full max-w-5xl max-h-[92vh] overflow-hidden rounded-3xl bg-white text-[#1A1D20] shadow-2xl flex flex-col md:flex-row"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Photo fills its panel; arrows sit on the photo so they never cover the text */}
            <div className="relative w-full md:w-[58%] shrink-0 aspect-[4/3] md:aspect-auto md:min-h-[520px] bg-[#EFE7D8]">
              <Image src={activeItem.image} alt={activeItem.title} fill sizes="(max-width: 767px) 100vw, 600px" className="object-cover" priority />
              {galleryItems.length > 1 && (
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-3 sm:p-4">
                  <button
                    type="button"
                    onClick={() => setActiveModalIdx((prev) => (prev !== null ? (prev - 1 + galleryItems.length) % galleryItems.length : 0))}
                    aria-label="Previous product"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#1A1D20] shadow-md hover:bg-[#cfa144] transition-colors cursor-pointer"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-bold tabular-nums shadow-md">
                    {pad((activeModalIdx ?? 0) + 1)} / {pad(galleryItems.length)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveModalIdx((prev) => (prev !== null ? (prev + 1) % galleryItems.length : 0))}
                    aria-label="Next product"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#1A1D20] shadow-md hover:bg-[#cfa144] transition-colors cursor-pointer"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </div>

            <div className="relative flex-1 min-h-0 overflow-y-auto p-6 sm:p-8 flex flex-col">
              <button
                type="button"
                onClick={() => setActiveModalIdx(null)}
                aria-label="Close"
                className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full text-gray-500 hover:bg-[#FAF8F4] hover:text-[#1A1D20] transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>

              <span className="self-start pr-12 text-[11px] font-bold uppercase tracking-[0.14em] text-[#a8812f]">{activeItem.category}</span>
              <h3 className="mt-2 pr-8 text-xl sm:text-2xl font-extrabold leading-snug">{activeItem.title}</h3>
              <p className="mt-3 text-sm text-gray-600 leading-relaxed text-justify hyphens-auto">{activeItem.description}</p>

              {activeItem.specs && activeItem.specs.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-2">
                  {activeItem.specs.map((spec, i) => (
                    <li key={i} className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DBC6] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium">
                      <ShieldCheck size={13} className="text-[#a8812f] shrink-0" aria-hidden="true" />
                      {spec}
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-8 md:mt-auto md:pt-8">
                <Link
                  href="/contact-us"
                  className="inline-flex w-full items-center justify-center rounded-full bg-[#cfa144] hover:bg-[#b88c32] py-3.5 text-xs font-bold uppercase tracking-wider text-[#14171A] transition-colors"
                >
                  Request a Quote
                </Link>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}

export default OemProductGallery;

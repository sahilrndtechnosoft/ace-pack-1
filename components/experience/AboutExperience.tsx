'use client';
import '@/components/sections/resource-pages.css';

import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { aboutPage } from '@/lib/cms/pages/about';
import type { CmsPageContent } from '@/lib/cms/registry';

const ABOUT_DEFAULTS = Object.fromEntries(
  Object.entries(aboutPage.sections).map(([key, section]) => [key, section.content])
) as CmsPageContent<'about'>;
import { buildTextReveals, refreshOnSettle } from './experience-motion';
import { buildAboutMotion } from './about-motion';
import { ContactText } from '@/components/ui/ContactText';
import { getStatDisplay } from '@/lib/data/stat-display';
import { InquiryModal } from '@/components/ui/InquiryModal';
import './about.css';

gsap.registerPlugin(ScrollTrigger);

// Counts up from zero the first time it scrolls into view. Numbers group with
// commas to match the home page (1,500,000+), not the Indian lakh format.
function Count({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLElement>(null);
  // Same K/M shortening as the home page counters.
  const { target, decimals, suffix: statSuffix } = getStatDisplay(value, suffix);
  const format = useCallback(
    (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + statSuffix,
    [decimals, statSuffix]
  );
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      const counter = { value: 0 };
      gsap.to(counter, {
        value: target, duration: 1.6, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: () => { el.textContent = format(counter.value); },
      });
    });
    return () => ctx.revert();
  }, [target, format]);
  return <b ref={ref}>{format(target)}</b>;
}

export default function AboutExperience({ content = ABOUT_DEFAULTS, hidden = [] }: { content?: CmsPageContent<'about'>; hidden?: string[] } = {}) {
  const show = (key: keyof CmsPageContent<'about'>) => !hidden.includes(key);
  const root = useRef<HTMLDivElement>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const closeInquiry = useCallback(() => setInquiryOpen(false), []);

  const { hero, values, team, closing } = content;
  const stats = content.stats.stats;
  const journey = content.milestones.milestones;
  const desk = content.md_desk;

  useEffect(() => {
    const scope = root.current;
    if (!scope) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const motion = buildAboutMotion(scope);
    const text = buildTextReveals(scope);
    const settle = refreshOnSettle(scope);
    const refresh = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => { cancelAnimationFrame(refresh); settle(); text(); motion(); };
  }, []);

  return (
    <div ref={root} className="xa">
      {/* 00 — Hero */}
      {show('hero') && (
      <section className="xa-hero" id="about-hero">
        {/* Full-bleed photo: food sits on the right, the copy reads over the faded left side. */}
        <div className="xa-hero-media">
          <img src={hero.image} alt={hero.imageAlt || 'Ace Packaging'} width="1200" height="900" fetchPriority="high" />
        </div>
        <div className="xa-wrap">
          <div className="xa-hero-grid">
            <div className="xa-hero-copy">
              <span className="xp-eyebrow">{hero.eyebrow}</span>
              <h1 aria-label={Array.isArray(hero.title) ? hero.title.join(' ') : hero.title}>
                {(Array.isArray(hero.title) ? hero.title : [hero.title]).map((line: string, i: number) => (
                  <span className="xa-title-mask" key={line}><span>{i ? <em>{line}</em> : line}</span></span>
                ))}
              </h1>
              <p className="xa-hero-lead">{hero.lead}</p>
            </div>
            {hero.chip && <div className="xa-hero-chip"><b>{hero.chip.value}</b><span>{hero.chip.label}</span></div>}
          </div>
          <div className="xa-hero-bottom">
            <a href="#about-stats" className="xa-scroll-cue"><span><ArrowDown size={15} /></span>Scroll to discover</a>
            <span><i />ISO 9001:2015 Certified Plant</span>
          </div>
        </div>
      </section>
      )}

      {/* Stats */}
      {show('stats') && (
      <section className="xa-stats" id="about-stats">
        <div className="xa-wrap">
          <div className="xa-stats-grid">
            {stats.map((stat: any) => (
              <div className="xa-stat" key={stat.label}>
                <Count value={Number(stat.value) || 0} suffix={stat.suffix || ''} />
                <p>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Values */}
      {show('values') && (
      <section className="xa-values" id="values">
        <div className="xa-wrap">
          <span className="xp-eyebrow">{values.eyebrow}</span>
          <h2 data-split>{values.heading} <em>{values.headingHighlight}</em> {values.headingEnd}</h2>
          <div className="xa-values-grid">
            {values.items.map(v => (
              <div className="xa-value" key={v.num}>
                <span className="xp-eyebrow">{v.num}</span>
                <h3>{v.title}</h3>
                <p>{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 02 — Journey: a horizontal track that travels with the scroll */}
      {show('milestones') && (
      <section className="xa-journey" id="journey">
        <div className="xa-journey-stage">
          <div className="xa-wrap xa-journey-head">
            <div>
              <span className="xp-eyebrow">{content.milestones.eyebrow}</span>
              <h2 className="xa-journey-title">{content.milestones.heading} <em>{content.milestones.headingHighlight}</em></h2>
            </div>
            <nav className="xa-year-nav" aria-label="Jump to a year">
              {journey.map((m: any, i: number) => (
                <button type="button" className="xa-year-btn" data-index={i} key={m.year} aria-pressed={i === 0}>{m.year}</button>
              ))}
            </nav>
          </div>

          <div className="xa-track-viewport">
            <div className="xa-track-line" aria-hidden="true"><span /></div>
            <ol className="xa-track">
              {journey.map((m: any, i: number) => (
                <li className={`xa-node${i === 0 ? ' is-active' : ''}`} data-index={i} key={m.year}>
                  <div className="xa-node-top"><span className="xa-node-year" aria-hidden="true">{m.year}</span></div>
                  <div className="xa-node-mid"><span className="xa-node-dot" /></div>
                  <div className="xa-node-card">
                    <span className="xp-eyebrow">{String(i + 1).padStart(2, '0')} / {m.year}</span>
                    <h3>{m.title}</h3>
                    <p>{m.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="xa-wrap xa-journey-foot">
            <span className="xp-eyebrow xa-journey-hint">{content.milestones.hint}</span>
            <span className="xa-journey-count"><b>01</b> / {String(journey.length).padStart(2, '0')}</span>
          </div>
        </div>
      </section>
      )}

      {/* MD's desk */}
      {show('md_desk') && (
      <section className="xa-desk" id="md-desk">
        <div className="xa-wrap xa-desk-grid">
          <div className="xa-desk-inner">
            <span className="xp-eyebrow">{desk.eyebrow}</span>
            <blockquote>{desk.quote}”</blockquote>
            <div className="xa-desk-sign">
              {desk.portrait ? <img className="xa-desk-portrait" src={desk.portrait} alt={desk.name || 'Managing Director'} /> : <i />}
              <span>{desk.name && <b>{desk.name}</b>}{desk.role}</span>
            </div>
          </div>
          {desk.image && (
            <div className="xa-desk-media">
              <img src={desk.image} alt={desk.imageAlt || ''} width="1200" height="900" loading="lazy" />
            </div>
          )}
        </div>
      </section>
      )}

      {/* Leadership */}
      {show('team') && (
      <section className="xa-leadership" id="leadership">
        <div className="xa-wrap">
          <span className="xp-eyebrow">{team.eyebrow}</span>
          <h2 data-split>{team.heading} <em>{team.headingHighlight}</em></h2>
          <p className="xa-team-note" id="team">{team.note}</p>
          <div className="xa-lead-grid">
            {team.members.map((person, i) => (
              <div className="xa-lead" key={`${person.role}-${i}`}>
                <span className="xa-lead-num">{String(i + 1).padStart(2, '0')}</span>
                {person.portrait && <img className="xa-lead-portrait" src={person.portrait} alt={person.name || person.role} loading="lazy" />}
                <h3>{person.name}</h3>
                <span className="xa-lead-name">{person.role}</span>
                <p>{person.remit}</p>
                {person.linkedin && <a className="xa-team-link" href={person.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`LinkedIn for ${person.name}`}>Connect on LinkedIn <ArrowUpRight size={16} /></a>}
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Closing */}
      {show('closing') && (
      <section className="xa-closing" id="closing">
        <div className="xa-wrap">
          <span className="xp-eyebrow">{closing.eyebrow}</span>
          <h2 data-split>{closing.heading} <em>{closing.headingHighlight}</em></h2>
          <button type="button" onClick={() => setInquiryOpen(true)} className="xp-button cursor-pointer">{closing.button.text} <ArrowRight size={18} /></button>
          <span className="xa-closing-note">
            <ContactText linkClassName="hover:text-[var(--ace-orange)] transition-colors underline-offset-2 underline">
              {closing.note}
            </ContactText>
          </span>
        </div>
      </section>
      )}
      <InquiryModal isOpen={inquiryOpen} onClose={closeInquiry} title={closing.button.text} sourcePage="/about-us" />
    </div>
  );
}

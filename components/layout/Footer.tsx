'use client';

import { withDefaults } from '@/lib/cms/merge';
import { footerDefaults } from '@/lib/cms/site-settings';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PhoneCall, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { productCategories } from '@/lib/data/products';
import { FooterDeliveryArt } from './FooterDeliveryArt';
import { CopyButton } from '../ui/CopyButton';

export interface FooterProps {
  initialSettings?: any;
  initialCategories?: any[];
}

export const Footer: React.FC<FooterProps> = ({ initialSettings, initialCategories }) => {
  const [liveSettings, setLiveSettings] = useState(initialSettings || null);
  const categories = initialCategories && initialCategories.length > 0 ? initialCategories : productCategories;

  useEffect(() => {
    if (initialSettings) {
      setLiveSettings(initialSettings);
    }
  }, [initialSettings]);

  useEffect(() => {
    fetch('/api/content/settings')
      .then((r) => r.json())
      .then((data) => {
        if (data?.settings?.footer_settings) {
          setLiveSettings(data.settings.footer_settings);
        }
      })
      .catch(() => { });
  }, []);

  const site = withDefaults(footerDefaults, liveSettings);
  const { phoneNumbers, domesticEmail, exportEmail } = site;

  const phoneList = (phoneNumbers || '')
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);

  const exportEmailList = (exportEmail || '')
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);

  const pathname = usePathname();
  // Hide footer in admin dashboard or on immersive exhibitions 3D gallery
  if (pathname?.startsWith('/admin') || pathname === '/events' || pathname === '/exhibitions') {
    return null;
  }

  return (
    <footer className="relative z-30 isolate bg-[#F3EEE3] text-[var(--ace-ink)] border-t border-[#E6DBC6] overflow-hidden">
      {/* Delivery line art sits behind the footer content as a faint backdrop along the bottom. */}
      <FooterDeliveryArt />
      <div className="relative z-10 container-custom max-w-[1600px] pt-14 sm:pt-16 pb-8">

        {/* Brand + two link columns of equal weight (each list splits into two columns) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-x-10 gap-y-12 pb-10">
          <div className="sm:col-span-2 lg:col-span-4">
            <Link href="/" className="inline-block mb-6 group">
              <div className="bg-white px-4 py-2.5 rounded-2xl border border-[#b99750]/40 shadow-xs inline-flex items-center group-hover:border-[#b99750] transition-colors">
                <img
                  src={site.logo}
                  alt="Ace Packaging"
                  width={400}
                  height={178}
                  loading="lazy"
                  decoding="async"
                  className="h-10 sm:h-12 w-auto max-w-[150px] sm:max-w-[180px] object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </Link>
            <p className="text-sm text-gray-600 leading-relaxed max-w-md mb-6">{site.description}</p>
            {/* <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-[#b99750]/40 text-xs font-semibold text-[#8c6f2a] shadow-2xs">
              <ShieldCheck className="w-4 h-4 text-[#b99750] shrink-0" />
              <span>{site.badge}</span>
            </div> */}
          </div>

          <div className="lg:col-span-4">
            <h4 className="text-xs font-extrabold text-[#b99750] uppercase tracking-wider mb-5">{site.quickLinksHeading}</h4>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-[13px] font-semibold text-gray-600">
              {site.quickLinks.map((item) => (
                <li key={`${item.label}-${item.link}`}><Link href={item.link} className="hover:text-[#b99750] transition-colors">{item.label}</Link></li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h4 className="text-xs font-extrabold text-[#b99750] uppercase tracking-wider mb-5">
              All {categories.length} Product Collections
            </h4>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-[13px] font-semibold text-gray-600">
              {categories.map((cat) => (
                <li key={cat.id || cat.slug}>
                  <Link href={`/${cat.slug}`} className="hover:text-[#b99750] transition-colors flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#b99750] shrink-0" />
                    <span>{cat.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Contact strip */}
        <div className="py-6 border-t border-b border-[#E6DBC6] text-xs text-gray-700 flex flex-col gap-3.5">
          {/* Row 1: Manufacturing Plant Addresses */}
          {(site.unit1Address || site.unit2Address) && (
            <div className={`grid grid-cols-1 ${site.unit1Address && site.unit2Address ? 'xl:grid-cols-2' : ''} gap-x-10 gap-y-2.5`}>
              {site.unit1Address && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.unit1Address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start sm:items-center gap-2.5 min-w-0 group hover:text-[#b99750] transition-colors"
                  title="View Unit 1 location on Google Maps"
                >
                  <MapPin className="w-4 h-4 text-[#b99750] shrink-0 mt-0.5 sm:mt-0 group-hover:scale-110 transition-transform" />
                  <span className="leading-relaxed">
                    <strong className="font-semibold text-gray-900 group-hover:text-[#b99750] transition-colors">Unit 1:</strong>{' '}
                    {site.unit1Address}
                  </span>
                </a>
              )}
              {site.unit2Address && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.unit2Address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start sm:items-center gap-2.5 min-w-0 group hover:text-[#b99750] transition-colors"
                  title="View Unit 2 location on Google Maps"
                >
                  <MapPin className="w-4 h-4 text-[#b99750] shrink-0 mt-0.5 sm:mt-0 group-hover:scale-110 transition-transform" />
                  <span className="leading-relaxed">
                    <strong className="font-semibold text-gray-900 group-hover:text-[#b99750] transition-colors">Unit 2:</strong>{' '}
                    {site.unit2Address}
                  </span>
                </a>
              )}
            </div>
          )}

          {/* Row 2: Phone Numbers & Emails */}
          {(phoneList.length > 0 || domesticEmail || exportEmail) && (
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-y-3 gap-x-8">
              {phoneList.length > 0 && (
                <div className="flex items-center gap-2.5 min-w-0">
                  <PhoneCall className="w-4 h-4 text-[#b99750] shrink-0" />
                  <div className="flex flex-wrap items-center gap-x-2">
                    <strong className="font-semibold text-gray-900">Phone:</strong>
                    {phoneList.map((num, i) => (
                      <React.Fragment key={num}>
                        {i > 0 && <span className="text-gray-400">/</span>}
                        <span className="inline-flex items-center gap-0.5 whitespace-nowrap">
                          <a
                            href={`tel:${num.replace(/[^0-9+]/g, '')}`}
                            className="hover:text-[#b99750] transition-colors font-medium"
                          >
                            {num}
                          </a>
                          <CopyButton value={num} label="phone number" />
                        </span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}

              {(domesticEmail || exportEmail) && (
                <div className="flex items-center gap-2.5 min-w-0">
                  <Mail className="w-4 h-4 text-[#b99750] shrink-0" />
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {domesticEmail && (
                      <div className="flex items-center gap-1.5 whitespace-nowrap">
                        <strong className="font-semibold text-gray-900">Domestic:</strong>
                        <a
                          href={`mailto:${domesticEmail}`}
                          className="hover:text-[#b99750] transition-colors font-medium"
                        >
                          {domesticEmail}
                        </a>
                        <CopyButton value={domesticEmail} label="email" />
                      </div>
                    )}
                    {domesticEmail && exportEmailList.length > 0 && (
                      <span className="text-gray-300 hidden sm:inline">|</span>
                    )}
                    {exportEmailList.length > 0 && (
                      <div className="flex items-center gap-1.5 whitespace-nowrap">
                        <strong className="font-semibold text-gray-900">Export:</strong>
                        {exportEmailList.map((mail, i) => (
                          <React.Fragment key={mail}>
                            {i > 0 && <span className="text-gray-400">/</span>}
                            <a
                              href={`mailto:${mail}`}
                              className="hover:text-[#b99750] transition-colors font-medium"
                            >
                              {mail}
                            </a>
                            <CopyButton value={mail} label="email" />
                          </React.Fragment>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col xl:flex-row items-center justify-between gap-4 text-xs text-gray-500 text-center xl:text-left">
          <p>{site.copyrightText || `© ${new Date().getFullYear()} Ace Packaging Solutions. All rights reserved.`}</p>
          <p className="text-gray-500">
            Designed and Developed by{' '}
            <a
              href="https://rndtechnosoft.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#8c6f2a] hover:text-[#1A1D20] transition-colors underline decoration-[#cfa144]/60 underline-offset-2"
            >
              RnD Technosoft
            </a>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {site.socialLinks.filter((social) => social.label && /^https?:\/\//.test(social.link)).map((social) => (
              <a key={social.link} href={social.link} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--ace-ink)] transition-colors">{social.label}</a>
            ))}
            <Link href="/privacy" className="hover:text-[var(--ace-ink)] transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[var(--ace-ink)] transition-colors">Terms &amp; Conditions</Link>
          </div>
        </div>

      </div>
    </footer>
  );
};

'use client';
import { useSiteText } from '@/components/layout/SiteTextProvider';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Lock, CheckCircle2, Loader2, AlertCircle, ChevronDown } from 'lucide-react';
import { productCategories } from '@/lib/data/products';

// The home page form leaves out Company / Brand; the Contact page keeps it.
// `compact` tightens spacing for the popup, where screen height is scarce.
export const FactoryInquiryForm: React.FC<{ showCompany?: boolean; sourcePage?: string; compact?: boolean }> = ({
  showCompany = true,
  sourcePage = '/contact-us',
  compact = false,
}) => {
  const t = useSiteText().inquiryForm;
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    category: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim()) {
      errs.name = 'Full name is required.';
    } else if (formData.name.trim().length < 2) {
      errs.name = 'Name must be at least 2 characters.';
    }

    if (showCompany && !formData.company.trim()) {
      errs.company = 'Company / Brand name is required.';
    }

    if (!formData.email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }

    const digitsOnly = formData.phone.replace(/\D/g, '');
    if (!formData.phone.trim()) {
      errs.phone = 'Phone / WhatsApp number is required.';
    } else if (digitsOnly.length < 7) {
      errs.phone = 'Please enter a valid phone number (min. 7 digits).';
    }

    if (!formData.message.trim()) {
      errs.message = 'Please specify your requirements or container specifications.';
    } else if (formData.message.trim().length < 5) {
      errs.message = 'Message must be at least 5 characters.';
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    if (!validate()) {
      setError('Please review and correct the errors below.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          company: formData.company.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          category: formData.category,
          message: formData.message.trim(),
          source_page: sourcePage,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        throw new Error(data.error || 'Failed to submit inquiry. Please try again.');
      }

      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setError(null);
    setFieldErrors({});
    setFormData({
      name: '',
      company: '',
      email: '',
      phone: '',
      category: '',
      message: '',
    });
  };

  if (submitted) {
    return (
      <div className="py-8 text-center animate-fade-in bg-white rounded-2xl">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4 shadow-sm">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1 inline-block mb-2">
          {t.successBadge}
        </span>
        <h3 className="text-xl sm:text-2xl font-extrabold text-[#1A1D20] mb-2">
          {t.successHeading}
        </h3>
        <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto mb-6 leading-relaxed">
          Thank you, <strong className="text-[#1A1D20]">{formData.name || 'Valued Partner'}</strong>. {t.successMessage}
        </p>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 bg-[#cfa144] hover:bg-[#a8812f] text-white text-xs font-bold py-3 px-6 rounded-xl uppercase tracking-wider transition-all cursor-pointer shadow-sm"
        >
          <span>{t.againButtonText}</span>
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={compact ? 'space-y-3.5' : 'space-y-4'} noValidate>
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className={`grid grid-cols-1 gap-4 ${showCompany ? 'sm:grid-cols-2' : ''}`}>
        <div>
          <label className="text-[11px] font-bold text-[#1A1D20] uppercase block mb-1">
            {t.nameLabel} <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder={t.namePlaceholder}
            value={formData.name}
            onChange={(e) => {
              setFormData({ ...formData, name: e.target.value });
              if (fieldErrors.name) setFieldErrors({ ...fieldErrors, name: '' });
            }}
            className={`w-full bg-[#FAF8F4] border rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-4 transition-all duration-200 ${
              fieldErrors.name
                ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                : 'border-[#E6DBC6] focus:border-[#cfa144] focus:ring-[#cfa144]/10'
            }`}
          />
          {fieldErrors.name && (
            <p className="text-[10px] text-red-600 mt-1">{fieldErrors.name}</p>
          )}
        </div>
        {showCompany && (
          <div>
            <label className="text-[11px] font-bold text-[#1A1D20] uppercase block mb-1">
              {t.companyLabel} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder={t.companyPlaceholder}
              value={formData.company}
              onChange={(e) => {
                setFormData({ ...formData, company: e.target.value });
                if (fieldErrors.company) setFieldErrors({ ...fieldErrors, company: '' });
              }}
              className={`w-full bg-[#FAF8F4] border rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-4 transition-all duration-200 ${
                fieldErrors.company
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                  : 'border-[#E6DBC6] focus:border-[#cfa144] focus:ring-[#cfa144]/10'
              }`}
            />
            {fieldErrors.company && (
              <p className="text-[10px] text-red-600 mt-1">{fieldErrors.company}</p>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-[11px] font-bold text-[#1A1D20] uppercase block mb-1">
            {t.emailLabel} <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            required
            placeholder={t.emailPlaceholder}
            value={formData.email}
            onChange={(e) => {
              setFormData({ ...formData, email: e.target.value });
              if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: '' });
            }}
            className={`w-full bg-[#FAF8F4] border rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-4 transition-all duration-200 ${
              fieldErrors.email
                ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                : 'border-[#E6DBC6] focus:border-[#cfa144] focus:ring-[#cfa144]/10'
            }`}
          />
          {fieldErrors.email && (
            <p className="text-[10px] text-red-600 mt-1">{fieldErrors.email}</p>
          )}
        </div>
        <div>
          <label className="text-[11px] font-bold text-[#1A1D20] uppercase block mb-1">
            {t.phoneLabel} <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            required
            placeholder={t.phonePlaceholder}
            value={formData.phone}
            onChange={(e) => {
              setFormData({ ...formData, phone: e.target.value });
              if (fieldErrors.phone) setFieldErrors({ ...fieldErrors, phone: '' });
            }}
            className={`w-full bg-[#FAF8F4] border rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-4 transition-all duration-200 ${
              fieldErrors.phone
                ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                : 'border-[#E6DBC6] focus:border-[#cfa144] focus:ring-[#cfa144]/10'
            }`}
          />
          {fieldErrors.phone && (
            <p className="text-[10px] text-red-600 mt-1">{fieldErrors.phone}</p>
          )}
        </div>
      </div>

      <div>
        <label className="text-[11px] font-bold text-[#1A1D20] uppercase block mb-1">
          {t.categoryLabel}
        </label>
        <div className="relative">
          <select
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            className="w-full appearance-none bg-[#FAF8F4] border border-[#E6DBC6] rounded-xl pl-4 pr-10 py-3 text-xs text-gray-700 focus:outline-none focus:border-[#cfa144] focus:ring-4 focus:ring-[#cfa144]/10 transition-all duration-200 cursor-pointer"
          >
            <option value="">{t.categoryPrompt}</option>
            {productCategories.map((cat) => (
              <option key={cat.id} value={cat.name}>{cat.name}</option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a8812f]" />
        </div>
      </div>

      <div>
        <label className="text-[11px] font-bold text-[#1A1D20] uppercase block mb-1">
          {t.messageLabel} <span className="text-red-500">*</span>
        </label>
        <textarea
          rows={compact ? 3 : 4}
          required
          placeholder={t.messagePlaceholder}
          value={formData.message}
          onChange={(e) => {
            setFormData({ ...formData, message: e.target.value });
            if (fieldErrors.message) setFieldErrors({ ...fieldErrors, message: '' });
          }}
          className={`w-full bg-[#FAF8F4] border rounded-xl p-4 text-xs focus:outline-none focus:ring-4 transition-all duration-200 resize-none ${
            fieldErrors.message
              ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
              : 'border-[#E6DBC6] focus:border-[#cfa144] focus:ring-[#cfa144]/10'
          }`}
        ></textarea>
        {fieldErrors.message && (
          <p className="text-[10px] text-red-600 mt-1">{fieldErrors.message}</p>
        )}
      </div>

      <motion.button
        type="submit"
        disabled={loading}
        whileHover={{ scale: loading ? 1 : 1.01 }}
        whileTap={{ scale: loading ? 1 : 0.98 }}
        className="w-full bg-[#cfa144] hover:bg-[#1A1D20] hover:text-[#faf8f4] text-[#1A1D20] font-bold py-3.5 sm:py-4 px-4 rounded-xl text-xs uppercase tracking-wide sm:tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{t.sendingText}</span>
          </>
        ) : (
          <>
            <span>{t.submitText}</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </motion.button>

      <p className="text-[10px] text-gray-400 text-center flex items-center justify-center gap-1 mt-2">
        <Lock className="w-3 h-3 text-[#a8812f]" /> Your information is 100% confidential &amp; protected
      </p>
    </form>
  );
};

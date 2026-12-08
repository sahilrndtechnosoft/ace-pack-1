import React from 'react';
import { ChevronDown } from 'lucide-react';
import { getPageContent } from '@/lib/db/content';
import type { CmsPageSlug } from '@/lib/cms/registry';
import { visibleFaqs, type PageFaqContent } from '@/lib/cms/pages/page-faq';

/** The FAQ block for a page, from its CMS "FAQ" section. Renders nothing until questions are filled in. */
export async function PageFaq({ slug }: { slug: CmsPageSlug }) {
  const { content, hidden } = await getPageContent(slug);
  if (hidden.includes('page_faq') || !('page_faq' in content)) return null;
  return <PageFaqView content={content.page_faq as PageFaqContent} />;
}

export function PageFaqView({ content }: { content: PageFaqContent }) {
  const faqs = visibleFaqs(content);
  if (faqs.length === 0) return null;

  // FAQPage structured data lets search engines show these answers; `<` is escaped so CMS text can't close the tag.
  const schema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  }).replace(/</g, '\\u003c');

  return (
    <section aria-labelledby="page-faq-heading" className="bg-[#FAF8F4] py-16 text-[#1A1D20] sm:py-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
      <div className="container-custom grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          {content.eyebrow && (
            <span className="mb-3 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#a8812f]">
              <span aria-hidden="true" className="h-px w-8 bg-[#a8812f]" />
              {content.eyebrow}
            </span>
          )}
          <h2 id="page-faq-heading" className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
            {content.heading}
          </h2>
        </div>

        <div className="space-y-3 lg:col-span-8">
          {faqs.map((faq, i) => (
            <details
              key={`${faq.question}-${i}`}
              open={i === 0}
              className="group rounded-2xl border border-[#E6DBC6] bg-white shadow-sm transition-colors open:border-[#b99750]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-left text-base font-bold transition-colors hover:text-[#8b6e32] sm:text-lg [&::-webkit-details-marker]:hidden">
                <span>{faq.question}</span>
                <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-[#b99750] transition-transform duration-300 group-open:rotate-180" />
              </summary>
              <p className="whitespace-pre-line px-5 pb-5 text-sm leading-relaxed text-gray-600 sm:text-base">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

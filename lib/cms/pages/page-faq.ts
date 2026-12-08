// A FAQ block every page can carry, edited in that page's CMS editor ("FAQ" section).
// Rows missing a question or an answer are never shown; an empty list hides the section.
const GENERAL_FAQS = [
  { question: 'What material are Ace Packaging containers made from?', answer: 'All Ace Packaging containers are manufactured using 100% prime virgin Polypropylene (PP 05). They are BPA-free, heavy metal free and food-contact safe.' },
  { question: 'Are your containers microwave and freezer safe?', answer: 'Yes. Our PP 05 containers are microwave safe for reheating and suitable for freezer storage.' },
  { question: 'Where is Ace Packaging based?', answer: 'Our ISO 9001:2015 certified manufacturing facility is in Daman, India.' },
  { question: 'How quickly will your team reply to an enquiry?', answer: 'Our sales team responds within 24 hours. You can email sales@acepack.co.in or call +91 99250 15906.' },
];

export const pageFaqDefault = {
  eyebrow: 'FAQ',
  heading: 'Frequently Asked Questions',
  faqs: GENERAL_FAQS,
};

/** Content of the first FAQ version (one blank row); rows still holding exactly this are upgraded to the defaults. */
export const LEGACY_BLANK_FAQ_JSON = JSON.stringify({ eyebrow: 'FAQ', heading: 'Frequently Asked Questions', faqs: [{ question: '', answer: '' }] });

export const pageFaqSection = {
  label: 'FAQ',
  description: 'Questions and answers near the bottom of this page. Leave them empty to hide the section.',
  content: pageFaqDefault,
};

/** Adds the FAQ section (last) to a page definition. */
export function withPageFaq<T extends { sections: object }>(page: T) {
  return { ...page, sections: { ...page.sections, page_faq: pageFaqSection } };
}

export type PageFaqContent = typeof pageFaqDefault;

/** Only rows with both a question and an answer are published. */
export function visibleFaqs(content: PageFaqContent | undefined) {
  return (content?.faqs ?? []).filter((f) => f.question?.trim() && f.answer?.trim());
}

/** One FAQ shown on every product detail page; it has no page of its own, so the editor's preview opens the catalogue. */
export const productPagesFaq = {
  title: 'Product Pages (shared FAQ)',
  path: '/products',
  sections: {
    page_faq: {
      ...pageFaqSection,
      content: {
        ...pageFaqDefault,
        faqs: [
          { question: 'How do I get the technical data sheet for this product?', answer: 'Click "Download Data Sheet" on this page and enter your details. Once our team approves the request, the data sheet is emailed to you.' },
          ...GENERAL_FAQS,
        ],
      },
      description: 'Questions and answers shown on every product detail page. Leave them empty to hide the section.' },
  },
};

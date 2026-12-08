// A FAQ block every page can carry, edited in that page's CMS editor ("FAQ" section).
// The default list holds one blank row so the editor knows the question/answer shape;
// blank rows are never shown, so a page shows no FAQ until questions are filled in.
export const pageFaqDefault = {
  eyebrow: 'FAQ',
  heading: 'Frequently Asked Questions',
  faqs: [{ question: '', answer: '' }],
};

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
    page_faq: { ...pageFaqSection, description: 'Questions and answers shown on every product detail page. Leave them empty to hide the section.' },
  },
};

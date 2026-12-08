import { Metadata } from 'next';
import { ContactPageBody } from '@/components/sections/ContactPageBody';
import { cmsMetadata } from '@/lib/db/content';
import { PageFaq } from '@/components/sections/PageFaq';

const staticMetadata: Metadata = {
  title: 'Contact Us | Ace Packaging Plastic Food Packaging Manufacturer',
  description: 'Get in touch with Ace Packaging sales team for product information, and custom mould R&D for plastic food containers.',
  alternates: {
    canonical: 'https://www.acepack.co.in/contact-us',
  },
};

export function generateMetadata(): Promise<Metadata> {
  return cmsMetadata('contact', staticMetadata);
}

export default function ContactPage() {
  return (
    <>
      <ContactPageBody breadcrumb={{ name: 'Contact', href: '/contact-us' }} />
      <PageFaq slug="contact" />
    </>
  );
}

// About Us page (/about-us; /about and /aboutus redirect here).
import { aboutHero, aboutStats, milestones, mdDesk, values, leadership } from '@/lib/data/about';

export const aboutPage = {
  title: 'About Us',
  path: '/about-us',
  sections: {
    hero: { label: 'Hero Banner', description: 'Page headline, intro text and main photo.', content: aboutHero },
    stats: { label: 'Key Numbers', description: 'Animated counters under the hero.', content: { stats: aboutStats } },
    milestones: {
      label: 'Our Journey (Timeline)',
      description: 'Year-by-year milestones.',
      content: {
        eyebrow: '02 / Our journey',
        heading: 'Fifteen years,',
        headingHighlight: 'five turning points.',
        milestones,
        hint: 'Swipe or scroll to travel · tap a year to jump',
      },
    },
    md_desk: { label: "Managing Director's Message", description: 'Quote, name, portrait and the photo on the right.', content: mdDesk },
    values: {
      label: 'Mission, Vision & Values',
      content: { eyebrow: 'What we stand for', heading: 'Safest container.', headingHighlight: 'Highest clarity.', headingEnd: 'Zero leaks.', items: values },
    },
    team: {
      label: 'Leadership Team',
      content: {
        eyebrow: '04 / Our team',
        heading: 'The people behind',
        headingHighlight: 'every container.',
        note: 'Seasoned polymer engineers, toolmakers, and packaging specialists leading precision injection moulding operations across Daman.',
        members: leadership,
      },
    },
    closing: {
      label: 'Closing Call to Action',
      content: {
        eyebrow: 'Product catalog',
        heading: 'Let’s make',
        headingHighlight: 'something good.',
        button: { text: 'Discuss your requirements', link: '/contact-us' },
        note: 'Daman, India · sales@acepack.co.in · +91 99250 15906',
      },
    },
  },
};

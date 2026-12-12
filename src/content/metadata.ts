import type { Metadata } from 'next';
import { profile } from './profile';

const pages = {
  '/': {
    title: `${profile.name} — AI agents, developer tools and interfaces`,
    description: 'Software developer in Switzerland. Explore my projects, compare AI-generated sites in the Lab or get in touch about a website, app or AI integration.',
  },
  '/lab': {
    title: 'AI Lab',
    description: 'Compare two AI models on the same website brief. Try the live sites side by side, read the original prompts and share your comparison.',
  },
  '/services': {
    title: 'Services',
    description: 'Websites, web apps and AI integrations. I design, build and host software in Switzerland and provide a fixed-price offer before work starts.',
  },
};

export function pageMetadata(path: keyof typeof pages): Metadata {
  const { title, description } = pages[path];
  const socialTitle = path === '/' ? title : `${title} · ${profile.name}`;
  const images = [{ url: '/portfolio.jpg', width: 1200, height: 630, alt: `${profile.name} · Software developer` }];
  return {
    title, description, alternates: { canonical: path },
    openGraph: { type: 'website', siteName: profile.name, title: socialTitle, description, url: path, images },
    twitter: { card: 'summary_large_image', title: socialTitle, description, images },
  };
}

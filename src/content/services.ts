/** Copy for /services. Kept apart from layout so text edits never touch markup. */

export const packages = [
  {
    title: 'Website',
    action: 'Ask about a website',
    audience: 'A place for clients to find your business, see your work and get in touch.',
    scope: ['Concept and design', 'Hand-written code', 'Responsive on every screen', 'Accessible and fast', 'SEO basics', 'Launch and handover'],
    tags: 'Next.js, Self-hosted',
  },
  {
    title: 'Web app',
    action: 'Ask about a web app',
    audience: 'A dashboard or internal tool for a workflow your team currently runs by hand.',
    scope: ['Concept and data model', 'Built with Next.js', 'Login and roles', 'Database', 'Hosting on request'],
    tags: 'TypeScript, Auth, PostgreSQL',
  },
  {
    title: 'AI integration',
    action: 'Ask about AI integration',
    audience: 'Test an AI workflow on one real task before deciding whether to build it into your tools.',
    scope: ['Look at your use case', 'Working prototype', 'Fit into your process', 'Self-hosted options', 'An honest call on what is worth it'],
    tags: 'LLM workflows, Automation, Local models',
  },
];

export const process = [
  { title: 'First call', description: 'You explain, I listen and ask. Afterwards you know whether and how I can help. No strings attached.' },
  { title: 'Concept & design', description: 'Structure, content and look are settled before any code exists. You get a fixed-price offer.' },
  { title: 'Build', description: 'I build and show you progress along the way. You always know where the project stands.' },
  { title: 'Launch & care', description: 'The site goes live, on my server or yours, with support afterwards if you want it.' },
];

export const faq = [
  { q: 'What does a project cost?', a: 'It depends on scope. After the first call you get a fixed-price offer, and no surprises after that.' },
  { q: 'How long does it take?', a: 'Also depends on scope. You get a schedule together with the offer, and see progress while I build.' },
  { q: 'Where does my site run?', a: 'On my own server in Switzerland, or with your host. We decide during the concept.' },
  { q: 'Can I edit content myself?', a: 'Yes, if you want to. We settle that in the concept.' },
  { q: 'Do you use AI?', a: 'Where it helps. The public AI Lab on this site shows what models can do today, and where I still do it by hand.' },
];

export const services = {
  title: ['Websites, apps', 'and AI tools.'],
  lead: 'I design, build and host software in Switzerland. Tell me what you need and I’ll put together a fixed-price offer before we start.',
  intro: 'Start a project',
  examples: 'See my work',
  email: (name: string) => {
    const subject = encodeURIComponent(`Project enquiry · ${name}`);
    const body = encodeURIComponent([
      'Hi Leandro,', '', 'Here’s what I’d like to build.', '', 'The goal is …', 'It’s for …', 'My ideal timeline is …', '', 'Thanks,',
    ].join('\r\n'));
    return `?subject=${subject}&body=${body}`;
  },
  request: 'Project request',
  last: 'Have a project in mind?',
  next: 'Tell me who it’s for, what it should do and when you need it.',
};

/**
 * All story copy. The source is Prem's brief of 24 December 2026.
 * Only Prem can change a status to "confirmed". The brief's own words count as confirmed.
 */
export type Status = 'confirmed' | 'check' | 'missing';

export interface Copy {
  /** Words between *stars* are set in the blue italic serif. A new line starts a new line. */
  text: string;
  status: Status;
  /** Optional missing items are hidden and do not fail a production build. */
  optional?: boolean;
  /** For missing items: what Prem needs to supply. Shown in development only. */
  question?: string;
}

const confirmed = (text: string): Copy => ({ text, status: 'confirmed' });
const check = (text: string): Copy => ({ text, status: 'check' });

export const role = 'Product Designer';
export const name = 'Prem Patil';

export const copy = {
  hero: {
    headline: confirmed('I started with\nhow things look.\nI fell in love with\n*how they work.*'),
    lead: confirmed(
      `I'm ${name}, a graphic designer turned product designer, currently building investing experiences at Millions.`,
    ),
    story: confirmed('Explore my story'),
    work: confirmed('View selected work'),
    picture: check(
      'A blue printed poster on a table, with a phone, colour swatches, a chrome ball, a glossy asterisk and a pencil.',
    ),
  },
  started: {
    headline: confirmed('Before interfaces,\nthere were *visuals.*'),
    lead: confirmed(
      'My journey began with graphic design. I learned how typography creates hierarchy, how colour communicates emotion and how composition guides attention.',
    ),
  },
  change: {
    headline: confirmed('Looking good was\nonly the beginning.'),
    lead: confirmed('I became curious about what happens next.'),
    questions: [
      confirmed('Where do people click?'),
      confirmed('What makes them hesitate?'),
      confirmed('How can design make their decisions easier?'),
    ],
    closing: confirmed("That's how I went from designing visuals to *designing experiences.*"),
    picture: check(
      'A printed poster comes apart, and its circle, curve, block and lettering become the chart, graph, button and balance of a finance app.',
    ),
    note: check('An invented app with sample figures'),
  },
  work: {
    headline: confirmed("Products I've\nhelped build."),
    projects: [
      { id: 'millions', name: 'Millions', role: 'Product Designer', headline: confirmed('Making investing feel less intimidating.') },
      { id: 'dhan', name: 'Dhan', headline: confirmed('Helping traders act with clarity.') },
    ],
  },
  playground: {
    headline: confirmed('Made out of\n*curiosity.*'),
    lead: confirmed(
      'A collection of experiments, side projects and things I made simply because I wanted to explore an idea.',
    ),
    projects: [
      { name: 'Inviyo', link: 'https://inviyo.in', line: confirmed('Bringing the emotion of a wedding invitation online.') },
      { name: 'Free Tee Mockup', link: 'https://freeteemockup.com', line: check('A free tool that shows a T-shirt design properly.') },
      { name: 'Easy Chat Maker', link: 'https://easychatmaker.com', line: check('Make a chat screenshot, and export it as an animated video.') },
      { name: 'OptionsLab', link: null, line: check('An options strategy platform for Indian markets.') },
    ],
  },
  about: {
    headline: confirmed("There's a person\nbehind the *pixels.*"),
  },
  contact: {
    headline: confirmed("Let's make something\n*meaningful.*"),
  },
};

export const links = {
  email: 'patil.prem026@gmail.com',
  linkedin: 'https://www.linkedin.com/in/prem-patil-94848622/',
  resume: '/resume.pdf',
};

export const sections = [
  { id: 'work', name: 'Work' },
  { id: 'journey', name: 'Journey' },
  { id: 'playground', name: 'Playground' },
  { id: 'about', name: 'About' },
];

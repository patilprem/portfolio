export const site = {
  name: 'Raj',
  description: 'The personal site of Raj: my story, selected work and contact.',
  github: 'https://github.com/patilprem',
  /** Set to false once the sample text is replaced. */
  showDraftNote: true,
};

/** The home page story. The scene moves from morning to night, one chapter at a time. */
export const chapters = [
  {
    title: 'Hi, I’m Raj.',
    text: 'One or two sentences on what you do, who you do it for and what you are looking for next.',
  },
  {
    title: 'Where it started',
    text: 'The first thing you made or the moment you got hooked. A small, specific memory works best here.',
  },
  {
    title: 'What I do now',
    text: 'The work you spend your days on, and the kind of problem people bring to you.',
  },
  {
    title: 'What comes next',
    text: 'What you want to make or learn from here, and who you would like to do it with.',
  },
] as const;

/** Static publication is opt-in. The member files live only on the HWDOJO server. */
export const januaryEnabled = process.env.HW101_JANUARY_2027_ENABLED === 'true';
export const issuePath = '/magazine/2027-01';
export const issuePaths = () => januaryEnabled ? [{ params: { issue: '2027-01' } }] : [];

export const publicationPath = '/silicon-breach';

/** Preview artwork only. These months do not have issue or reader pages. */
export const coverConcepts = [
  { id: '2027-02', month: 'February', title: 'Which mic is live?' },
  { id: '2027-03', month: 'March', title: 'Did the update stick?' },
  { id: '2027-04', month: 'April', title: 'What does your watch share?' },
  { id: '2027-05', month: 'May', title: 'What can guests see on Wi-Fi?' },
];

interface Issue {
  path: string;
  number: string;
  month: string;
  pages: number;
  title: string;
  excerpt: string;
  offer: string;
  selections: { page: number; desk: string; title: string; teaser: string }[];
}

// Newest first. The magazine home leads with the first issue and lists earlier editions below it.
export const issues: [Issue, ...Issue[]] = [
  {
    path: issuePath,
    number: '01',
    month: 'January 2027',
    pages: 96,
    title: 'Can your webcam lie to you?',
    excerpt: 'Two windows show the same moving picture. Stop the video in one and the other keeps playing. Try it yourself with a drawing in your browser, then see what your laptop’s camera light can actually tell you.',
    offer: 'HW101 members can read all 96 pages online for free.',
    selections: [
      { page: 46, desk: 'Workbench', title: 'Read a board like a map', teaser: 'Follow the clock signal on an Arduino Uno and spot where the manual and the circuit drawing disagree.' },
      { page: 54, desk: 'Buying guide', title: 'The clock inside the box', teaser: 'Your new phone is still sealed. How many years of security updates has it already used up?' },
      { page: 86, desk: 'Photo essay', title: 'What travels with a photo?', teaser: 'We checked 94 photos. None had GPS coordinates. One still gave away the exact bridge in the picture.' },
    ],
  },
];

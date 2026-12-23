// Easy-to-edit content for the public landing page.

export const site = {
  name: 'Polytechnic Chemistry',
  professor: 'Suchita Dabhade',

  author: {
    role: 'Lecturer of Chemistry, MIT Polytechnic, CSN',
    since: 'Teaching since 2005',
    // Each string below is one paragraph. Edit freely.
    bio: [
      'Chemistry is easier when the foundations are clear. Her teaching uses practical methods so that students understand a concept rather than memorise it.',
      'The aim of this platform is simple: every student should be well prepared for their final exams.',
    ],
    // To show a photograph: put the file in the /public folder (for example public/professor.jpg)
    // and set photo to '/professor.jpg'. Leave it as null to show the placeholder.
    photo: '/professor.jpg',
  },

  // Shown in the footer only when set. Leave as null until you have real details.
  contact: {
    email: null as string | null,
    phone: null as string | null,
  },
};

export type NoteLayer = 'top' | 'heart' | 'base';

export const noteLayers: { id: NoteLayer; title: string; timing: string; description: string }[] = [
  {
    id: 'top',
    title: 'Top Notes',
    timing: 'The first impression',
    description: 'The opening moments — bright, volatile and fleeting. What you notice first.',
  },
  {
    id: 'heart',
    title: 'Heart Notes',
    timing: 'The central character',
    description: 'As the opening settles, the heart reveals the true personality of the fragrance.',
  },
  {
    id: 'base',
    title: 'Base Notes',
    timing: 'The lasting foundation',
    description: 'The deep, slow notes that stay closest to the skin and linger longest.',
  },
];

export type Category = {
  id: string;
  name: string;
  image: string;
};

export const categories: Category[] = [
  {
    id: '1',
    name: 'Stationery & Notes',
    image: 'https://placehold.co/400x400/DBEAFE/13294B.png?text=Stationery',
  },
  {
    id: '2',
    name: 'Study Snacks',
    image: 'https://placehold.co/400x400/FEF3C7/92400E.png?text=Snacks',
  },
  {
    id: '3',
    name: 'Bottles & Flasks',
    image: 'https://placehold.co/400x400/D1FAE5/065F46.png?text=Bottles',
  },
  {
    id: '4',
    name: 'Dorm & Desk Gear',
    image: 'https://placehold.co/400x400/E0E7FF/312E81.png?text=Dorm+Gear',
  },
];
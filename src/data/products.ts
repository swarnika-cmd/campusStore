export type Product = {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  quantity: string;
  image: string;
};

export const products: Product[] = [
  {
    id: 'p1',
    categoryId: '1',
    name: 'A4 Spiral Ruled Notebook',
    price: 120,
    quantity: '200 pages · Pack of 1',
    image: 'https://placehold.co/400x400/DBEAFE/13294B.png?text=Notebook',
  },
  {
    id: 'p2',
    categoryId: '1',
    name: 'Fine-Tip Gel Pen Set',
    price: 95,
    quantity: 'Pack of 5 · Blue & Black',
    image: 'https://placehold.co/400x400/EFF6FF/1E3A8A.png?text=Gel+Pens',
  },
  {
    id: 'p3',
    categoryId: '2',
    name: 'Roasted Almonds & Trail Mix',
    price: 140,
    quantity: '150 g pouch',
    image: 'https://placehold.co/400x400/FEF3C7/92400E.png?text=Trail+Mix',
  },
  {
    id: 'p4',
    categoryId: '2',
    name: 'Dark Chocolate Granola Bars',
    price: 110,
    quantity: 'Pack of 4 · 160 g',
    image: 'https://placehold.co/400x400/FDE68A/78350F.png?text=Granola',
  },
  {
    id: 'p5',
    categoryId: '3',
    name: 'Insulated Steel Campus Flask',
    price: 499,
    quantity: '750 ml · Matte Navy',
    image: 'https://placehold.co/400x400/D1FAE5/065F46.png?text=Steel+Flask',
  },
  {
    id: 'p6',
    categoryId: '3',
    name: 'Flip-Top Study Bottle',
    price: 249,
    quantity: '1 Litre · BPA-Free',
    image: 'https://placehold.co/400x400/A7F3D0/064E3B.png?text=1L+Bottle',
  },
  {
    id: 'p7',
    categoryId: '4',
    name: 'Foldable LED Desk Lamp',
    price: 649,
    quantity: 'USB Rechargeable · 1 unit',
    image: 'https://placehold.co/400x400/E0E7FF/312E81.png?text=Desk+Lamp',
  },
  {
    id: 'p8',
    categoryId: '4',
    name: '4-Socket Surge Extension Strip',
    price: 399,
    quantity: '2 m cord · 1 unit',
    image: 'https://placehold.co/400x400/C7D2FE/1E1B4B.png?text=Power+Strip',
  },
];
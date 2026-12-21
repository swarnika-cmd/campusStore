-- Assignment 7: Seed CampusStore Catalogue (5 categories, 16 products)
-- Image URLs use temporary raster PNG placeholders (placehold.co .../png).
-- Replace with real HTTPS product photographs as needed.

-- 1. Insert 5 original campus categories (idempotent via UNIQUE name).
INSERT INTO public.category (name, image)
VALUES
  ('Stationery & Notes', 'https://placehold.co/400x400/DBEAFE/13294B.png?text=Stationery'),
  ('Study Snacks', 'https://placehold.co/400x400/FEF3C7/92400E.png?text=Snacks'),
  ('Bottles & Flasks', 'https://placehold.co/400x400/D1FAE5/065F46.png?text=Bottles'),
  ('Dorm & Desk Gear', 'https://placehold.co/400x400/E0E7FF/312E81.png?text=Dorm+Gear'),
  ('Lab & Tech Gear', 'https://placehold.co/400x400/FCE7F3/831843.png?text=Lab+Tech')
ON CONFLICT (name) DO NOTHING;

-- Verify generated category IDs before/after seeding products:
SELECT id, name, image FROM public.category ORDER BY id;

-- 2. Batch-insert 16 distinct campus products by resolving category_id from name.
-- Counts per category: 3, 4, 3, 3, 3 (includes odd counts 3 for two-column grid testing).
-- Run once on an empty products table to avoid duplicate product rows.
INSERT INTO public.products (name, category_id, quantity, price, image, stock, is_available)
SELECT v.name, c.id, v.quantity, v.price, v.image, v.stock, true
FROM (
  VALUES
    -- Stationery & Notes (3 products - odd count)
    ('Stationery & Notes', 'A4 Spiral Ruled Notebook', '200 pages · Pack of 1', 120.00, 'https://placehold.co/400x400/DBEAFE/13294B.png?text=Notebook', 40),
    ('Stationery & Notes', 'Fine-Tip Gel Pen Set', 'Pack of 5 · Blue & Black', 85.00, 'https://placehold.co/400x400/EFF6FF/1E3A8A.png?text=Gel+Pens', 65),
    ('Stationery & Notes', 'Pastel Sticky Notes Cube', '400 sheets · 4 colors', 60.00, 'https://placehold.co/400x400/E0F2FE/0369A1.png?text=Sticky+Notes', 50),

    -- Study Snacks (4 products)
    ('Study Snacks', 'Roasted Almonds & Trail Mix', '150 g pouch', 140.00, 'https://placehold.co/400x400/FEF3C7/92400E.png?text=Trail+Mix', 30),
    ('Study Snacks', 'Dark Chocolate Granola Bars', 'Pack of 4 · 160 g', 110.00, 'https://placehold.co/400x400/FDE68A/78350F.png?text=Granola', 25),
    ('Study Snacks', 'Masala Instant Cup Noodles', '70 g cup', 45.00, 'https://placehold.co/400x400/FFEDD5/9A3412.png?text=Cup+Noodles', 80),
    ('Study Snacks', 'Iced Cold Brew Coffee Can', '250 ml can', 75.00, 'https://placehold.co/400x400/FEF9C3/713F12.png?text=Cold+Brew', 35),

    -- Bottles & Flasks (3 products - odd count)
    ('Bottles & Flasks', 'Insulated Steel Campus Flask', '750 ml · Matte Navy', 499.00, 'https://placehold.co/400x400/D1FAE5/065F46.png?text=Steel+Flask', 18),
    ('Bottles & Flasks', 'Flip-Top Study Bottle', '1 Litre · BPA-Free', 249.00, 'https://placehold.co/400x400/A7F3D0/064E3B.png?text=1L+Bottle', 28),
    ('Bottles & Flasks', 'Leakproof Sipper Tumbler', '500 ml · Frost Clear', 199.00, 'https://placehold.co/400x400/ECFDF5/047857.png?text=Tumbler', 22),

    -- Dorm & Desk Gear (3 products - odd count)
    ('Dorm & Desk Gear', 'Foldable LED Desk Lamp', 'USB Rechargeable · 1 unit', 649.00, 'https://placehold.co/400x400/E0E7FF/312E81.png?text=Desk+Lamp', 15),
    ('Dorm & Desk Gear', '4-Socket Surge Extension Strip', '2 m cord · 1 unit', 399.00, 'https://placehold.co/400x400/C7D2FE/1E1B4B.png?text=Power+Strip', 20),
    ('Dorm & Desk Gear', 'Mesh Desk Pen & Phone Organizer', '1 unit · Matte Black', 279.00, 'https://placehold.co/400x400/EEF2FF/3730A3.png?text=Organizer', 24),

    -- Lab & Tech Gear (3 products - odd count)
    ('Lab & Tech Gear', 'Scientific Exam Calculator', '240 functions · 1 unit', 599.00, 'https://placehold.co/400x400/FCE7F3/831843.png?text=Calculator', 14),
    ('Lab & Tech Gear', 'USB-C Fast Charging Cable', '1.5 m braided · 60W', 229.00, 'https://placehold.co/400x400/FBCFE8/9D174D.png?text=USB-C+Cable', 32),
    ('Lab & Tech Gear', '32 GB Metal Flash Drive', 'USB 3.2 · 1 unit', 349.00, 'https://placehold.co/400x400/FDF2F8/BE185D.png?text=USB+Drive', 26)
) AS v(category_name, name, quantity, price, image, stock)
JOIN public.category AS c ON c.name = v.category_name;

SELECT COUNT(*) AS category_count FROM public.category;
SELECT COUNT(*) AS product_count FROM public.products;

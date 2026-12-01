-- ==============================================================================
-- GREENWAVE ENTERPRISE B2B PLATFORM - INITIAL SEED DATA
-- 26 Sustainable B2B Products across: Sustainable Bags, Biodegradable & NaturaDine
-- ==============================================================================

-- 1. Insert Categories Taxonomy
INSERT INTO public.categories (id, name, slug, description, icon)
VALUES
('cat-bags', 'Sustainable Bags', 'sustainable_bags', 'Export-grade natural fiber tote bags, backpacks, drawstring pouches, and promotional merchandise.', 'ShoppingBag'),
('cat-bio', 'Biodegradable Products', 'biodegradable', 'Plant biopolymer films, carry bags, straws, and bin liners certified AS 4736 / AS 5810.', 'Recycle'),
('cat-dine', 'NaturaDine Tableware', 'naturadine', 'Areca palm leaf and sugarcane bagasse commercial food service dinnerware, bowls, and containers.', 'UtensilsCrossed')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    slug = EXCLUDED.slug,
    description = EXCLUDED.description;

-- 2. Insert Raw Biomass Materials
INSERT INTO public.materials (id, name, slug, origin, compostability, description)
VALUES
('mat-juco', 'Juco Blend', 'juco', 'Golden Jute & Organic Cotton Weave', '100% Biodegradable Plant Fibers', 'Refined weave offering fine silkscreen clarity with superior tensile tear resistance.'),
('mat-jute', '100% Golden Jute', 'jute', 'Golden Jute Bast Fiber', 'Naturally Soil Biodegradable', 'Indigenous, fast-regenerating golden fiber with natural anti-static properties.'),
('mat-cotton', 'Organic Cotton', 'cotton', 'GOTS Certified Raw Cotton', 'Home Compostable Fiber', 'Unbleached, pesticide-free cotton ideal for clean beauty and produce carrying.'),
('mat-canvas', 'Heavyweight Canvas', 'canvas', 'Dense Unbleached Cotton Duck (380+ GSM)', 'Long Lifecycle & Biodegradable', 'High-density heavy-duty commercial weave for long-lasting reusability.'),
('mat-hemp', 'Natural Hemp Fiber', 'hemp', 'Low-water Sustainable Hemp Cultivation', '100% Natural Bast Fiber', 'Ultra-resilient antimicrobial fiber requiring minimal irrigation or chemical inputs.'),
('mat-hessian', 'Hessian Burlap', 'hessian', 'Coarse Golden Jute Yarn', 'Compostable Agricultural Grade', 'Hydrocarbon-free batching oil (JBO) processed coarse cloth for agricultural transit.'),
('mat-starch', 'Vegetable Starch', 'vegetable_starch', 'Cornstarch & Plant Biopolymers (PLA/PBAT)', 'Certified AS 5810 / AS 4736', 'Zero-petrochemical biopolymer that returns to organic humus without microplastics.'),
('mat-areca', 'Areca Palm Leaf', 'areca', 'Naturally Fallen Palm Fronds', 'Home Compostable in 60 Days', 'Heat-pressed fallen fronds with natural wax sheen; oven, microwave, and liquid proof.'),
('mat-bagasse', 'Sugarcane Bagasse', 'bagasse', 'Sugar Mill Crushed Cane Pulp', 'Certified Commercial Compostable', 'High-density molded agricultural waste fiber; heat resistant up to 120°C and PFAS-free.'),
('mat-bamboo', 'MOSO Bamboo', 'bamboo', 'Fast-regenerating Bamboo Culms', 'Zero Plastic Solid Hardwood', 'Self-regenerating timber alternative with natural tensile strength and splinter-free finish.')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    slug = EXCLUDED.slug,
    origin = EXCLUDED.origin,
    compostability = EXCLUDED.compostability,
    description = EXCLUDED.description;

-- 3. Insert Sustainable Products
INSERT INTO public.products (id, name, category, material, available_materials, description, base_price, moq, stock_status, lead_time, certifications, image_url, is_active)
VALUES
-- CATEGORY 1: SUSTAINABLE BAGS (12 Products)
(
    'a1111111-1111-1111-1111-111111111101',
    'Shopping / Promotional / Grocery / Events & Trade Show Bags',
    'sustainable_bags',
    'juco',
    ARRAY['Juco', 'Jute', 'Organic Cotton', 'Canvas', 'Hemp'],
    'Export-grade high-durability carry tote designed for trade expos, retail grocery, and corporate marketing. Features cross-stitched handles and smooth printing surface optimized for fine-detail silkscreen and digital branding.',
    4.20,
    500,
    'in_stock',
    'Ready to Ship / 10-14 days custom print',
    ARRAY['OEKO-TEX Standard 100', 'GOTS Certified Organic', 'Sedex SMETA Audited'],
    'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'a1111111-1111-1111-1111-111111111102',
    'Bottle / Jar & Reusable Coffee Cup Bags',
    'sustainable_bags',
    'jute',
    ARRAY['Juco', 'Jute', 'Cotton', 'Canvas', 'Hemp'],
    'Specialized single and multi-cell beverage carriers with reinforced internal protective dividers. Custom tailored for boutique Australian wineries, craft breweries, artisanal preserve jars, and barista coffee cup transit.',
    3.80,
    300,
    'in_stock',
    'In Stock (Sydney Hub) / 2 weeks custom',
    ARRAY['100% Bio-based Material', 'ISO 9001 Factory Quality', 'Heavy Weight Tested'],
    'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'a1111111-1111-1111-1111-111111111103',
    'Cosmetic / Gift / Pencil Pouches & Drawstring Bags',
    'sustainable_bags',
    'cotton',
    ARRAY['Juco', 'Jute', 'Cotton', 'Canvas', 'Hemp'],
    'Multi-functional unbleached organic pouches with natural cord drawstrings and wooden bead accents. Popular across Australian clean cosmetics brands, skincare packaging, hotel amenity kits, and luxury gift hampers.',
    2.20,
    500,
    'in_stock',
    'Immediate dispatch (Warehouse stock)',
    ARRAY['GOTS Organic Certified', 'Fair Trade Certified', 'Zero Synthetic Bleaches'],
    'https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'a1111111-1111-1111-1111-111111111104',
    'Shoulder / Tote / Messenger / Library / Folding Bags',
    'sustainable_bags',
    'canvas',
    ARRAY['Juco', 'Jute', 'Cotton', 'Canvas', 'Hemp'],
    'Heavyweight 12oz washed canvas shoulder totes with internal accessory pocket and reinforced long webbing handles. Practical for university campuses, public libraries, bookstore merchandise, and foldable shopping totes.',
    5.90,
    400,
    'in_stock',
    'Ready to Ship / 12-16 days custom print',
    ARRAY['Heavy-Duty 380 GSM', 'OEKO-TEX Non-Toxic Dyes', 'Reinforced Bar-Tack Stitching'],
    'https://images.unsplash.com/photo-1597484661643-2f5fef640dd1?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'a1111111-1111-1111-1111-111111111105',
    'Beach / Duffle & Weekend Backpack Bags',
    'sustainable_bags',
    'hemp',
    ARRAY['Juco', 'Jute', 'Cotton', 'Canvas', 'Hemp'],
    'Rugged expedition-grade cylindrical duffles and roll-top backpacks with antique brass hardware, vegetable-tanned accents, and water-repellent biological plant wax finish. Preferred for coastal resorts and outdoor lifestyle retailers.',
    18.50,
    200,
    'in_stock',
    '2-3 weeks production / Sydney stock available',
    ARRAY['Sustainable Pure Hemp Fibers', 'High Tensile Tear Resistance', 'Carbon-Neutral Supply Chain'],
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'a1111111-1111-1111-1111-111111111106',
    'Fashion / Handbags & Ladies Purse Bags',
    'sustainable_bags',
    'juco',
    ARRAY['Juco', 'Jute', 'Cotton', 'Canvas', 'Hemp'],
    'Structured boutique lifestyle totes with natural cane handles, magnetic clasp, and interior cotton organizer pockets. Combines high fashion appeal with 100% natural biodegradable plant weave for ethical retail boutiques.',
    12.40,
    250,
    'in_stock',
    'Ready to Ship / 14 days custom monogram',
    ARRAY['Artisanal Loom Weave', 'Chemical-Free Plant Dyeing', 'ISO 14001 Environmental'],
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'a1111111-1111-1111-1111-111111111107',
    'Heavy-Duty Sacks & Agricultural Hessian Bags',
    'sustainable_bags',
    'hessian',
    ARRAY['Hessian'],
    'Traditional coarse-weave natural hessian burlap sacks certified food-grade (hydro-carbon free processing). Engineered for bulk green coffee beans, grains, potatoes, flood mitigation sandbags, and rustic merchandising.',
    2.95,
    500,
    'in_stock',
    'Immediate dispatch from Sydney / Melbourne depot',
    ARRAY['Hydrocarbon-Free JBO', 'Food Grade Certified', '100% Biodegradable Burlap'],
    'https://images.unsplash.com/photo-1587293852726-70cdb56c2866?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'a1111111-1111-1111-1111-111111111108',
    'Breathable Open-Weave Mesh Bags',
    'sustainable_bags',
    'cotton',
    ARRAY['Jute', 'Cotton'],
    'Zero-plastic open net produce bags with secure drawstrings. Keeps fruits and vegetables fresh longer by allowing natural airflow. Engineered for zero-waste grocery chains, bulk food markets, and commercial produce distributors.',
    1.85,
    1000,
    'in_stock',
    'Ready to Ship (Sydney stock)',
    ARRAY['GOTS Certified Organic', 'Machine Washable', 'Tare Weight Label Attached'],
    'https://images.unsplash.com/photo-1610492461141-86a07beee676?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'a1111111-1111-1111-1111-111111111109',
    'Insulated Thermal Eco Cooler Bags',
    'sustainable_bags',
    'canvas',
    ARRAY['Jute', 'Cotton', 'Canvas'],
    'High-performance thermal tote bags insulated with plant-fiber batting and food-safe wipeable thermal interior lining. Keeps perishables and cold craft beverages chilled up to 6 hours without synthetic CFC foams.',
    9.80,
    300,
    'in_stock',
    'In Stock / 14 days custom branding',
    ARRAY['Thermal Rating AS 4184', 'Food Contact Compliant', 'Leak-Resistant Heat Sealed Seams'],
    'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'a1111111-1111-1111-1111-111111111110',
    'Natural Fiber Home Furnishing Cushions & Storage',
    'sustainable_bags',
    'jute',
    ARRAY['Jute', 'Cotton', 'Canvas'],
    'Hand-loomed textured cushion covers, laundry storage bins, and table runners. Imparts organic warmth and tactile aesthetics to contemporary architectural interiors, boutique hotel suites, and homeware distributors.',
    14.50,
    200,
    'in_stock',
    'In Stock / 3 weeks custom textile orders',
    ARRAY['Handloom Craft Mark', 'Heavy-Duty Golden Jute', 'Natural Azo-Free Dyes'],
    'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'a1111111-1111-1111-1111-111111111111',
    'Festive Holiday & Christmas Bags',
    'sustainable_bags',
    'jute',
    ARRAY['Jute', 'Cotton'],
    'Eco-friendly seasonal holiday gift sacks with festive woven trims, red/green accents, and sturdy double drawstrings. Essential for corporate end-of-year gifting, staff holiday hampers, and retail Christmas packaging.',
    3.90,
    500,
    'in_stock',
    'Ready for Q3/Q4 bulk shipment',
    ARRAY['Biodegradable Jute', 'Non-Toxic Water Pigments', 'Re-usable Heirloom Quality'],
    'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'a1111111-1111-1111-1111-111111111112',
    'Executive Padded Jute Laptop Bags',
    'sustainable_bags',
    'jute',
    ARRAY['Jute'],
    'Professional laptop briefcase tailored with dense organic wool felt shock-absorption lining, 15.6-inch device sleeve, accessory compartments, and detachable shoulder strap. Corporate sustainability statement piece.',
    16.90,
    250,
    'in_stock',
    'Ready to Ship (Sydney) / 2 weeks custom logo',
    ARRAY['Shock Absorption Tested', 'YKK Bio-Based Zippers', 'Sedex Responsible Manufacturing'],
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    true
),

-- CATEGORY 2: BIODEGRADABLE PRODUCTS (8 Products)
(
    'b2222222-2222-2222-2222-222222222201',
    'Certified Compostable Carry Bags (T-Shirt Retail Style)',
    'biodegradable',
    'vegetable_starch',
    ARRAY['Vegetable Starch'],
    'Retail checkout bags manufactured from GMO-free cornstarch and plant-derived PBAT. Dual certified Australian Home Compostable (AS 5810) and Commercial Compostable (AS 4736). High puncture resistance and moisture barrier.',
    0.18,
    5000,
    'in_stock',
    'Immediate dispatch from Sydney & Melbourne Hubs',
    ARRAY['AS 5810 Home Compostable', 'AS 4736 Commercial Compostable', 'ABAP Certified'],
    'https://images.unsplash.com/photo-1597484661643-2f5fef640dd1?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'b2222222-2222-2222-2222-222222222202',
    'Compostable Bag Roll (Perforated Produce Rolls)',
    'biodegradable',
    'vegetable_starch',
    ARRAY['Vegetable Starch'],
    'Continuous perforated fruit & vegetable bags on core rolls for grocers, health food supermarkets, and farmers markets. Fits standard supermarket fruit-aisle roll dispensers. Breathable plant biopolymer keeps greens crisp.',
    0.09,
    10000,
    'in_stock',
    'Ready to Ship (Pallet lots ready)',
    ARRAY['AS 5810 Home Compostable', 'Food Contact Safe FDA & EU', 'Microplastic-Free Guarantee'],
    'https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'b2222222-2222-2222-2222-222222222203',
    'Compostable Bottle Preform',
    'biodegradable',
    'vegetable_starch',
    ARRAY['Vegetable Starch'],
    'Injection-molded starch-based bottle preforms ready for stretch blow-molding packaging of cold drinks, organic oils, and cosmetics. Completely breaks down into natural humus in industrial compost facilities.',
    0.35,
    5000,
    'in_stock',
    '2 weeks manufacturing / samples in stock',
    ARRAY['AS 4736 Certified', 'BPA & Phthalate Free', 'Zero Toxic Leaching'],
    'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'b2222222-2222-2222-2222-222222222204',
    'Compostable Cling Wrap (Commercial Catering Roll)',
    'biodegradable',
    'vegetable_starch',
    ARRAY['Vegetable Starch'],
    'High-stretch, breathable food-grade wrap supplied in industrial cutter box rolls (30cm x 300m). Outstanding cling adhesion for commercial catering kitchens, delis, and hospitality meal prep without petrochemical PVC.',
    18.50,
    50,
    'in_stock',
    'Immediate dispatch from Sydney Hub',
    ARRAY['AS 4736 Commercial Compostable', 'PVC & Plasticizer Free', 'Food Contact Compliant'],
    'https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'b2222222-2222-2222-2222-222222222205',
    'Ocean-Safe Compostable Straws',
    'biodegradable',
    'vegetable_starch',
    ARRAY['Vegetable Starch'],
    'Non-soggy plant-starch drinking straws suitable for hot and cold beverages (-10°C to 70°C). Holds structure indefinitely in liquid. Decomposes harmlessly without creating microplastics if accidentally lost in nature.',
    0.04,
    10000,
    'in_stock',
    'In Stock (Bulk cartons of 5000)',
    ARRAY['Marine Biodegradable ASTM D6691', 'AS 5810 Home Compost', 'Zero PFAS'],
    'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'b2222222-2222-2222-2222-222222222206',
    'Compostable Zip-Lock Bags',
    'biodegradable',
    'vegetable_starch',
    ARRAY['Vegetable Starch'],
    'Resealable airtight plant-based pouches with tactile zipper track. Perfect for bulk spices, apothecary dry goods, dried superfoods, frozen portions, and eco-retail packaging. Home compostable and leak-resistant.',
    0.28,
    3000,
    'in_stock',
    'Ready to Ship (Sydney)',
    ARRAY['AS 5810 Home Compostable', 'Freezer Safe -20°C', 'Food Grade Certified'],
    'https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'b2222222-2222-2222-2222-222222222207',
    'Heavy-Duty Compostable Bin Liners (FOGO Approved)',
    'biodegradable',
    'vegetable_starch',
    ARRAY['Vegetable Starch'],
    'Extra-thick puncture-resistant waste liners (27L, 54L, 120L, 240L wheelie bin sizes). Fully certified for Australian municipal council Food Organics and Garden Organics (FOGO) commercial waste streams.',
    0.42,
    2000,
    'in_stock',
    'In Stock (Sydney & Melbourne Warehouses)',
    ARRAY['AS 4736 Certified', 'FOGO Council Compliant', 'Tear-Resistant Star-Sealed Base'],
    'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'b2222222-2222-2222-2222-222222222208',
    'Greaseproof Compostable Food Wraps',
    'biodegradable',
    'vegetable_starch',
    ARRAY['Vegetable Starch'],
    'High-barrier greaseproof sheets (300 x 300mm) coated with natural plant-starch wax. Designed for artisan sandwich delis, burger takeaway, bakery pastry liners, and charcuterie packaging. 100% PFAS-free.',
    0.08,
    5000,
    'in_stock',
    'Immediate Dispatch (Cases of 1000 sheets)',
    ARRAY['AS 5810 Certified', 'Zero Fluorochemicals / PFAS', 'Oven Safe up to 180°C'],
    'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
    true
),

-- CATEGORY 3: NATURADINE TABLEWARE (6 Products)
(
    'c3333333-3333-3333-3333-333333333301',
    'NaturaDine Areca & Bagasse Eco Dinner Plates',
    'naturadine',
    'areca',
    ARRAY['Areca', 'Bagasse'],
    'Pressed naturally fallen palm leaves and sugarcane bagasse commercial dinner plates (available in 7-inch, 9-inch, and 10-inch round/square). Chemical-free, microwave-safe, oven-safe up to 200°C, and compostable within 60 days.',
    0.85,
    1000,
    'in_stock',
    'In Stock (Sydney Hub) / Pallet lots ready',
    ARRAY['AS 5810 Home Compostable', 'Microwave & Oven Safe 200°C', 'TUV Austria OK Compost'],
    'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'c3333333-3333-3333-3333-333333333302',
    'NaturaDine Deep Round Bowls (350ml / 500ml)',
    'naturadine',
    'areca',
    ARRAY['Areca', 'Bagasse'],
    'Deep contoured natural grain bowls built for steaming broths, laksa, gourmet curries, poke bowls, and catering banquets. Sturdy thermal insulating walls that won''t burn hands or bend when loaded with hot liquids.',
    0.75,
    1000,
    'in_stock',
    'Immediate Dispatch from Sydney Hub',
    ARRAY['100% Fallen Leaf Material', 'Leak-Proof Natural Wax Layer', 'AS 5810 Certified'],
    'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'c3333333-3333-3333-3333-333333333303',
    'NaturaDine Clamshell Box (Hinged Takeaway Containers)',
    'naturadine',
    'bagasse',
    ARRAY['Areca', 'Bagasse'],
    'Molded sugarcane bagasse hinged meal boxes with dual locking tabs and steam vents. Certified PFAS-free. Built for commercial food trucks, catering services, and fast-casual restaurants adhering to Australian single-use plastic bans.',
    0.68,
    800,
    'in_stock',
    'Ready to Ship (Cases of 200)',
    ARRAY['AS 4736 Certified', 'Certified PFAS-Free (Fluorine-Free)', 'Hot Food Grade 120°C'],
    'https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'c3333333-3333-3333-3333-333333333304',
    'NaturaDine Bowls with Secure Lids',
    'naturadine',
    'bagasse',
    ARRAY['Areca', 'Bagasse'],
    'Heavyweight sugarcane pulp takeaway bowls with precision-matched snap-tight compostable lids. Spill-resistant perimeter channel guarantees zero leaks during UberEats and commercial courier transit.',
    0.88,
    800,
    'in_stock',
    'In Stock (Sydney & Melbourne Warehouses)',
    ARRAY['Spill-Proof Locking Lip', 'Microwave & Freezer Safe', 'AS 4736 Commercial Compost'],
    'https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'c3333333-3333-3333-3333-333333333305',
    'NaturaDine Heavy-Duty Cutlery (Fork / Spoon / Knife)',
    'naturadine',
    'bamboo',
    ARRAY['Areca', 'Bagasse', 'Bamboo'],
    'Sleek, ergonomic fork, spoon, and serrated knife crafted from dense organic MOSO bamboo and molded bagasse fibers. Splinter-free satin polish; cuts through roasted meats and dense salads without snapping.',
    0.22,
    2000,
    'in_stock',
    'Ready to Ship (Boxes of 1000)',
    ARRAY['FSC 100% Bamboo Certified', 'High-Torque Strength Tested', '100% Plastic-Free'],
    'https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?auto=format&fit=crop&w=800&q=80',
    true
),
(
    'c3333333-3333-3333-3333-333333333306',
    'NaturaDine Insulated Coffee Cups with Lids',
    'naturadine',
    'bagasse',
    ARRAY['Bagasse'],
    'Commercial cafe double-wall insulated hot cups (8oz, 12oz, 16oz) paired with plant-derived sip lids. Aqueous mineral lining eliminates petrochemical PE and PLA linings. Keeps coffee piping hot while comfortable to hold without sleeves.',
    0.32,
    1000,
    'in_stock',
    'In Stock / Pallet lots ready to ship',
    ARRAY['AS 5810 Certified', 'Aqueous Natural Barrier Coating', 'Barista Tested Tight Fit Rim'],
    'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=800&q=80',
    true
)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    category = EXCLUDED.category,
    material = EXCLUDED.material,
    available_materials = EXCLUDED.available_materials,
    description = EXCLUDED.description,
    base_price = EXCLUDED.base_price,
    moq = EXCLUDED.moq,
    stock_status = EXCLUDED.stock_status,
    lead_time = EXCLUDED.lead_time,
    certifications = EXCLUDED.certifications,
    image_url = EXCLUDED.image_url,
    is_active = EXCLUDED.is_active;

-- 2. Bulk Pricing Tiers
INSERT INTO public.bulk_pricing_tiers (product_id, min_qty, max_qty, price_per_unit)
VALUES
-- Sustainable Bags
('a1111111-1111-1111-1111-111111111101', 500, 999, 4.20),
('a1111111-1111-1111-1111-111111111101', 1000, 2499, 3.75),
('a1111111-1111-1111-1111-111111111101', 2500, 4999, 3.20),
('a1111111-1111-1111-1111-111111111101', 5000, NULL, 2.75),

-- Biodegradable Products
('b2222222-2222-2222-2222-222222222201', 5000, 9999, 0.18),
('b2222222-2222-2222-2222-222222222201', 10000, 24999, 0.14),
('b2222222-2222-2222-2222-222222222201', 25000, NULL, 0.11),

-- NaturaDine Tableware
('c3333333-3333-3333-3333-333333333301', 1000, 4999, 0.85),
('c3333333-3333-3333-3333-333333333301', 5000, 9999, 0.72),
('c3333333-3333-3333-3333-333333333301', 10000, NULL, 0.58)
ON CONFLICT DO NOTHING;

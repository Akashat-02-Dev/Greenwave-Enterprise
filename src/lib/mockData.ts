import { Product, Profile, Order, CategoryDefinition, MaterialDefinition } from "@/types/database";

export const MOCK_BUYER_PROFILE: Profile = {
  id: "b1000000-0000-0000-0000-000000000001",
  role: "buyer",
  username: "sydney_eco",
  approval_status: "approved",
  company_name: "Sydney Eco-Hospitality Group Pty Ltd",
  contact_name: "Liam O'Connor",
  abn: "51 824 753 556",
  created_at: "2026-01-15T08:30:00Z",
};

export const MOCK_PENDING_BUYER_PROFILE: Profile = {
  id: "b2000000-0000-0000-0000-000000000002",
  role: "buyer",
  username: "melbourne_cater",
  approval_status: "pending",
  company_name: "Melbourne Organic Catering Co Pty Ltd",
  contact_name: "Liam Patel",
  abn: "44 192 837 465",
  created_at: "2026-02-18T10:15:00Z",
};

export const MOCK_ADMIN_PROFILE: Profile = {
  id: "a0000000-0000-0000-0000-000000000001",
  role: "admin",
  username: "greenwave_admin",
  approval_status: "approved",
  company_name: "Greenwave Enterprise HQ (Australia)",
  contact_name: "Sarah Jenkins (Operations Director)",
  abn: "12 345 678 901",
  created_at: "2025-11-01T00:00:00Z",
};

export const INITIAL_BUYER_PROFILES: Profile[] = [
  MOCK_BUYER_PROFILE,
  MOCK_PENDING_BUYER_PROFILE,
];

export const INITIAL_PRODUCTS: Product[] = [
  // =========================================================================
  // CATEGORY 1: SUSTAINABLE BAGS (12 Products)
  // =========================================================================
  {
    id: "prod-bag-01",
    name: "Shopping / Promotional / Grocery / Events & Trade Show Bags",
    category: "sustainable_bags",
    material: "juco",
    available_materials: ["Juco", "Jute", "Organic Cotton", "Canvas", "Hemp"],
    description: "Export-grade high-durability carry tote designed for trade expos, retail grocery, and corporate marketing. Features cross-stitched handles and smooth printing surface optimized for fine-detail silkscreen and digital branding.",
    base_price: 4.20,
    moq: 500,
    stock_status: "in_stock",
    lead_time: "Ready to Ship / 10-14 days custom print",
    certifications: ["OEKO-TEX Standard 100", "GOTS Certified Organic", "Sedex SMETA Audited"],
    image_url: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "t01-1", product_id: "prod-bag-01", min_qty: 500, max_qty: 999, price_per_unit: 4.20 },
      { id: "t01-2", product_id: "prod-bag-01", min_qty: 1000, max_qty: 2499, price_per_unit: 3.75 },
      { id: "t01-3", product_id: "prod-bag-01", min_qty: 2500, max_qty: 4999, price_per_unit: 3.20 },
      { id: "t01-4", product_id: "prod-bag-01", min_qty: 5000, max_qty: null, price_per_unit: 2.75 },
    ],
  },
  {
    id: "prod-bag-02",
    name: "Bottle / Jar & Reusable Coffee Cup Bags",
    category: "sustainable_bags",
    material: "jute",
    available_materials: ["Juco", "Jute", "Cotton", "Canvas", "Hemp"],
    description: "Specialized single and multi-cell beverage carriers with reinforced internal protective dividers. Custom tailored for boutique Australian wineries, craft breweries, artisanal preserve jars, and barista coffee cup transit.",
    base_price: 3.80,
    moq: 300,
    stock_status: "in_stock",
    lead_time: "In Stock (Sydney Hub) / 2 weeks custom",
    certifications: ["100% Bio-based Material", "ISO 9001 Factory Quality", "Heavy Weight Tested"],
    image_url: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "t02-1", product_id: "prod-bag-02", min_qty: 300, max_qty: 999, price_per_unit: 3.80 },
      { id: "t02-2", product_id: "prod-bag-02", min_qty: 1000, max_qty: 2499, price_per_unit: 3.30 },
      { id: "t02-3", product_id: "prod-bag-02", min_qty: 2500, max_qty: null, price_per_unit: 2.85 },
    ],
  },
  {
    id: "prod-bag-03",
    name: "Cosmetic / Gift / Pencil Pouches & Drawstring Bags",
    category: "sustainable_bags",
    material: "cotton",
    available_materials: ["Juco", "Jute", "Cotton", "Canvas", "Hemp"],
    description: "Multi-functional unbleached organic pouches with natural cord drawstrings and wooden bead accents. Popular across Australian clean cosmetics brands, skincare packaging, hotel amenity kits, and luxury gift hampers.",
    base_price: 2.20,
    moq: 500,
    stock_status: "in_stock",
    lead_time: "Immediate dispatch (Warehouse stock)",
    certifications: ["GOTS Organic Certified", "Fair Trade Certified", "Zero Synthetic Bleaches"],
    image_url: "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "t03-1", product_id: "prod-bag-03", min_qty: 500, max_qty: 999, price_per_unit: 2.20 },
      { id: "t03-2", product_id: "prod-bag-03", min_qty: 1000, max_qty: 2499, price_per_unit: 1.85 },
      { id: "t03-3", product_id: "prod-bag-03", min_qty: 2500, max_qty: 4999, price_per_unit: 1.55 },
      { id: "t03-4", product_id: "prod-bag-03", min_qty: 5000, max_qty: null, price_per_unit: 1.30 },
    ],
  },
  {
    id: "prod-bag-04",
    name: "Shoulder / Tote / Messenger / Library / Folding Bags",
    category: "sustainable_bags",
    material: "canvas",
    available_materials: ["Juco", "Jute", "Cotton", "Canvas", "Hemp"],
    description: "Heavyweight 12oz washed canvas shoulder totes with internal accessory pocket and reinforced long webbing handles. Practical for university campuses, public libraries, bookstore merchandise, and foldable shopping totes.",
    base_price: 5.90,
    moq: 400,
    stock_status: "in_stock",
    lead_time: "Ready to Ship / 12-16 days custom print",
    certifications: ["Heavy-Duty 380 GSM", "OEKO-TEX Non-Toxic Dyes", "Reinforced Bar-Tack Stitching"],
    image_url: "https://images.unsplash.com/photo-1597484661643-2f5fef640dd1?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "t04-1", product_id: "prod-bag-04", min_qty: 400, max_qty: 999, price_per_unit: 5.90 },
      { id: "t04-2", product_id: "prod-bag-04", min_qty: 1000, max_qty: 2499, price_per_unit: 5.10 },
      { id: "t04-3", product_id: "prod-bag-04", min_qty: 2500, max_qty: 4999, price_per_unit: 4.40 },
      { id: "t04-4", product_id: "prod-bag-04", min_qty: 5000, max_qty: null, price_per_unit: 3.85 },
    ],
  },
  {
    id: "prod-bag-05",
    name: "Beach / Duffle & Weekend Backpack Bags",
    category: "sustainable_bags",
    material: "hemp",
    available_materials: ["Juco", "Jute", "Cotton", "Canvas", "Hemp"],
    description: "Rugged expedition-grade cylindrical duffles and roll-top backpacks with antique brass hardware, vegetable-tanned accents, and water-repellent biological plant wax finish. Preferred for coastal resorts and outdoor lifestyle retailers.",
    base_price: 18.50,
    moq: 200,
    stock_status: "in_stock",
    lead_time: "2-3 weeks production / Sydney stock available",
    certifications: ["Sustainable Pure Hemp Fibers", "High Tensile Tear Resistance", "Carbon-Neutral Supply Chain"],
    image_url: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "t05-1", product_id: "prod-bag-05", min_qty: 200, max_qty: 499, price_per_unit: 18.50 },
      { id: "t05-2", product_id: "prod-bag-05", min_qty: 500, max_qty: 999, price_per_unit: 16.20 },
      { id: "t05-3", product_id: "prod-bag-05", min_qty: 1000, max_qty: null, price_per_unit: 14.10 },
    ],
  },
  {
    id: "prod-bag-06",
    name: "Fashion / Handbags & Ladies Purse Bags",
    category: "sustainable_bags",
    material: "juco",
    available_materials: ["Juco", "Jute", "Cotton", "Canvas", "Hemp"],
    description: "Structured boutique lifestyle totes with natural cane handles, magnetic clasp, and interior cotton organizer pockets. Combines high fashion appeal with 100% natural biodegradable plant weave for ethical retail boutiques.",
    base_price: 12.40,
    moq: 250,
    stock_status: "in_stock",
    lead_time: "Ready to Ship / 14 days custom monogram",
    certifications: ["Artisanal Loom Weave", "Chemical-Free Plant Dyeing", "ISO 14001 Environmental"],
    image_url: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "t06-1", product_id: "prod-bag-06", min_qty: 250, max_qty: 499, price_per_unit: 12.40 },
      { id: "t06-2", product_id: "prod-bag-06", min_qty: 500, max_qty: 999, price_per_unit: 10.80 },
      { id: "t06-3", product_id: "prod-bag-06", min_qty: 1000, max_qty: null, price_per_unit: 9.20 },
    ],
  },
  {
    id: "prod-bag-07",
    name: "Heavy-Duty Sacks & Agricultural Hessian Bags",
    category: "sustainable_bags",
    material: "hessian",
    available_materials: ["Hessian"],
    description: "Traditional coarse-weave natural hessian burlap sacks certified food-grade (hydro-carbon free processing). Engineered for bulk green coffee beans, grains, potatoes, flood mitigation sandbags, and rustic merchandising.",
    base_price: 2.95,
    moq: 500,
    stock_status: "in_stock",
    lead_time: "Immediate dispatch from Sydney / Melbourne depot",
    certifications: ["Hydrocarbon-Free Jute Batching Oil (JBO)", "Food Grade Certified", "100% Biodegradable Burlap"],
    image_url: "https://images.unsplash.com/photo-1587293852726-70cdb56c2866?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "t07-1", product_id: "prod-bag-07", min_qty: 500, max_qty: 1999, price_per_unit: 2.95 },
      { id: "t07-2", product_id: "prod-bag-07", min_qty: 2000, max_qty: 4999, price_per_unit: 2.45 },
      { id: "t07-3", product_id: "prod-bag-07", min_qty: 5000, max_qty: null, price_per_unit: 1.95 },
    ],
  },
  {
    id: "prod-bag-08",
    name: "Breathable Open-Weave Mesh Bags",
    category: "sustainable_bags",
    material: "cotton",
    available_materials: ["Jute", "Cotton"],
    description: "Zero-plastic open net produce bags with secure drawstrings. Keeps fruits and vegetables fresh longer by allowing natural airflow. Engineered for zero-waste grocery chains, bulk food markets, and commercial produce distributors.",
    base_price: 1.85,
    moq: 1000,
    stock_status: "in_stock",
    lead_time: "Ready to Ship (Sydney stock)",
    certifications: ["GOTS Certified Organic", "Machine Washable", "Tare Weight Label Attached"],
    image_url: "https://images.unsplash.com/photo-1590736969955-71cc94801759?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "t08-1", product_id: "prod-bag-08", min_qty: 1000, max_qty: 2499, price_per_unit: 1.85 },
      { id: "t08-2", product_id: "prod-bag-08", min_qty: 2500, max_qty: 4999, price_per_unit: 1.50 },
      { id: "t08-3", product_id: "prod-bag-08", min_qty: 5000, max_qty: null, price_per_unit: 1.20 },
    ],
  },
  {
    id: "prod-bag-09",
    name: "Insulated Thermal Eco Cooler Bags",
    category: "sustainable_bags",
    material: "canvas",
    available_materials: ["Jute", "Cotton", "Canvas"],
    description: "High-performance thermal tote bags insulated with plant-fiber batting and food-safe wipeable thermal interior lining. Keeps perishables and cold craft beverages chilled up to 6 hours without synthetic CFC foams.",
    base_price: 9.80,
    moq: 300,
    stock_status: "in_stock",
    lead_time: "In Stock / 14 days custom branding",
    certifications: ["Thermal Rating AS 4184", "Food Contact Compliant", "Leak-Resistant Heat Sealed Seams"],
    image_url: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "t09-1", product_id: "prod-bag-09", min_qty: 300, max_qty: 749, price_per_unit: 9.80 },
      { id: "t09-2", product_id: "prod-bag-09", min_qty: 750, max_qty: 1499, price_per_unit: 8.50 },
      { id: "t09-3", product_id: "prod-bag-09", min_qty: 1500, max_qty: null, price_per_unit: 7.40 },
    ],
  },
  {
    id: "prod-bag-10",
    name: "Natural Fiber Home Furnishing Cushions & Storage",
    category: "sustainable_bags",
    material: "jute",
    available_materials: ["Jute", "Cotton", "Canvas"],
    description: "Hand-loomed textured cushion covers, laundry storage bins, and table runners. Imparts organic warmth and tactile aesthetics to contemporary architectural interiors, boutique hotel suites, and homeware distributors.",
    base_price: 14.50,
    moq: 200,
    stock_status: "in_stock",
    lead_time: "In Stock / 3 weeks custom textile orders",
    certifications: ["Handloom Craft Mark", "Heavy-Duty Golden Jute", "Natural Azo-Free Dyes"],
    image_url: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "t10-1", product_id: "prod-bag-10", min_qty: 200, max_qty: 499, price_per_unit: 14.50 },
      { id: "t10-2", product_id: "prod-bag-10", min_qty: 500, max_qty: 999, price_per_unit: 12.80 },
      { id: "t10-3", product_id: "prod-bag-10", min_qty: 1000, max_qty: null, price_per_unit: 11.00 },
    ],
  },
  {
    id: "prod-bag-11",
    name: "Festive Holiday & Christmas Bags",
    category: "sustainable_bags",
    material: "jute",
    available_materials: ["Jute", "Cotton"],
    description: "Eco-friendly seasonal holiday gift sacks with festive woven trims, red/green accents, and sturdy double drawstrings. Essential for corporate end-of-year gifting, staff holiday hampers, and retail Christmas packaging.",
    base_price: 3.90,
    moq: 500,
    stock_status: "in_stock",
    lead_time: "Ready for Q3/Q4 bulk shipment",
    certifications: ["Biodegradable Jute", "Non-Toxic Water Pigments", "Re-usable Heirloom Quality"],
    image_url: "https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "t11-1", product_id: "prod-bag-11", min_qty: 500, max_qty: 999, price_per_unit: 3.90 },
      { id: "t11-2", product_id: "prod-bag-11", min_qty: 1000, max_qty: 2499, price_per_unit: 3.30 },
      { id: "t11-3", product_id: "prod-bag-11", min_qty: 2500, max_qty: null, price_per_unit: 2.75 },
    ],
  },
  {
    id: "prod-bag-12",
    name: "Executive Padded Jute Laptop Bags",
    category: "sustainable_bags",
    material: "jute",
    available_materials: ["Jute"],
    description: "Professional laptop briefcase tailored with dense organic wool felt shock-absorption lining, 15.6-inch device sleeve, accessory compartments, and detachable shoulder strap. Corporate sustainability statement piece.",
    base_price: 16.90,
    moq: 250,
    stock_status: "in_stock",
    lead_time: "Ready to Ship (Sydney) / 2 weeks custom logo",
    certifications: ["Shock Absorption Tested", "YKK Bio-Based Zippers", "Sedex Responsible Manufacturing"],
    image_url: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "t12-1", product_id: "prod-bag-12", min_qty: 250, max_qty: 499, price_per_unit: 16.90 },
      { id: "t12-2", product_id: "prod-bag-12", min_qty: 500, max_qty: 999, price_per_unit: 14.75 },
      { id: "t12-3", product_id: "prod-bag-12", min_qty: 1000, max_qty: null, price_per_unit: 12.80 },
    ],
  },

  // =========================================================================
  // CATEGORY 2: BIODEGRADABLE PRODUCTS (8 Products)
  // =========================================================================
  {
    id: "prod-bio-01",
    name: "Certified Compostable Carry Bags (T-Shirt Retail Style)",
    category: "biodegradable",
    material: "vegetable_starch",
    available_materials: ["Vegetable Starch"],
    description: "Retail checkout bags manufactured from GMO-free cornstarch and plant-derived PBAT. Dual certified Australian Home Compostable (AS 5810) and Commercial Compostable (AS 4736). High puncture resistance and moisture barrier.",
    base_price: 0.18,
    moq: 5000,
    stock_status: "in_stock",
    lead_time: "Immediate dispatch from Sydney & Melbourne Hubs",
    certifications: ["AS 5810 Home Compostable", "AS 4736 Commercial Compostable", "ABAP Certified"],
    image_url: "https://images.unsplash.com/photo-1597484661643-2f5fef640dd1?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "tb01-1", product_id: "prod-bio-01", min_qty: 5000, max_qty: 9999, price_per_unit: 0.18 },
      { id: "tb01-2", product_id: "prod-bio-01", min_qty: 10000, max_qty: 24999, price_per_unit: 0.14 },
      { id: "tb01-3", product_id: "prod-bio-01", min_qty: 25000, max_qty: null, price_per_unit: 0.11 },
    ],
  },
  {
    id: "prod-bio-02",
    name: "Compostable Bag Roll (Perforated Produce Rolls)",
    category: "biodegradable",
    material: "vegetable_starch",
    available_materials: ["Vegetable Starch"],
    description: "Continuous perforated fruit & vegetable bags on core rolls for grocers, health food supermarkets, and farmers markets. Fits standard supermarket fruit-aisle roll dispensers. Breathable plant biopolymer keeps greens crisp.",
    base_price: 0.09,
    moq: 10000,
    stock_status: "in_stock",
    lead_time: "Ready to Ship (Pallet lots ready)",
    certifications: ["AS 5810 Home Compostable", "Food Contact Safe FDA & EU", "Microplastic-Free Guarantee"],
    image_url: "https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "tb02-1", product_id: "prod-bio-02", min_qty: 10000, max_qty: 24999, price_per_unit: 0.09 },
      { id: "tb02-2", product_id: "prod-bio-02", min_qty: 25000, max_qty: 49999, price_per_unit: 0.075 },
      { id: "tb02-3", product_id: "prod-bio-02", min_qty: 50000, max_qty: null, price_per_unit: 0.06 },
    ],
  },
  {
    id: "prod-bio-03",
    name: "Compostable Bottle Preform",
    category: "biodegradable",
    material: "vegetable_starch",
    available_materials: ["Vegetable Starch"],
    description: "Injection-molded starch-based bottle preforms ready for stretch blow-molding packaging of cold drinks, organic oils, and cosmetics. Completely breaks down into natural humus in industrial compost facilities.",
    base_price: 0.35,
    moq: 5000,
    stock_status: "in_stock",
    lead_time: "2 weeks manufacturing / samples in stock",
    certifications: ["AS 4736 Certified", "BPA & Phthalate Free", "Zero Toxic Leaching"],
    image_url: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "tb03-1", product_id: "prod-bio-03", min_qty: 5000, max_qty: 9999, price_per_unit: 0.35 },
      { id: "tb03-2", product_id: "prod-bio-03", min_qty: 10000, max_qty: 24999, price_per_unit: 0.29 },
      { id: "tb03-3", product_id: "prod-bio-03", min_qty: 25000, max_qty: null, price_per_unit: 0.24 },
    ],
  },
  {
    id: "prod-bio-04",
    name: "Compostable Cling Wrap (Commercial Catering Roll)",
    category: "biodegradable",
    material: "vegetable_starch",
    available_materials: ["Vegetable Starch"],
    description: "High-stretch, breathable food-grade wrap supplied in industrial cutter box rolls (30cm x 300m). Outstanding cling adhesion for commercial catering kitchens, delis, and hospitality meal prep without petrochemical PVC.",
    base_price: 18.50,
    moq: 50,
    stock_status: "in_stock",
    lead_time: "Immediate dispatch from Sydney Hub",
    certifications: ["AS 4736 Commercial Compostable", "PVC & Plasticizer Free", "Food Contact Compliant"],
    image_url: "https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "tb04-1", product_id: "prod-bio-04", min_qty: 50, max_qty: 199, price_per_unit: 18.50 },
      { id: "tb04-2", product_id: "prod-bio-04", min_qty: 200, max_qty: 499, price_per_unit: 15.90 },
      { id: "tb04-3", product_id: "prod-bio-04", min_qty: 500, max_qty: null, price_per_unit: 13.50 },
    ],
  },
  {
    id: "prod-bio-05",
    name: "Ocean-Safe Compostable Straws",
    category: "biodegradable",
    material: "vegetable_starch",
    available_materials: ["Vegetable Starch"],
    description: "Non-soggy plant-starch drinking straws suitable for hot and cold beverages (-10°C to 70°C). Holds structure indefinitely in liquid. Decomposes harmlessly without creating microplastics if accidentally lost in nature.",
    base_price: 0.04,
    moq: 10000,
    stock_status: "in_stock",
    lead_time: "In Stock (Bulk cartons of 5000)",
    certifications: ["Marine Biodegradable ASTM D6691", "AS 5810 Home Compost", "Zero PFAS"],
    image_url: "https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "tb05-1", product_id: "prod-bio-05", min_qty: 10000, max_qty: 24999, price_per_unit: 0.04 },
      { id: "tb05-2", product_id: "prod-bio-05", min_qty: 25000, max_qty: 49999, price_per_unit: 0.032 },
      { id: "tb05-3", product_id: "prod-bio-05", min_qty: 50000, max_qty: null, price_per_unit: 0.025 },
    ],
  },
  {
    id: "prod-bio-06",
    name: "Compostable Zip-Lock Bags",
    category: "biodegradable",
    material: "vegetable_starch",
    available_materials: ["Vegetable Starch"],
    description: "Resealable airtight plant-based pouches with tactile zipper track. Perfect for bulk spices, apothecary dry goods, dried superfoods, frozen portions, and eco-retail packaging. Home compostable and leak-resistant.",
    base_price: 0.28,
    moq: 3000,
    stock_status: "in_stock",
    lead_time: "Ready to Ship (Sydney)",
    certifications: ["AS 5810 Home Compostable", "Freezer Safe -20°C", "Food Grade Certified"],
    image_url: "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "tb06-1", product_id: "prod-bio-06", min_qty: 3000, max_qty: 7499, price_per_unit: 0.28 },
      { id: "tb06-2", product_id: "prod-bio-06", min_qty: 7500, max_qty: 14999, price_per_unit: 0.22 },
      { id: "tb06-3", product_id: "prod-bio-06", min_qty: 15000, max_qty: null, price_per_unit: 0.18 },
    ],
  },
  {
    id: "prod-bio-07",
    name: "Heavy-Duty Compostable Bin Liners (FOGO Approved)",
    category: "biodegradable",
    material: "vegetable_starch",
    available_materials: ["Vegetable Starch"],
    description: "Extra-thick puncture-resistant waste liners (27L, 54L, 120L, 240L wheelie bin sizes). Fully certified for Australian municipal council Food Organics and Garden Organics (FOGO) commercial waste streams.",
    base_price: 0.42,
    moq: 2000,
    stock_status: "in_stock",
    lead_time: "In Stock (Sydney & Melbourne Warehouses)",
    certifications: ["AS 4736 Certified", "FOGO Council Compliant", "Tear-Resistant Star-Sealed Base"],
    image_url: "https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "tb07-1", product_id: "prod-bio-07", min_qty: 2000, max_qty: 4999, price_per_unit: 0.42 },
      { id: "tb07-2", product_id: "prod-bio-07", min_qty: 5000, max_qty: 9999, price_per_unit: 0.35 },
      { id: "tb07-3", product_id: "prod-bio-07", min_qty: 10000, max_qty: null, price_per_unit: 0.29 },
    ],
  },
  {
    id: "prod-bio-08",
    name: "Greaseproof Compostable Food Wraps",
    category: "biodegradable",
    material: "vegetable_starch",
    available_materials: ["Vegetable Starch"],
    description: "High-barrier greaseproof sheets (300 x 300mm) coated with natural plant-starch wax. Designed for artisan sandwich delis, burger takeaway, bakery pastry liners, and charcuterie packaging. 100% PFAS-free.",
    base_price: 0.08,
    moq: 5000,
    stock_status: "in_stock",
    lead_time: "Immediate Dispatch (Cases of 1000 sheets)",
    certifications: ["AS 5810 Certified", "Zero Fluorochemicals / PFAS", "Oven Safe up to 180°C"],
    image_url: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "tb08-1", product_id: "prod-bio-08", min_qty: 5000, max_qty: 9999, price_per_unit: 0.08 },
      { id: "tb08-2", product_id: "prod-bio-08", min_qty: 10000, max_qty: 24999, price_per_unit: 0.065 },
      { id: "tb08-3", product_id: "prod-bio-08", min_qty: 25000, max_qty: null, price_per_unit: 0.052 },
    ],
  },

  // =========================================================================
  // CATEGORY 3: NATURADINE TABLEWARE (6 Products)
  // =========================================================================
  {
    id: "prod-nat-01",
    name: "NaturaDine Areca & Bagasse Eco Dinner Plates",
    category: "naturadine",
    material: "areca",
    available_materials: ["Areca", "Bagasse"],
    description: "Pressed naturally fallen palm leaves and sugarcane bagasse commercial dinner plates (available in 7-inch, 9-inch, and 10-inch round/square). Chemical-free, microwave-safe, oven-safe up to 200°C, and compostable within 60 days.",
    base_price: 0.85,
    moq: 1000,
    stock_status: "in_stock",
    lead_time: "In Stock (Sydney Hub) / Pallet lots ready",
    certifications: ["AS 5810 Home Compostable", "Microwave & Oven Safe 200°C", "TUV Austria OK Compost"],
    image_url: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "tn01-1", product_id: "prod-nat-01", min_qty: 1000, max_qty: 4999, price_per_unit: 0.85 },
      { id: "tn01-2", product_id: "prod-nat-01", min_qty: 5000, max_qty: 9999, price_per_unit: 0.72 },
      { id: "tn01-3", product_id: "prod-nat-01", min_qty: 10000, max_qty: null, price_per_unit: 0.58 },
    ],
  },
  {
    id: "prod-nat-02",
    name: "NaturaDine Deep Round Bowls (350ml / 500ml)",
    category: "naturadine",
    material: "areca",
    available_materials: ["Areca", "Bagasse"],
    description: "Deep contoured natural grain bowls built for steaming broths, laksa, gourmet curries, poke bowls, and catering banquets. Sturdy thermal insulating walls that won't burn hands or bend when loaded with hot liquids.",
    base_price: 0.75,
    moq: 1000,
    stock_status: "in_stock",
    lead_time: "Immediate Dispatch from Sydney Hub",
    certifications: ["100% Fallen Leaf Material", "Leak-Proof Natural Wax Layer", "AS 5810 Certified"],
    image_url: "https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "tn02-1", product_id: "prod-nat-02", min_qty: 1000, max_qty: 4999, price_per_unit: 0.75 },
      { id: "tn02-2", product_id: "prod-nat-02", min_qty: 5000, max_qty: 9999, price_per_unit: 0.62 },
      { id: "tn02-3", product_id: "prod-nat-02", min_qty: 10000, max_qty: null, price_per_unit: 0.50 },
    ],
  },
  {
    id: "prod-nat-03",
    name: "NaturaDine Clamshell Box (Hinged Takeaway Containers)",
    category: "naturadine",
    material: "bagasse",
    available_materials: ["Areca", "Bagasse"],
    description: "Molded sugarcane bagasse hinged meal boxes with dual locking tabs and steam vents. Certified PFAS-free. Built for commercial food trucks, catering services, and fast-casual restaurants adhering to Australian single-use plastic bans.",
    base_price: 0.68,
    moq: 800,
    stock_status: "in_stock",
    lead_time: "Ready to Ship (Cases of 200)",
    certifications: ["AS 4736 Certified", "Certified PFAS-Free (Fluorine-Free)", "Hot Food Grade 120°C"],
    image_url: "https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "tn03-1", product_id: "prod-nat-03", min_qty: 800, max_qty: 2499, price_per_unit: 0.68 },
      { id: "tn03-2", product_id: "prod-nat-03", min_qty: 2500, max_qty: 4999, price_per_unit: 0.56 },
      { id: "tn03-3", product_id: "prod-nat-03", min_qty: 5000, max_qty: null, price_per_unit: 0.46 },
    ],
  },
  {
    id: "prod-nat-04",
    name: "NaturaDine Bowls with Secure Lids",
    category: "naturadine",
    material: "bagasse",
    available_materials: ["Areca", "Bagasse"],
    description: "Heavyweight sugarcane pulp takeaway bowls with precision-matched snap-tight compostable lids. Spill-resistant perimeter channel guarantees zero leaks during UberEats and commercial courier transit.",
    base_price: 0.88,
    moq: 800,
    stock_status: "in_stock",
    lead_time: "In Stock (Sydney & Melbourne Warehouses)",
    certifications: ["Spill-Proof Locking Lip", "Microwave & Freezer Safe", "AS 4736 Commercial Compost"],
    image_url: "https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "tn04-1", product_id: "prod-nat-04", min_qty: 800, max_qty: 2499, price_per_unit: 0.88 },
      { id: "tn04-2", product_id: "prod-nat-04", min_qty: 2500, max_qty: 4999, price_per_unit: 0.74 },
      { id: "tn04-3", product_id: "prod-nat-04", min_qty: 5000, max_qty: null, price_per_unit: 0.62 },
    ],
  },
  {
    id: "prod-nat-05",
    name: "NaturaDine Heavy-Duty Cutlery (Fork / Spoon / Knife)",
    category: "naturadine",
    material: "bamboo",
    available_materials: ["Areca", "Bagasse", "Bamboo"],
    description: "Sleek, ergonomic fork, spoon, and serrated knife crafted from dense organic MOSO bamboo and molded bagasse fibers. Splinter-free satin polish; cuts through roasted meats and dense salads without snapping.",
    base_price: 0.22,
    moq: 2000,
    stock_status: "in_stock",
    lead_time: "Ready to Ship (Boxes of 1000)",
    certifications: ["FSC 100% Bamboo Certified", "High-Torque Strength Tested", "100% Plastic-Free"],
    image_url: "https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "tn05-1", product_id: "prod-nat-05", min_qty: 2000, max_qty: 4999, price_per_unit: 0.22 },
      { id: "tn05-2", product_id: "prod-nat-05", min_qty: 5000, max_qty: 9999, price_per_unit: 0.18 },
      { id: "tn05-3", product_id: "prod-nat-05", min_qty: 10000, max_qty: null, price_per_unit: 0.14 },
    ],
  },
  {
    id: "prod-nat-06",
    name: "NaturaDine Insulated Coffee Cups with Lids",
    category: "naturadine",
    material: "bagasse",
    available_materials: ["Bagasse"],
    description: "Commercial cafe double-wall insulated hot cups (8oz, 12oz, 16oz) paired with plant-derived sip lids. Aqueous mineral lining eliminates petrochemical PE and PLA linings. Keeps coffee piping hot while comfortable to hold without sleeves.",
    base_price: 0.32,
    moq: 1000,
    stock_status: "in_stock",
    lead_time: "In Stock / Pallet lots ready to ship",
    certifications: ["AS 5810 Certified", "Aqueous Natural Barrier Coating", "Barista Tested Tight Fit Rim"],
    image_url: "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    bulk_pricing_tiers: [
      { id: "tn06-1", product_id: "prod-nat-06", min_qty: 1000, max_qty: 4999, price_per_unit: 0.32 },
      { id: "tn06-2", product_id: "prod-nat-06", min_qty: 5000, max_qty: 9999, price_per_unit: 0.26 },
      { id: "tn06-3", product_id: "prod-nat-06", min_qty: 10000, max_qty: null, price_per_unit: 0.21 },
    ],
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: "ord-8921-au",
    buyer_id: "b1000000-0000-0000-0000-000000000001",
    status: "manufacturing",
    total_amount: 8000.00,
    shipping_address: {
      recipient_name: "Liam O'Connor",
      company_name: "Sydney Eco-Hospitality Group",
      abn: "51 824 753 556",
      street_address: "Level 4, 180 George Street",
      suburb_city: "Sydney",
      state: "NSW",
      postcode: "2000",
      phone: "+61 2 9234 5678",
      delivery_notes: "Loading dock via Pitt St entrance. High-pallet jack required.",
    },
    tracking_number: "STAR-AU-99281746",
    created_at: "2026-02-10T14:20:00Z",
    order_items: [
      {
        id: "item-1",
        order_id: "ord-8921-au",
        product_id: "prod-bag-01",
        quantity: 2500,
        unit_price: 3.20,
        custom_design_path: "custom-designs/b1000000-0000-0000-0000-000000000001/sydney-eco-logo.svg",
        custom_instructions: "Print company emblem in Forest Green (#114C4A) centered on both front and back panels. Bleed margin 15mm.",
        products: INITIAL_PRODUCTS[0],
      },
    ],
  },
  {
    id: "ord-8714-au",
    buyer_id: "b1000000-0000-0000-0000-000000000001",
    status: "shipped",
    total_amount: 5800.00,
    shipping_address: {
      recipient_name: "Liam O'Connor",
      company_name: "Sydney Eco-Hospitality Group",
      abn: "51 824 753 556",
      street_address: "Level 4, 180 George Street",
      suburb_city: "Sydney",
      state: "NSW",
      postcode: "2000",
      phone: "+61 2 9234 5678",
    },
    tracking_number: "AUSPOST-EXP-44019283",
    created_at: "2026-02-01T09:15:00Z",
    order_items: [
      {
        id: "item-2",
        order_id: "ord-8714-au",
        product_id: "prod-nat-01",
        quantity: 10000,
        unit_price: 0.58,
        custom_design_path: null,
        custom_instructions: "Standard unbranded master carton packaging.",
        products: INITIAL_PRODUCTS[20],
      },
    ],
  },
  {
    id: "ord-8409-au",
    buyer_id: "b1000000-0000-0000-0000-000000000001",
    status: "delivered",
    total_amount: 1400.00,
    shipping_address: {
      recipient_name: "Liam O'Connor",
      company_name: "Sydney Eco-Hospitality Group",
      abn: "51 824 753 556",
      street_address: "Level 4, 180 George Street",
      suburb_city: "Sydney",
      state: "NSW",
      postcode: "2000",
      phone: "+61 2 9234 5678",
    },
    tracking_number: "TOLL-EXP-7761002",
    created_at: "2026-01-20T11:00:00Z",
    order_items: [
      {
        id: "item-3",
        order_id: "ord-8409-au",
        product_id: "prod-nat-05",
        quantity: 10000,
        unit_price: 0.14,
        custom_design_path: "custom-designs/b1000000-0000-0000-0000-000000000001/brand-monogram.svg",
        custom_instructions: "Laser etched logo on bamboo utensil handles.",
        products: INITIAL_PRODUCTS[24],
      },
    ],
  },
];

// =========================================================================
// CATEGORY AND MATERIAL SPECIFICATION REGISTRIES
// =========================================================================

export const INITIAL_CATEGORIES: CategoryDefinition[] = [
  {
    id: "cat-bags",
    name: "Sustainable Bags",
    slug: "sustainable_bags",
    description: "Export-grade natural fiber tote bags, backpacks, drawstring pouches, and promotional merchandise.",
    icon: "ShoppingBag",
  },
  {
    id: "cat-bio",
    name: "Biodegradable Products",
    slug: "biodegradable",
    description: "Plant biopolymer films, carry bags, straws, and bin liners certified AS 4736 / AS 5810.",
    icon: "Recycle",
  },
  {
    id: "cat-dine",
    name: "NaturaDine Tableware",
    slug: "naturadine",
    description: "Areca palm leaf and sugarcane bagasse commercial food service dinnerware, bowls, and containers.",
    icon: "UtensilsCrossed",
  },
];

export const INITIAL_MATERIALS: MaterialDefinition[] = [
  { id: "mat-juco", name: "Juco Blend", slug: "juco", origin: "Golden Jute & Organic Cotton Weave", compostability: "100% Biodegradable Plant Fibers", description: "Refined weave offering fine silkscreen clarity with superior tensile tear resistance." },
  { id: "mat-jute", name: "100% Golden Jute", slug: "jute", origin: "Golden Jute Bast Fiber", compostability: "Naturally Soil Biodegradable", description: "Indigenous, fast-regenerating golden fiber with natural anti-static properties." },
  { id: "mat-cotton", name: "Organic Cotton", slug: "cotton", origin: "GOTS Certified Raw Cotton", compostability: "Home Compostable Fiber", description: "Unbleached, pesticide-free cotton ideal for clean beauty and produce carrying." },
  { id: "mat-canvas", name: "Heavyweight Canvas", slug: "canvas", origin: "Dense Unbleached Cotton Duck (380+ GSM)", compostability: "Long Lifecycle & Biodegradable", description: "High-density heavy-duty commercial weave for long-lasting reusability." },
  { id: "mat-hemp", name: "Natural Hemp Fiber", slug: "hemp", origin: "Low-water Sustainable Hemp Cultivation", compostability: "100% Natural Bast Fiber", description: "Ultra-resilient antimicrobial fiber requiring minimal irrigation or chemical inputs." },
  { id: "mat-hessian", name: "Hessian Burlap", slug: "hessian", origin: "Coarse Golden Jute Yarn", compostability: "Compostable Agricultural Grade", description: "Hydrocarbon-free batching oil (JBO) processed coarse cloth for agricultural transit." },
  { id: "mat-starch", name: "Vegetable Starch", slug: "vegetable_starch", origin: "Cornstarch & Plant Biopolymers (PLA/PBAT)", compostability: "Certified AS 5810 (Home) / AS 4736 (Commercial)", description: "Zero-petrochemical biopolymer that returns to organic humus without microplastics." },
  { id: "mat-areca", name: "Areca Palm Leaf", slug: "areca", origin: "Naturally Fallen Palm Fronds (Zero Tree Cutting)", compostability: "Home Compostable in 60 Days", description: "Heat-pressed fallen fronds with natural wax sheen; oven, microwave, and liquid proof." },
  { id: "mat-bagasse", name: "Sugarcane Bagasse", slug: "bagasse", origin: "Repurposed Sugar Mill Crushed Cane Pulp", compostability: "Certified Commercial Compostable", description: "High-density molded agricultural waste fiber; heat resistant up to 120°C and PFAS-free." },
  { id: "mat-bamboo", name: "MOSO Bamboo", slug: "bamboo", origin: "Fast-regenerating Bamboo Culms", compostability: "Zero Plastic Solid Hardwood", description: "Self-regenerating timber alternative with natural tensile strength and splinter-free finish." },
];

// Local storage keys for runtime Admin CRUD operations
const CATALOG_STORAGE_KEY = "greenwave_enterprise_products_catalog_v2";
const CATEGORIES_STORAGE_KEY = "greenwave_enterprise_categories_v1";
const MATERIALS_STORAGE_KEY = "greenwave_enterprise_materials_v1";

export function getPlatformCategories(): CategoryDefinition[] {
  if (typeof window === "undefined") {
    return INITIAL_CATEGORIES;
  }
  try {
    const raw = localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(INITIAL_CATEGORIES));
      return INITIAL_CATEGORIES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.warn("Could not read categories from localStorage:", err);
  }
  return INITIAL_CATEGORIES;
}

export function savePlatformCategories(categories: CategoryDefinition[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
    window.dispatchEvent(new Event("greenwave_catalog_updated"));
  } catch (err) {
    console.error("Failed to save categories to localStorage:", err);
  }
}

export function getPlatformMaterials(): MaterialDefinition[] {
  if (typeof window === "undefined") {
    return INITIAL_MATERIALS;
  }
  try {
    const raw = localStorage.getItem(MATERIALS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(MATERIALS_STORAGE_KEY, JSON.stringify(INITIAL_MATERIALS));
      return INITIAL_MATERIALS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.warn("Could not read materials from localStorage:", err);
  }
  return INITIAL_MATERIALS;
}

export function savePlatformMaterials(materials: MaterialDefinition[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(MATERIALS_STORAGE_KEY, JSON.stringify(materials));
    window.dispatchEvent(new Event("greenwave_catalog_updated"));
  } catch (err) {
    console.error("Failed to save materials to localStorage:", err);
  }
}

export function getPlatformProducts(): Product[] {
  if (typeof window === "undefined") {
    return INITIAL_PRODUCTS;
  }
  try {
    const raw = localStorage.getItem(CATALOG_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.warn("Could not read products from localStorage:", err);
  }
  return INITIAL_PRODUCTS;
}

export function savePlatformProducts(products: Product[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(products));
    window.dispatchEvent(new Event("greenwave_catalog_updated"));
  } catch (err) {
    console.error("Failed to save products to localStorage:", err);
  }
}

export function resetPlatformProducts(): Product[] {
  if (typeof window !== "undefined") {
    localStorage.removeItem(CATALOG_STORAGE_KEY);
    localStorage.removeItem(CATEGORIES_STORAGE_KEY);
    localStorage.removeItem(MATERIALS_STORAGE_KEY);
    window.dispatchEvent(new Event("greenwave_catalog_updated"));
  }
  return INITIAL_PRODUCTS;
}


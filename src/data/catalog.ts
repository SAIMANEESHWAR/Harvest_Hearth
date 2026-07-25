import vegImg from "@/assets/cat-vegetables.jpg";
import fruitImg from "@/assets/cat-fruits.jpg";
import greensImg from "@/assets/cat-greens.jpg";
import herbsImg from "@/assets/cat-herbs.jpg";
import farmImg from "@/assets/cat-farm.jpg";
import seasonalImg from "@/assets/cat-seasonal.jpg";

export type Category = {
  slug: string;
  name: string;
  image: string;
  description: string;
};

export const categories: Category[] = [
  { slug: "vegetables", name: "Vegetables", image: vegImg, description: "Field-fresh heirloom vegetables, picked at peak flavor." },
  { slug: "fruits", name: "Fruits", image: fruitImg, description: "Tree-ripened fruits bursting with natural sweetness." },
  { slug: "leafy-greens", name: "Leafy Greens", image: greensImg, description: "Tender greens harvested the morning of delivery." },
  { slug: "herbs", name: "Fresh Herbs", image: herbsImg, description: "Aromatic culinary herbs grown without pesticides." },
  { slug: "farm-products", name: "Farm Products", image: farmImg, description: "Farmhouse milk, cold-pressed oils, raw honey & ghee." },
  { slug: "seasonal", name: "Seasonal", image: seasonalImg, description: "This season's best — while the harvest lasts." },
];

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string; // slug
  categoryName: string;
  unit: string;
  price: number;
  originalPrice?: number;
  image: string; // uses category flat-lay for now
  description: string;
  stock: number;
  organic?: boolean;
  seasonal?: boolean;
  featured?: boolean;
  bestSeller?: boolean;
  harvestDate?: string;
  storage?: string;
  nutrition?: string;
};

const p = (
  id: string,
  name: string,
  category: string,
  categoryName: string,
  unit: string,
  price: number,
  originalPrice: number | undefined,
  image: string,
  extras: Partial<Product> = {},
): Product => ({
  id,
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
  name,
  category,
  categoryName,
  unit,
  price,
  originalPrice,
  image,
  description:
    extras.description ??
    `Grown on our family farm using natural methods. Hand-picked at peak ripeness and delivered within 24 hours of harvest.`,
  stock: extras.stock ?? 24,
  organic: extras.organic ?? true,
  seasonal: extras.seasonal,
  featured: extras.featured,
  bestSeller: extras.bestSeller,
  harvestDate: extras.harvestDate ?? "Harvested within 24 hours",
  storage: extras.storage ?? "Refrigerate. Best consumed within 4–5 days.",
  nutrition: extras.nutrition ?? "Rich in vitamins, minerals and dietary fibre.",
});

export const products: Product[] = [
  p("v1", "Vine Ripened Tomatoes", "vegetables", "Vegetables", "per 500 g", 60, 80, vegImg, { featured: true, bestSeller: true }),
  p("v2", "Baby Eggplant", "vegetables", "Vegetables", "per 500 g", 55, undefined, vegImg),
  p("v3", "Rainbow Bell Peppers", "vegetables", "Vegetables", "per 250 g", 90, 110, vegImg, { featured: true }),
  p("v4", "Cucumber", "vegetables", "Vegetables", "per kg", 40, undefined, vegImg),
  p("v5", "Zucchini", "vegetables", "Vegetables", "per 500 g", 70, undefined, vegImg),

  p("f1", "Alphonso Mango", "fruits", "Fruits", "per kg", 380, 420, fruitImg, { featured: true, seasonal: true, bestSeller: true }),
  p("f2", "Pomegranate", "fruits", "Fruits", "per kg", 180, undefined, fruitImg),
  p("f3", "Sweet Oranges", "fruits", "Fruits", "per kg", 120, 140, fruitImg),
  p("f4", "Green Grapes", "fruits", "Fruits", "per 500 g", 95, undefined, fruitImg, { seasonal: true }),
  p("f5", "Farm Apples", "fruits", "Fruits", "per kg", 220, undefined, fruitImg),

  p("g1", "Baby Spinach", "leafy-greens", "Leafy Greens", "per bunch", 45, undefined, greensImg, { bestSeller: true }),
  p("g2", "Curly Kale", "leafy-greens", "Leafy Greens", "per bunch", 75, 90, greensImg),
  p("g3", "Butter Lettuce", "leafy-greens", "Leafy Greens", "per head", 60, undefined, greensImg),
  p("g4", "Swiss Chard", "leafy-greens", "Leafy Greens", "per bunch", 65, undefined, greensImg),

  p("h1", "Sweet Basil", "herbs", "Fresh Herbs", "per bunch", 35, undefined, herbsImg, { featured: true }),
  p("h2", "Fresh Mint", "herbs", "Fresh Herbs", "per bunch", 25, undefined, herbsImg),
  p("h3", "Cilantro", "herbs", "Fresh Herbs", "per bunch", 20, undefined, herbsImg, { bestSeller: true }),
  p("h4", "Rosemary Sprigs", "herbs", "Fresh Herbs", "per packet", 55, undefined, herbsImg),

  p("fp1", "Farmhouse Cow Milk", "farm-products", "Farm Products", "per litre", 90, undefined, farmImg, { bestSeller: true, storage: "Refrigerate immediately. Boil before consumption." }),
  p("fp2", "Free-Range Brown Eggs", "farm-products", "Farm Products", "pack of 6", 85, undefined, farmImg, { featured: true }),
  p("fp3", "Raw Wildflower Honey", "farm-products", "Farm Products", "per 500 g jar", 420, 480, farmImg),
  p("fp4", "A2 Cultured Ghee", "farm-products", "Farm Products", "per 500 g jar", 780, undefined, farmImg),

  p("s1", "Sun-Kissed Strawberries", "seasonal", "Seasonal", "per 250 g", 140, 160, seasonalImg, { seasonal: true, featured: true }),
  p("s2", "Orchard Peaches", "seasonal", "Seasonal", "per 500 g", 180, undefined, seasonalImg, { seasonal: true }),
  p("s3", "Sweet Cherries", "seasonal", "Seasonal", "per 250 g", 220, 260, seasonalImg, { seasonal: true, bestSeller: true }),
];

export const stores = [
  {
    id: "s1",
    name: "Harvest & Hearth — Green Market",
    address: "12 Orchard Lane, MG Road, Bengaluru 560001",
    phone: "+91 90000 12345",
    hours: "Mon–Sun · 7:00 AM – 9:00 PM",
    mapsUrl: "https://maps.google.com",
    areas: ["MG Road", "Indiranagar", "Koramangala", "Jayanagar"],
  },
  {
    id: "s2",
    name: "Harvest & Hearth — Farm Store",
    address: "7 Meadow View, Whitefield, Bengaluru 560066",
    phone: "+91 90000 67890",
    hours: "Mon–Sun · 8:00 AM – 8:30 PM",
    mapsUrl: "https://maps.google.com",
    areas: ["Whitefield", "Marathahalli", "Brookefield", "ITPL"],
  },
];

export const BUSINESS = {
  name: "Harvest & Hearth",
  tagline: "Fresh From Our Farm to Your Home",
  whatsapp: "919000012345", // placeholder
  email: "hello@harvestandhearth.farm",
};

export const findProduct = (slug: string) => products.find((x) => x.slug === slug);
export const relatedProducts = (p: Product, n = 4) =>
  products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, n);

/**
 * Seed 5 neat products per category into MongoDB Atlas.
 * Usage: node scripts/seed-products.mjs
 */
import dns from "dns";
import { config } from "dotenv";
import { MongoClient } from "mongodb";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
config();

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI required");
  process.exit(1);
}

const slugify = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|$)/g, "");

/** Clean food photography (Unsplash CDN) */
const img = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&h=800&q=80`;

const catalog = [
  {
    category: "vegetables",
    categoryName: "Vegetables",
    products: [
      {
        name: "Farm Fresh Tomatoes",
        unit: "per kg",
        price: 60,
        originalPrice: 75,
        costPrice: 35,
        description: "Juicy, vine-ripened tomatoes picked at peak sweetness for salads and curries.",
        image: img("photo-1546097652-43f8f2e6c6b6"),
        organic: true,
        featured: true,
        bestSeller: true,
        stock: 80,
      },
      {
        name: "Baby Eggplant",
        unit: "per 500 g",
        price: 45,
        costPrice: 22,
        description: "Tender baby brinjals with thin skin — perfect for roasting and curry.",
        image: img("photo-1615485925645-487798a5e8eb"),
        organic: true,
        stock: 55,
      },
      {
        name: "Crisp Cucumbers",
        unit: "per kg",
        price: 40,
        costPrice: 18,
        description: "Cool, crunchy cucumbers harvested fresh for raita and salads.",
        image: img("photo-1449300079323-98d43ea694a1"),
        organic: true,
        featured: true,
        stock: 70,
      },
      {
        name: "Rainbow Bell Peppers",
        unit: "per kg",
        price: 120,
        originalPrice: 140,
        costPrice: 70,
        description: "Sweet colourful capsicums — red, yellow and green from our beds.",
        image: img("photo-1563565375-f3fdfdbefa83"),
        organic: true,
        seasonal: true,
        stock: 40,
      },
      {
        name: "Garden Carrots",
        unit: "per kg",
        price: 55,
        costPrice: 28,
        description: "Sweet orange carrots with a crisp bite, great raw or cooked.",
        image: img("photo-1598170845058-32b9d6a5da37"),
        organic: true,
        stock: 65,
      },
    ],
  },
  {
    category: "fruits",
    categoryName: "Fruits",
    products: [
      {
        name: "Alphonso Mangoes",
        unit: "per dozen",
        price: 480,
        originalPrice: 550,
        costPrice: 320,
        description: "Season’s favourite — fragrant, buttery Alphonso mangoes.",
        image: img("photo-1553279768-865429fa0078"),
        organic: true,
        seasonal: true,
        featured: true,
        bestSeller: true,
        stock: 30,
      },
      {
        name: "Ripe Bananas",
        unit: "per dozen",
        price: 50,
        costPrice: 28,
        description: "Naturally ripened bananas, soft and sweet.",
        image: img("photo-1571771894821-ce9b6c11b08e"),
        organic: true,
        stock: 90,
      },
      {
        name: "Papaya",
        unit: "per piece",
        price: 70,
        costPrice: 35,
        description: "Sun-ripened papaya with rich orange flesh.",
        image: img("photo-1526318472351-c75fcf070305"),
        organic: true,
        stock: 35,
      },
      {
        name: "Fresh Guava",
        unit: "per kg",
        price: 80,
        costPrice: 40,
        description: "Crisp pink guavas with a sweet-tangy finish.",
        image: img("photo-1536511132770-e5058c9e8cd3"),
        organic: true,
        seasonal: true,
        stock: 45,
      },
      {
        name: "Pomegranate",
        unit: "per kg",
        price: 160,
        costPrice: 95,
        description: "Ruby-red arils packed with juice and crunch.",
        image: img("photo-1615485925615-56e87b7b74e6"),
        organic: true,
        featured: true,
        stock: 28,
      },
    ],
  },
  {
    category: "leafy-greens",
    categoryName: "Leafy Greens",
    products: [
      {
        name: "Palak Spinach",
        unit: "per bunch",
        price: 30,
        costPrice: 12,
        description: "Dark green spinach bunches, ready for sabzi and smoothies.",
        image: img("photo-1576045057995-568f588f82fb"),
        organic: true,
        featured: true,
        bestSeller: true,
        stock: 100,
      },
      {
        name: "Methi Leaves",
        unit: "per bunch",
        price: 25,
        costPrice: 10,
        description: "Aromatic fenugreek greens for thepla and methi sabzi.",
        image: img("photo-1622206151226-18ca2c9ab4a1"),
        organic: true,
        stock: 70,
      },
      {
        name: "Coriander Bunch",
        unit: "per bunch",
        price: 15,
        costPrice: 6,
        description: "Fresh fragrant coriander for garnish and chutneys.",
        image: img("photo-1618375482209-7b3e8f0c0e5a"),
        organic: true,
        stock: 120,
      },
      {
        name: "Lettuce Heads",
        unit: "per piece",
        price: 45,
        costPrice: 20,
        description: "Crisp lettuce for everyday salads and wraps.",
        image: img("photo-1622206353120-eb883ad2f0c4"),
        organic: true,
        seasonal: true,
        stock: 50,
      },
      {
        name: "Amaranth Leaves",
        unit: "per bunch",
        price: 28,
        costPrice: 11,
        description: "Tender amaranth (thotakura) for traditional dals.",
        image: img("photo-1540420773420-3366772f4999"),
        organic: true,
        stock: 60,
      },
    ],
  },
  {
    category: "herbs",
    categoryName: "Fresh Herbs",
    products: [
      {
        name: "Fresh Mint",
        unit: "per bunch",
        price: 20,
        costPrice: 8,
        description: "Cool garden mint for chai, chutney and lemonade.",
        image: img("photo-1628556270448-4d4e4148e1b1"),
        organic: true,
        featured: true,
        stock: 80,
      },
      {
        name: "Sweet Basil",
        unit: "per bunch",
        price: 35,
        costPrice: 15,
        description: "Aromatic basil leaves for pasta, pesto and salads.",
        image: img("photo-1618375569900-4d8e6f6c0e6e"),
        organic: true,
        stock: 45,
      },
      {
        name: "Curry Leaves",
        unit: "per bunch",
        price: 15,
        costPrice: 5,
        description: "Fragrant curry leaves for tempering South Indian dishes.",
        image: img("photo-1599909533730-b0f0a9c0e0e0"),
        organic: true,
        bestSeller: true,
        stock: 90,
      },
      {
        name: "Rosemary Sprigs",
        unit: "per pack",
        price: 40,
        costPrice: 18,
        description: "Woody rosemary for roasted vegetables and breads.",
        image: img("photo-1515586007056-3c5e5b5c0e5a"),
        organic: true,
        stock: 35,
      },
      {
        name: "Lemon Grass",
        unit: "per bunch",
        price: 30,
        costPrice: 12,
        description: "Fresh lemongrass stalks for teas, soups and curries.",
        image: img("photo-1606923829575-4f0a0e0e5e5a"),
        organic: true,
        seasonal: true,
        stock: 40,
      },
    ],
  },
  {
    category: "farm-products",
    categoryName: "Farm Products",
    products: [
      {
        name: "Farmhouse Cow Milk",
        unit: "per litre",
        price: 70,
        costPrice: 45,
        description: "Fresh cow milk from our farm herd — boil and chill.",
        image: img("photo-1563636619-e9143da7973b"),
        organic: true,
        featured: true,
        bestSeller: true,
        stock: 50,
        storage: "Refrigerate immediately.",
      },
      {
        name: "Free-Range Brown Eggs",
        unit: "pack of 6",
        price: 90,
        costPrice: 55,
        description: "Farm eggs from free-range hens, rich golden yolks.",
        image: img("photo-1582722872445-44dc5f7e3c8f"),
        organic: true,
        featured: true,
        stock: 60,
      },
      {
        name: "Raw Wildflower Honey",
        unit: "per 500 g jar",
        price: 420,
        originalPrice: 480,
        costPrice: 260,
        description: "Unprocessed wildflower honey, slow-set and fragrant.",
        image: img("photo-1587049352846-4a222e784d38"),
        organic: true,
        bestSeller: true,
        stock: 25,
      },
      {
        name: "A2 Cultured Ghee",
        unit: "per 500 g jar",
        price: 780,
        costPrice: 520,
        description: "Slow-cooked A2 ghee with a nutty aroma.",
        image: img("photo-1628088062854-4d4c1f0ee7aa"),
        organic: true,
        stock: 20,
      },
      {
        name: "Farm Fresh Paneer",
        unit: "per 200 g",
        price: 90,
        costPrice: 55,
        description: "Soft homemade-style paneer from our dairy.",
        image: img("photo-1631452180519-c014fe946bc7"),
        organic: true,
        stock: 35,
        storage: "Keep refrigerated. Use within 3 days.",
      },
    ],
  },
  {
    category: "seasonal",
    categoryName: "Seasonal",
    products: [
      {
        name: "Sweet Corn",
        unit: "per cob",
        price: 25,
        costPrice: 12,
        description: "Seasonal sweet corn — boil, roast or grill.",
        image: img("photo-1551754655-cd27e38d2076"),
        organic: true,
        seasonal: true,
        featured: true,
        stock: 70,
      },
      {
        name: "Green Peas",
        unit: "per 500 g",
        price: 80,
        costPrice: 45,
        description: "Shelled green peas at peak sweetness.",
        image: img("photo-1587735243615-048995bfd63c"),
        organic: true,
        seasonal: true,
        stock: 40,
      },
      {
        name: "Bottle Gourd",
        unit: "per piece",
        price: 35,
        costPrice: 15,
        description: "Tender lauki for light dals and sabzi.",
        image: img("photo-1599599810694-b5ac37304c041"),
        organic: true,
        seasonal: true,
        stock: 45,
      },
      {
        name: "Lady Finger (Okra)",
        unit: "per kg",
        price: 50,
        costPrice: 25,
        description: "Tender bhindi pods, ideal for fry and curry.",
        image: img("photo-1425543107036-a46717e40bd2"),
        organic: true,
        seasonal: true,
        bestSeller: true,
        stock: 55,
      },
      {
        name: "Pumpkin Wedges",
        unit: "per kg",
        price: 45,
        costPrice: 20,
        description: "Sweet seasonal pumpkin for soups and sabzi.",
        image: img("photo-1570586437263-ab629fccc818"),
        organic: true,
        seasonal: true,
        stock: 38,
      },
    ],
  },
];

// Prefer highly reliable Unsplash IDs for hero produce (override any weak ones)
const imageOverrides = {
  "farm-fresh-tomatoes": "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&h=800&q=80",
  "baby-eggplant": "https://images.unsplash.com/photo-1659261200833-ec8761558af7?auto=format&fit=crop&w=800&h=800&q=80",
  "crisp-cucumbers": "https://images.unsplash.com/photo-1449300079323-98d43ea694a1?auto=format&fit=crop&w=800&h=800&q=80",
  "rainbow-bell-peppers": "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=800&h=800&q=80",
  "garden-carrots": "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=800&h=800&q=80",
  "alphonso-mangoes": "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=800&h=800&q=80",
  "ripe-bananas": "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=800&h=800&q=80",
  papaya: "https://images.unsplash.com/photo-1517282009841-4d4c1f0ee7aa?auto=format&fit=crop&w=800&h=800&q=80",
  "fresh-guava": "https://images.unsplash.com/photo-1536511132770-e5058c9e8cd3?auto=format&fit=crop&w=800&h=800&q=80",
  pomegranate: "https://images.unsplash.com/photo-1601493700631-f195a798ab1c?auto=format&fit=crop&w=800&h=800&q=80",
  "palak-spinach": "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=800&h=800&q=80",
  "methi-leaves": "https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?auto=format&fit=crop&w=800&h=800&q=80",
  "coriander-bunch": "https://images.unsplash.com/photo-1615485925615-56e87b7b74e6?auto=format&fit=crop&w=800&h=800&q=80",
  "lettuce-heads": "https://images.unsplash.com/photo-1622206353120-eb883ad2f0c4?auto=format&fit=crop&w=800&h=800&q=80",
  "amaranth-leaves": "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&h=800&q=80",
  "fresh-mint": "https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?auto=format&fit=crop&w=800&h=800&q=80",
  "sweet-basil": "https://images.unsplash.com/photo-1618375482209-7b3e8f0c0e5a?auto=format&fit=crop&w=800&h=800&q=80",
  "curry-leaves": "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&h=800&q=80",
  "rosemary-sprigs": "https://images.unsplash.com/photo-1515586007056-3c5e5b5c0e5a?auto=format&fit=crop&w=800&h=800&q=80",
  "lemon-grass": "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?auto=format&fit=crop&w=800&h=800&q=80",
  "farmhouse-cow-milk": "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=800&h=800&q=80",
  "free-range-brown-eggs": "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=800&h=800&q=80",
  "raw-wildflower-honey": "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&h=800&q=80",
  "a2-cultured-ghee": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&h=800&q=80",
  "farm-fresh-paneer": "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&h=800&q=80",
  "sweet-corn": "https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&h=800&q=80",
  "green-peas": "https://images.unsplash.com/photo-1587735243615-048995bfd63c?auto=format&fit=crop&w=800&h=800&q=80",
  "bottle-gourd": "https://images.unsplash.com/photo-1599599810694-b5ac37304c041?auto=format&fit=crop&w=800&h=800&q=80",
  "lady-finger-okra": "https://images.unsplash.com/photo-1425543107036-a46717e40bd2?auto=format&fit=crop&w=800&h=800&q=80",
  "pumpkin-wedges": "https://images.unsplash.com/photo-1570586437263-ab629fccc818?auto=format&fit=crop&w=800&h=800&q=80",
};

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 30000 });
await client.connect();
const db = client.db("harvest-hearth");
const now = new Date();

await db.collection("products").deleteMany({});

const docs = [];
for (const group of catalog) {
  for (const p of group.products) {
    const slug = slugify(p.name);
    docs.push({
      name: p.name,
      slug,
      category: group.category,
      categoryName: group.categoryName,
      unit: p.unit,
      price: p.price,
      originalPrice: p.originalPrice,
      costPrice: p.costPrice,
      image: imageOverrides[slug] || p.image,
      description: p.description,
      stock: p.stock ?? 50,
      organic: p.organic ?? true,
      seasonal: p.seasonal ?? false,
      featured: p.featured ?? false,
      bestSeller: p.bestSeller ?? false,
      harvestDate: now.toISOString().slice(0, 10),
      storage: p.storage,
      nutrition: p.nutrition,
      active: true,
      createdAt: now,
      updatedAt: now,
    });
  }
}

const result = await db.collection("products").insertMany(docs);
console.log(`Inserted ${result.insertedCount} products across ${catalog.length} categories`);

for (const group of catalog) {
  const n = await db.collection("products").countDocuments({ category: group.category });
  console.log(`  ${group.categoryName}: ${n}`);
}

await client.close();
console.log("done");

import { config } from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

config({ path: ".env.local" });
config();

import { connectDB } from "../lib/db";
import { User } from "../models/User";
import { Category } from "../models/Category";
import { Product } from "../models/Product";
import { ProductOption } from "../models/ProductOption";
import { DeliveryArea } from "../models/DeliveryArea";
import { Slider } from "../models/Slider";
import { Role } from "../enums";
import { slugify } from "../utils/slugify";

const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=70`;

const categories = [
  { name: "Pizza", image: photo("photo-1513104890138-7c749659a591") },
  { name: "Burgers", image: photo("photo-1568901346375-23c9450c58cd") },
  { name: "Biryani", image: photo("photo-1563379091339-03b21ab4a4f8") },
  { name: "Desserts", image: photo("photo-1551024601-bec78aea704b") },
  { name: "Drinks", image: photo("photo-1544145945-f90425340c7e") }
];

const options = [
  { name: "Extra cheese", price: 30 },
  { name: "Extra spicy", price: 10 },
  { name: "Add raita", price: 25 },
  { name: "Add fries", price: 60 },
  { name: "Whipped cream", price: 20 }
];

const products = [
  {
    name: "Margherita Pizza",
    category: "Pizza",
    description: "Hand-stretched crust, tomato sauce and fresh mozzarella.",
    image: photo("photo-1574071318508-1cdbab80d002"),
    basePrice: 199,
    sizes: [
      { label: "Small", price: 199 },
      { label: "Medium", price: 329 },
      { label: "Large", price: 449 }
    ],
    options: ["Extra cheese", "Extra spicy"],
    isVeg: true
  },
  {
    name: "Pepperoni Pizza",
    category: "Pizza",
    description: "Loaded with spicy pepperoni and melted cheese.",
    image: photo("photo-1628840042765-356cda07504e"),
    basePrice: 279,
    sizes: [
      { label: "Small", price: 279 },
      { label: "Medium", price: 429 },
      { label: "Large", price: 569 }
    ],
    options: ["Extra cheese", "Extra spicy"],
    isVeg: false
  },
  {
    name: "Classic Veg Burger",
    category: "Burgers",
    description: "Crispy veg patty, lettuce, tomato and house sauce in a toasted bun.",
    image: photo("photo-1550547660-d9450f859349"),
    basePrice: 129,
    sizes: [],
    options: ["Extra cheese", "Add fries"],
    isVeg: true
  },
  {
    name: "Smoky Chicken Burger",
    category: "Burgers",
    description: "Grilled chicken, smoky mayo and pickled onions.",
    image: photo("photo-1571091718767-18b5b1457add"),
    basePrice: 179,
    sizes: [],
    options: ["Extra cheese", "Add fries", "Extra spicy"],
    isVeg: false
  },
  {
    name: "Hyderabadi Chicken Biryani",
    category: "Biryani",
    description: "Slow-cooked basmati rice layered with marinated chicken.",
    image: photo("photo-1589302168068-964664d93dc0"),
    basePrice: 249,
    sizes: [
      { label: "Half", price: 249 },
      { label: "Full", price: 429 }
    ],
    options: ["Add raita", "Extra spicy"],
    isVeg: false
  },
  {
    name: "Paneer Dum Biryani",
    category: "Biryani",
    description: "Fragrant rice with tender paneer and whole spices.",
    image: photo("photo-1631515243349-e0cb75fb8d3a"),
    basePrice: 219,
    sizes: [
      { label: "Half", price: 219 },
      { label: "Full", price: 389 }
    ],
    options: ["Add raita", "Extra spicy"],
    isVeg: true
  },
  {
    name: "Chocolate Lava Cake",
    category: "Desserts",
    description: "Warm cake with a molten chocolate centre.",
    image: photo("photo-1624353365286-3f8d62daad51"),
    basePrice: 99,
    sizes: [],
    options: ["Whipped cream"],
    isVeg: true
  },
  {
    name: "Cold Coffee",
    category: "Drinks",
    description: "Chilled, creamy and just sweet enough.",
    image: photo("photo-1461023058943-07fcbe16d735"),
    basePrice: 89,
    sizes: [
      { label: "Regular", price: 89 },
      { label: "Large", price: 129 }
    ],
    options: ["Whipped cream"],
    isVeg: true
  }
];

const sliders = [
  {
    title: "Pizza night, delivered hot",
    subtitle: "Fresh from the oven to your door in under 30 minutes.",
    imageUrl: photo("photo-1565299624946-b28f40a0ae38"),
    link: "/menu",
    order: 1
  },
  {
    title: "Biryani that hits different",
    subtitle: "Slow-cooked dum biryani made the traditional way.",
    imageUrl: photo("photo-1633945274405-b6c8069047b0"),
    link: "/menu",
    order: 2
  }
];

const areas = [
  { name: "Navrangpura", pincode: "380009", deliveryFee: 30, minOrder: 150 },
  { name: "Satellite", pincode: "380015", deliveryFee: 40, minOrder: 200 },
  { name: "Maninagar", pincode: "380008", deliveryFee: 50, minOrder: 250 }
];

async function run() {
  await connectDB();

  const email = (process.env.ADMIN_EMAIL ?? "admin@biteroute.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "Admin@123";
  const admin = await User.findOne({ email });
  if (!admin) {
    await User.create({ name: "BiteRoute Admin", email, password: await bcrypt.hash(password, 10), role: Role.ADMIN });
    console.log(`Admin created: ${email}`);
  } else {
    console.log(`Admin already exists: ${email}`);
  }

  const categoryIds = new Map<string, mongoose.Types.ObjectId>();
  for (const item of categories) {
    const doc = await Category.findOneAndUpdate(
      { slug: slugify(item.name) },
      { name: item.name, slug: slugify(item.name), image: item.image, isActive: true },
      { upsert: true, new: true }
    );
    categoryIds.set(item.name, doc._id);
  }

  const optionIds = new Map<string, mongoose.Types.ObjectId>();
  for (const item of options) {
    const doc = await ProductOption.findOneAndUpdate({ name: item.name }, { ...item, isActive: true }, { upsert: true, new: true });
    optionIds.set(item.name, doc._id);
  }

  for (const item of products) {
    await Product.findOneAndUpdate(
      { name: item.name },
      {
        name: item.name,
        description: item.description,
        category: categoryIds.get(item.category),
        basePrice: item.basePrice,
        image: item.image,
        gallery: [],
        sizes: item.sizes,
        options: item.options.map((name) => optionIds.get(name)),
        isVeg: item.isVeg,
        isAvailable: true
      },
      { upsert: true, new: true }
    );
  }

  for (const item of areas) {
    await DeliveryArea.findOneAndUpdate({ pincode: item.pincode }, { ...item, isActive: true }, { upsert: true, new: true });
  }

  if ((await Slider.countDocuments()) === 0) {
    await Slider.insertMany(sliders.map((s) => ({ ...s, isActive: true })));
  }

  console.log(
    `Seeded ${categories.length} categories, ${options.length} options, ${products.length} products, ${areas.length} delivery areas`
  );
  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});

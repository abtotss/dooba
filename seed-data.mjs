import { drizzle } from "drizzle-orm/mysql2";
import { categories, menuItems, businessInfo } from "./drizzle/schema.js";

const db = drizzle(process.env.DATABASE_URL);

async function seed() {
  console.log("Seeding database...");

  // Insert categories
  const categoryData = [
    { name: "Fresh Juices", slug: "fresh-juices", description: "100% natural fruit and vegetable juices", displayOrder: 1 },
    { name: "Smoothies", slug: "smoothies", description: "Creamy blends packed with nutrients", displayOrder: 2 },
    { name: "Pastries", slug: "pastries", description: "Freshly baked with natural ingredients", displayOrder: 3 },
  ];

  await db.insert(categories).values(categoryData);
  console.log("Categories seeded");

  // Insert menu items
  const menuItemsData = [
    // Fresh Juices
    {
      categoryId: 1,
      name: "Orange Sunrise",
      slug: "orange-sunrise",
      description: "Fresh oranges bursting with vitamin C",
      ingredients: "Fresh oranges",
      allergens: "None",
      price: 500,
      imageUrl: "/images/orange-juice.jpg",
      available: true,
      featured: true,
      isVegan: true,
      isDairyFree: true,
      isLowSugar: false,
      isImmunityBoost: true,
      displayOrder: 1,
    },
    {
      categoryId: 1,
      name: "Green Detox",
      slug: "green-detox",
      description: "Spinach, cucumber, apple, and lemon for a refreshing cleanse",
      ingredients: "Spinach, cucumber, green apple, lemon",
      allergens: "None",
      price: 600,
      imageUrl: "/images/green-juice.jpg",
      available: true,
      featured: false,
      isVegan: true,
      isDairyFree: true,
      isLowSugar: true,
      isImmunityBoost: true,
      displayOrder: 2,
    },
    {
      categoryId: 1,
      name: "Carrot Ginger Boost",
      slug: "carrot-ginger-boost",
      description: "Sweet carrots with a hint of ginger for immunity",
      ingredients: "Carrots, fresh ginger, orange",
      allergens: "None",
      price: 550,
      imageUrl: "/images/carrot-juice.jpg",
      available: true,
      featured: false,
      isVegan: true,
      isDairyFree: true,
      isLowSugar: false,
      isImmunityBoost: true,
      displayOrder: 3,
    },
    // Smoothies
    {
      categoryId: 2,
      name: "Berry Bliss",
      slug: "berry-bliss",
      description: "Mixed berries with banana and coconut milk",
      ingredients: "Strawberries, blueberries, banana, coconut milk",
      allergens: "Tree nuts (coconut)",
      price: 700,
      imageUrl: "/images/berry-smoothie.jpg",
      available: true,
      featured: true,
      isVegan: true,
      isDairyFree: true,
      isLowSugar: false,
      isImmunityBoost: false,
      displayOrder: 1,
    },
    {
      categoryId: 2,
      name: "Mango Tango",
      slug: "mango-tango",
      description: "Tropical mango with pineapple and coconut water",
      ingredients: "Mango, pineapple, coconut water",
      allergens: "None",
      price: 650,
      imageUrl: "/images/mango-smoothie.jpg",
      available: true,
      featured: false,
      isVegan: true,
      isDairyFree: true,
      isLowSugar: false,
      isImmunityBoost: false,
      displayOrder: 2,
    },
    {
      categoryId: 2,
      name: "Peanut Power",
      slug: "peanut-power",
      description: "Banana, peanut butter, and almond milk for energy",
      ingredients: "Banana, natural peanut butter, almond milk, dates",
      allergens: "Peanuts, tree nuts (almond)",
      price: 750,
      imageUrl: "/images/peanut-smoothie.jpg",
      available: true,
      featured: false,
      isVegan: true,
      isDairyFree: true,
      isLowSugar: true,
      isImmunityBoost: false,
      displayOrder: 3,
    },
    // Pastries
    {
      categoryId: 3,
      name: "Banana Oat Muffin",
      slug: "banana-oat-muffin",
      description: "Moist muffin made with ripe bananas and whole oats",
      ingredients: "Banana, oats, whole wheat flour, coconut oil, maple syrup",
      allergens: "Gluten",
      price: 400,
      imageUrl: "/images/banana-muffin.jpg",
      available: true,
      featured: false,
      isVegan: true,
      isDairyFree: true,
      isLowSugar: true,
      isImmunityBoost: false,
      displayOrder: 1,
    },
    {
      categoryId: 3,
      name: "Date & Walnut Bar",
      slug: "date-walnut-bar",
      description: "Naturally sweet energy bar with dates and walnuts",
      ingredients: "Dates, walnuts, almonds, coconut flakes",
      allergens: "Tree nuts (walnut, almond)",
      price: 350,
      imageUrl: "/images/date-bar.jpg",
      available: true,
      featured: true,
      isVegan: true,
      isDairyFree: true,
      isLowSugar: true,
      isImmunityBoost: false,
      displayOrder: 2,
    },
    {
      categoryId: 3,
      name: "Blueberry Scone",
      slug: "blueberry-scone",
      description: "Flaky scone bursting with fresh blueberries",
      ingredients: "Whole wheat flour, blueberries, coconut oil, coconut sugar",
      allergens: "Gluten",
      price: 450,
      imageUrl: "/images/blueberry-scone.jpg",
      available: true,
      featured: false,
      isVegan: true,
      isDairyFree: true,
      isLowSugar: false,
      isImmunityBoost: false,
      displayOrder: 3,
    },
  ];

  await db.insert(menuItems).values(menuItemsData);
  console.log("Menu items seeded");

  // Insert business info
  const businessData = {
    name: "Dooba Tasty Blends",
    phone: "+234 803 123 4567",
    whatsappNumber: "+2348031234567",
    email: "hello@doobatastyblends.com",
    address: "123 Market Street, GRA",
    city: "Bauchi",
    state: "Bauchi State",
    country: "Nigeria",
    postalCode: "740001",
    latitude: "10.3158",
    longitude: "9.8442",
    hours: JSON.stringify({
      monday: "8:00 AM - 6:00 PM",
      tuesday: "8:00 AM - 6:00 PM",
      wednesday: "8:00 AM - 6:00 PM",
      thursday: "8:00 AM - 6:00 PM",
      friday: "8:00 AM - 6:00 PM",
      saturday: "9:00 AM - 4:00 PM",
      sunday: "Closed",
    }),
    description: "Fresh, natural juices, smoothies and pastries made from real fruits & vegetables — no added sugar, no preservatives.",
  };

  await db.insert(businessInfo).values(businessData);
  console.log("Business info seeded");

  console.log("✅ Database seeded successfully!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Error seeding database:", error);
  process.exit(1);
});

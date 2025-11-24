import { eq, and, or, like, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, categories, menuItems, newsletterSubscribers, businessInfo, MenuItem, Category, NewsletterSubscriber, BusinessInfo, InsertMenuItem, InsertNewsletterSubscriber } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Categories
export async function getAllCategories(): Promise<Category[]> {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select().from(categories).orderBy(categories.displayOrder);
  return result;
}

// Menu Items
export async function getAllMenuItems(): Promise<MenuItem[]> {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select().from(menuItems).orderBy(menuItems.displayOrder);
  return result;
}

export async function getMenuItemsByCategory(categoryId: number): Promise<MenuItem[]> {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select().from(menuItems)
    .where(eq(menuItems.categoryId, categoryId))
    .orderBy(menuItems.displayOrder);
  return result;
}

export async function getFeaturedMenuItems(): Promise<MenuItem[]> {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select().from(menuItems)
    .where(and(eq(menuItems.featured, true), eq(menuItems.available, true)))
    .orderBy(menuItems.displayOrder);
  return result;
}

export async function searchMenuItems(query: string): Promise<MenuItem[]> {
  const db = await getDb();
  if (!db) return [];
  
  const searchPattern = `%${query}%`;
  const result = await db.select().from(menuItems)
    .where(
      or(
        like(menuItems.name, searchPattern),
        like(menuItems.description, searchPattern),
        like(menuItems.ingredients, searchPattern)
      )
    )
    .orderBy(menuItems.displayOrder);
  return result;
}

export async function getMenuItemById(id: number): Promise<MenuItem | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(menuItems).where(eq(menuItems.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createMenuItem(item: InsertMenuItem): Promise<MenuItem> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(menuItems).values(item);
  const result = await db.select().from(menuItems).orderBy(desc(menuItems.id)).limit(1);
  return result[0]!;
}

export async function updateMenuItem(id: number, updates: Partial<InsertMenuItem>): Promise<MenuItem | undefined> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(menuItems).set(updates).where(eq(menuItems.id, id));
  return getMenuItemById(id);
}

export async function deleteMenuItem(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(menuItems).where(eq(menuItems.id, id));
}

// Newsletter
export async function subscribeToNewsletter(subscriber: InsertNewsletterSubscriber): Promise<NewsletterSubscriber> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Check if already subscribed
  const existing = await db.select().from(newsletterSubscribers)
    .where(eq(newsletterSubscribers.email, subscriber.email))
    .limit(1);
  
  if (existing.length > 0) {
    // Reactivate if inactive
    if (!existing[0]!.isActive) {
      await db.update(newsletterSubscribers)
        .set({ isActive: true })
        .where(eq(newsletterSubscribers.email, subscriber.email));
    }
    return existing[0]!;
  }
  
  await db.insert(newsletterSubscribers).values(subscriber);
  const result = await db.select().from(newsletterSubscribers)
    .where(eq(newsletterSubscribers.email, subscriber.email))
    .limit(1);
  return result[0]!;
}

export async function getAllNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select().from(newsletterSubscribers)
    .where(eq(newsletterSubscribers.isActive, true))
    .orderBy(desc(newsletterSubscribers.subscribedAt));
  return result;
}

// Business Info
export async function getBusinessInfo(): Promise<BusinessInfo | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(businessInfo).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateBusinessInfo(updates: Partial<BusinessInfo>): Promise<BusinessInfo | undefined> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getBusinessInfo();
  if (!existing) {
    throw new Error("Business info not found");
  }
  
  await db.update(businessInfo).set(updates).where(eq(businessInfo.id, existing.id));
  return getBusinessInfo();
}

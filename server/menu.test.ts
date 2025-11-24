import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import * as db from "./db";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createPublicContext(): TrpcContext {
  return {
    user: undefined,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Menu API", () => {
  it("should list all menu items for public users", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.menu.list();

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it("should filter menu items by category", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.menu.list({ categoryId: 1 });

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    result.forEach((item) => {
      expect(item.categoryId).toBe(1);
    });
  });

  it("should filter menu items by dietary preferences", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.menu.list({
      filters: { isVegan: true },
    });

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    result.forEach((item) => {
      expect(item.isVegan).toBe(true);
    });
  });

  it("should search menu items by name", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.menu.list({ search: "orange" });

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      const hasOrange = result.some((item) =>
        item.name.toLowerCase().includes("orange") ||
        item.description?.toLowerCase().includes("orange") ||
        item.ingredients?.toLowerCase().includes("orange")
      );
      expect(hasOrange).toBe(true);
    }
  });

  it("should get featured menu items", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.menu.list({ featured: true });

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    result.forEach((item) => {
      expect(item.featured).toBe(true);
      expect(item.available).toBe(true);
    });
  });

  it("should list all categories", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.categories.list();

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("name");
    expect(result[0]).toHaveProperty("slug");
  });
});

describe("Newsletter API", () => {
  it("should allow public users to subscribe to newsletter", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const testEmail = `test-${Date.now()}@example.com`;
    const result = await caller.newsletter.subscribe({
      email: testEmail,
      name: "Test User",
    });

    expect(result).toBeDefined();
    expect(result.email).toBe(testEmail);
    expect(result.isActive).toBe(true);
  });

  it("should handle duplicate newsletter subscriptions", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const testEmail = `duplicate-${Date.now()}@example.com`;
    
    // First subscription
    await caller.newsletter.subscribe({
      email: testEmail,
      name: "Test User",
    });

    // Second subscription with same email should not throw error
    const result = await caller.newsletter.subscribe({
      email: testEmail,
      name: "Test User Again",
    });

    expect(result).toBeDefined();
    expect(result.email).toBe(testEmail);
  });
});

describe("Business Info API", () => {
  it("should return business information for public users", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.business.info();

    expect(result).toBeDefined();
    expect(result?.name).toBe("Dooba Tasty Blends");
    expect(result?.phone).toBeDefined();
    expect(result?.whatsappNumber).toBeDefined();
    expect(result?.address).toBeDefined();
  });
});

describe("Admin Menu Management", () => {
  it("should allow admin to create menu item", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const newItem = {
      categoryId: 1,
      name: `Test Item ${Date.now()}`,
      slug: `test-item-${Date.now()}`,
      description: "Test description",
      ingredients: "Test ingredients",
      allergens: "None",
      price: 500,
      imageUrl: "/images/test.jpg",
      available: true,
      featured: false,
      isVegan: true,
      isDairyFree: true,
      isLowSugar: false,
      isImmunityBoost: false,
      displayOrder: 99,
    };

    const result = await caller.menu.create(newItem);

    expect(result).toBeDefined();
    expect(result.name).toBe(newItem.name);
    expect(result.price).toBe(newItem.price);
    expect(result.isVegan).toBe(true);
  });

  it("should allow admin to update menu item", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    // Get first menu item
    const items = await caller.menu.list();
    const itemToUpdate = items[0];
    
    if (!itemToUpdate) {
      throw new Error("No menu items found for update test");
    }

    const updatedName = `Updated ${Date.now()}`;
    const result = await caller.menu.update({
      id: itemToUpdate.id,
      data: {
        name: updatedName,
        available: false,
      },
    });

    expect(result).toBeDefined();
    expect(result?.name).toBe(updatedName);
    expect(result?.available).toBe(false);
  });

  it("should prevent non-admin users from creating menu items", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const newItem = {
      categoryId: 1,
      name: "Unauthorized Item",
      slug: "unauthorized-item",
      description: "Should fail",
      price: 500,
    };

    await expect(caller.menu.create(newItem as any)).rejects.toThrow();
  });
});

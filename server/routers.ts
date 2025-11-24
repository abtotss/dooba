import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import * as db from "./db";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Categories
  categories: router({
    list: publicProcedure.query(async () => {
      return await db.getAllCategories();
    }),
  }),

  // Menu Items
  menu: router({
    list: publicProcedure
      .input(z.object({
        categoryId: z.number().optional(),
        featured: z.boolean().optional(),
        search: z.string().optional(),
        filters: z.object({
          isVegan: z.boolean().optional(),
          isDairyFree: z.boolean().optional(),
          isLowSugar: z.boolean().optional(),
          isImmunityBoost: z.boolean().optional(),
        }).optional(),
      }).optional())
      .query(async ({ input }) => {
        let items = await db.getAllMenuItems();
        
        // Apply filters
        if (input?.categoryId) {
          items = items.filter(item => item.categoryId === input.categoryId);
        }
        
        if (input?.featured) {
          items = items.filter(item => item.featured && item.available);
        }
        
        if (input?.search) {
          const searchLower = input.search.toLowerCase();
          items = items.filter(item => 
            item.name.toLowerCase().includes(searchLower) ||
            item.description?.toLowerCase().includes(searchLower) ||
            item.ingredients?.toLowerCase().includes(searchLower)
          );
        }
        
        if (input?.filters) {
          const { isVegan, isDairyFree, isLowSugar, isImmunityBoost } = input.filters;
          items = items.filter(item => {
            if (isVegan && !item.isVegan) return false;
            if (isDairyFree && !item.isDairyFree) return false;
            if (isLowSugar && !item.isLowSugar) return false;
            if (isImmunityBoost && !item.isImmunityBoost) return false;
            return true;
          });
        }
        
        return items;
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const item = await db.getMenuItemById(input.id);
        if (!item) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Menu item not found' });
        }
        return item;
      }),
    
    create: adminProcedure
      .input(z.object({
        categoryId: z.number(),
        name: z.string().min(1),
        slug: z.string().min(1),
        description: z.string().optional(),
        ingredients: z.string().optional(),
        allergens: z.string().optional(),
        price: z.number().min(0),
        imageUrl: z.string().optional(),
        available: z.boolean().default(true),
        featured: z.boolean().default(false),
        isVegan: z.boolean().default(false),
        isDairyFree: z.boolean().default(false),
        isLowSugar: z.boolean().default(false),
        isImmunityBoost: z.boolean().default(false),
        displayOrder: z.number().default(0),
      }))
      .mutation(async ({ input }) => {
        return await db.createMenuItem(input);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        data: z.object({
          categoryId: z.number().optional(),
          name: z.string().min(1).optional(),
          slug: z.string().min(1).optional(),
          description: z.string().optional(),
          ingredients: z.string().optional(),
          allergens: z.string().optional(),
          price: z.number().min(0).optional(),
          imageUrl: z.string().optional(),
          available: z.boolean().optional(),
          featured: z.boolean().optional(),
          isVegan: z.boolean().optional(),
          isDairyFree: z.boolean().optional(),
          isLowSugar: z.boolean().optional(),
          isImmunityBoost: z.boolean().optional(),
          displayOrder: z.number().optional(),
        }),
      }))
      .mutation(async ({ input }) => {
        return await db.updateMenuItem(input.id, input.data);
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteMenuItem(input.id);
        return { success: true };
      }),
  }),

  // Newsletter
  newsletter: router({
    subscribe: publicProcedure
      .input(z.object({
        email: z.string().email(),
        name: z.string().optional(),
        phone: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.subscribeToNewsletter(input);
      }),
    
    list: adminProcedure.query(async () => {
      return await db.getAllNewsletterSubscribers();
    }),
  }),

  // Business Info
  business: router({
    info: publicProcedure.query(async () => {
      return await db.getBusinessInfo();
    }),
    
    update: adminProcedure
      .input(z.object({
        name: z.string().optional(),
        phone: z.string().optional(),
        whatsappNumber: z.string().optional(),
        email: z.string().email().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        country: z.string().optional(),
        postalCode: z.string().optional(),
        latitude: z.string().optional(),
        longitude: z.string().optional(),
        hours: z.string().optional(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.updateBusinessInfo(input);
      }),
  }),
});

export type AppRouter = typeof appRouter;

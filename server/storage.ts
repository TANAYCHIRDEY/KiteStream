import {
  users,
  strategies,
  orders,
  positions,
  analytics,
  logs,
  userSettings,
  type User,
  type UpsertUser,
  type Strategy,
  type InsertStrategy,
  type Order,
  type InsertOrder,
  type Position,
  type InsertPosition,
  type Analytics,
  type InsertAnalytics,
  type Log,
  type InsertLog,
  type UserSettings,
  type InsertUserSettings,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Strategy operations
  getStrategies(userId: string): Promise<Strategy[]>;
  createStrategy(strategy: InsertStrategy): Promise<Strategy>;
  updateStrategy(id: string, updates: Partial<InsertStrategy>): Promise<Strategy>;
  deleteStrategy(id: string): Promise<void>;
  
  // Order operations
  getOrders(userId: string, filters?: { status?: string; symbol?: string; startDate?: Date; endDate?: Date }): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, updates: Partial<InsertOrder>): Promise<Order>;
  getOrderStats(userId: string): Promise<{ total: number; executed: number; pending: number; cancelled: number }>;
  
  // Position operations
  getPositions(userId: string, activeOnly?: boolean): Promise<Position[]>;
  createPosition(position: InsertPosition): Promise<Position>;
  updatePosition(id: string, updates: Partial<InsertPosition>): Promise<Position>;
  closePosition(id: string): Promise<Position>;
  
  // Analytics operations
  getAnalytics(userId: string, startDate?: Date, endDate?: Date): Promise<Analytics[]>;
  createAnalytics(analytics: InsertAnalytics): Promise<Analytics>;
  
  // Log operations
  getLogs(userId?: string, level?: string, limit?: number): Promise<Log[]>;
  createLog(log: InsertLog): Promise<Log>;
  clearLogs(userId?: string): Promise<void>;
  
  // Settings operations
  getUserSettings(userId: string): Promise<UserSettings | undefined>;
  upsertUserSettings(settings: InsertUserSettings): Promise<UserSettings>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Strategy operations
  async getStrategies(userId: string): Promise<Strategy[]> {
    return await db.select().from(strategies).where(eq(strategies.userId, userId)).orderBy(desc(strategies.createdAt));
  }

  async createStrategy(strategy: InsertStrategy): Promise<Strategy> {
    const [newStrategy] = await db.insert(strategies).values(strategy).returning();
    return newStrategy;
  }

  async updateStrategy(id: string, updates: Partial<InsertStrategy>): Promise<Strategy> {
    const [updatedStrategy] = await db
      .update(strategies)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(strategies.id, id))
      .returning();
    return updatedStrategy;
  }

  async deleteStrategy(id: string): Promise<void> {
    await db.delete(strategies).where(eq(strategies.id, id));
  }

  // Order operations
  async getOrders(userId: string, filters?: { status?: string; symbol?: string; startDate?: Date; endDate?: Date }): Promise<Order[]> {
    const conditions = [eq(orders.userId, userId)];
    
    if (filters?.status) {
      conditions.push(eq(orders.status, filters.status));
    }
    
    if (filters?.symbol) {
      conditions.push(eq(orders.symbol, filters.symbol));
    }
    
    if (filters?.startDate) {
      conditions.push(gte(orders.createdAt, filters.startDate));
    }
    
    if (filters?.endDate) {
      conditions.push(lte(orders.createdAt, filters.endDate));
    }
    
    return await db.select().from(orders).where(and(...conditions)).orderBy(desc(orders.createdAt));
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }

  async updateOrder(id: string, updates: Partial<InsertOrder>): Promise<Order> {
    const [updatedOrder] = await db
      .update(orders)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return updatedOrder;
  }

  async getOrderStats(userId: string): Promise<{ total: number; executed: number; pending: number; cancelled: number }> {
    const allOrders = await db.select().from(orders).where(eq(orders.userId, userId));
    
    return {
      total: allOrders.length,
      executed: allOrders.filter(o => o.status === 'EXECUTED').length,
      pending: allOrders.filter(o => o.status === 'PENDING').length,
      cancelled: allOrders.filter(o => o.status === 'CANCELLED').length,
    };
  }

  // Position operations
  async getPositions(userId: string, activeOnly: boolean = false): Promise<Position[]> {
    const conditions = [eq(positions.userId, userId)];
    
    if (activeOnly) {
      conditions.push(eq(positions.isActive, true));
    }
    
    return await db.select().from(positions).where(and(...conditions)).orderBy(desc(positions.openedAt));
  }

  async createPosition(position: InsertPosition): Promise<Position> {
    const [newPosition] = await db.insert(positions).values(position).returning();
    return newPosition;
  }

  async updatePosition(id: string, updates: Partial<InsertPosition>): Promise<Position> {
    const [updatedPosition] = await db
      .update(positions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(positions.id, id))
      .returning();
    return updatedPosition;
  }

  async closePosition(id: string): Promise<Position> {
    const [closedPosition] = await db
      .update(positions)
      .set({ isActive: false, closedAt: new Date(), updatedAt: new Date() })
      .where(eq(positions.id, id))
      .returning();
    return closedPosition;
  }

  // Analytics operations
  async getAnalytics(userId: string, startDate?: Date, endDate?: Date): Promise<Analytics[]> {
    const conditions = [eq(analytics.userId, userId)];
    
    if (startDate) {
      conditions.push(gte(analytics.date, startDate));
    }
    
    if (endDate) {
      conditions.push(lte(analytics.date, endDate));
    }
    
    return await db.select().from(analytics).where(and(...conditions)).orderBy(desc(analytics.date));
  }

  async createAnalytics(analyticsData: InsertAnalytics): Promise<Analytics> {
    const [newAnalytics] = await db.insert(analytics).values(analyticsData).returning();
    return newAnalytics;
  }

  // Log operations
  async getLogs(userId?: string, level?: string, limit: number = 100): Promise<Log[]> {
    let query = db.select().from(logs);
    
    const conditions = [];
    if (userId) conditions.push(eq(logs.userId, userId));
    if (level) conditions.push(eq(logs.level, level));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(logs.timestamp)).limit(limit);
  }

  async createLog(log: InsertLog): Promise<Log> {
    const [newLog] = await db.insert(logs).values(log).returning();
    return newLog;
  }

  async clearLogs(userId?: string): Promise<void> {
    if (userId) {
      await db.delete(logs).where(eq(logs.userId, userId));
    } else {
      await db.delete(logs);
    }
  }

  // Settings operations
  async getUserSettings(userId: string): Promise<UserSettings | undefined> {
    const [settings] = await db.select().from(userSettings).where(eq(userSettings.userId, userId));
    return settings;
  }

  async upsertUserSettings(settings: InsertUserSettings): Promise<UserSettings> {
    const [upsertedSettings] = await db
      .insert(userSettings)
      .values(settings)
      .onConflictDoUpdate({
        target: userSettings.userId,
        set: {
          ...settings,
          updatedAt: new Date(),
        },
      })
      .returning();
    return upsertedSettings;
  }
}

export const storage = new DatabaseStorage();

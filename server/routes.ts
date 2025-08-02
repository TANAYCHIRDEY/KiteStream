import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertStrategySchema, insertOrderSchema, insertPositionSchema, insertLogSchema, insertUserSettingsSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Strategy routes
  app.get('/api/strategies', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const strategies = await storage.getStrategies(userId);
      res.json(strategies);
    } catch (error) {
      console.error("Error fetching strategies:", error);
      res.status(500).json({ message: "Failed to fetch strategies" });
    }
  });

  app.post('/api/strategies', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertStrategySchema.parse({ ...req.body, userId });
      const strategy = await storage.createStrategy(validatedData);
      res.json(strategy);
    } catch (error) {
      console.error("Error creating strategy:", error);
      res.status(400).json({ message: "Failed to create strategy" });
    }
  });

  app.put('/api/strategies/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const strategy = await storage.updateStrategy(id, updates);
      res.json(strategy);
    } catch (error) {
      console.error("Error updating strategy:", error);
      res.status(400).json({ message: "Failed to update strategy" });
    }
  });

  app.delete('/api/strategies/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteStrategy(id);
      res.json({ message: "Strategy deleted successfully" });
    } catch (error) {
      console.error("Error deleting strategy:", error);
      res.status(500).json({ message: "Failed to delete strategy" });
    }
  });

  // Order routes
  app.get('/api/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { status, symbol, startDate, endDate } = req.query;
      
      const filters: any = {};
      if (status) filters.status = status;
      if (symbol) filters.symbol = symbol;
      if (startDate) filters.startDate = new Date(startDate);
      if (endDate) filters.endDate = new Date(endDate);
      
      const orders = await storage.getOrders(userId, filters);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.post('/api/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertOrderSchema.parse({ ...req.body, userId });
      const order = await storage.createOrder(validatedData);
      
      // Log the order creation
      await storage.createLog({
        userId,
        level: validatedData.side,
        message: `Placed ${validatedData.side} order for ${validatedData.symbol}: Qty=${validatedData.quantity}, Price=₹${validatedData.price}`,
        metadata: { orderId: order.id, symbol: validatedData.symbol }
      });
      
      res.json(order);
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(400).json({ message: "Failed to create order" });
    }
  });

  app.put('/api/orders/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const order = await storage.updateOrder(id, updates);
      res.json(order);
    } catch (error) {
      console.error("Error updating order:", error);
      res.status(400).json({ message: "Failed to update order" });
    }
  });

  app.get('/api/orders/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getOrderStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching order stats:", error);
      res.status(500).json({ message: "Failed to fetch order stats" });
    }
  });

  // Position routes
  app.get('/api/positions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { activeOnly } = req.query;
      const positions = await storage.getPositions(userId, activeOnly === 'true');
      res.json(positions);
    } catch (error) {
      console.error("Error fetching positions:", error);
      res.status(500).json({ message: "Failed to fetch positions" });
    }
  });

  app.post('/api/positions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertPositionSchema.parse({ ...req.body, userId });
      const position = await storage.createPosition(validatedData);
      res.json(position);
    } catch (error) {
      console.error("Error creating position:", error);
      res.status(400).json({ message: "Failed to create position" });
    }
  });

  app.put('/api/positions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const position = await storage.updatePosition(id, updates);
      res.json(position);
    } catch (error) {
      console.error("Error updating position:", error);
      res.status(400).json({ message: "Failed to update position" });
    }
  });

  app.post('/api/positions/:id/close', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const position = await storage.closePosition(id);
      res.json(position);
    } catch (error) {
      console.error("Error closing position:", error);
      res.status(500).json({ message: "Failed to close position" });
    }
  });

  // Analytics routes
  app.get('/api/analytics', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { startDate, endDate } = req.query;
      
      const start = startDate ? new Date(startDate as string) : undefined;
      const end = endDate ? new Date(endDate as string) : undefined;
      
      const analytics = await storage.getAnalytics(userId, start, end);
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Log routes
  app.get('/api/logs', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { level, limit } = req.query;
      
      const logs = await storage.getLogs(
        userId,
        level as string,
        limit ? parseInt(limit as string) : undefined
      );
      res.json(logs);
    } catch (error) {
      console.error("Error fetching logs:", error);
      res.status(500).json({ message: "Failed to fetch logs" });
    }
  });

  app.post('/api/logs', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertLogSchema.parse({ ...req.body, userId });
      const log = await storage.createLog(validatedData);
      
      // Broadcast log to WebSocket clients
      broadcastToUser(userId, { type: 'log', data: log });
      
      res.json(log);
    } catch (error) {
      console.error("Error creating log:", error);
      res.status(400).json({ message: "Failed to create log" });
    }
  });

  app.delete('/api/logs', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.clearLogs(userId);
      res.json({ message: "Logs cleared successfully" });
    } catch (error) {
      console.error("Error clearing logs:", error);
      res.status(500).json({ message: "Failed to clear logs" });
    }
  });

  // Settings routes
  app.get('/api/settings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const settings = await storage.getUserSettings(userId);
      res.json(settings);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.post('/api/settings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertUserSettingsSchema.parse({ ...req.body, userId });
      const settings = await storage.upsertUserSettings(validatedData);
      res.json(settings);
    } catch (error) {
      console.error("Error saving settings:", error);
      res.status(400).json({ message: "Failed to save settings" });
    }
  });

  // Market data simulation route
  app.get('/api/market/:symbol', isAuthenticated, async (req: any, res) => {
    try {
      const { symbol } = req.params;
      
      // Simulate market data - in production this would come from actual market data provider
      const basePrice = symbol === 'NIFTY' ? 19674.25 : symbol === 'SENSEX' ? 66285.90 : 2456.50;
      const change = (Math.random() - 0.5) * 100;
      const price = basePrice + change;
      const changePercent = (change / basePrice) * 100;
      
      const marketData = {
        symbol,
        price: price.toFixed(2),
        change: change.toFixed(2),
        changePercent: changePercent.toFixed(2),
        volume: Math.floor(Math.random() * 1000000),
        timestamp: new Date().toISOString()
      };
      
      res.json(marketData);
    } catch (error) {
      console.error("Error fetching market data:", error);
      res.status(500).json({ message: "Failed to fetch market data" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  const userConnections = new Map<string, Set<WebSocket>>();

  wss.on('connection', (ws: WebSocket, req) => {
    let userId: string | null = null;

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === 'auth' && data.userId) {
          userId = data.userId;
          
          if (!userConnections.has(userId)) {
            userConnections.set(userId, new Set());
          }
          const userConnectionSet = userConnections.get(userId);
          if (userConnectionSet) {
            userConnectionSet.add(ws);
          }
          
          console.log(`User ${userId} connected to WebSocket`);
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      if (userId && userConnections.has(userId)) {
        const userConnectionSet = userConnections.get(userId);
        if (userConnectionSet) {
          userConnectionSet.delete(ws);
          if (userConnectionSet.size === 0) {
            userConnections.delete(userId);
          }
        }
        console.log(`User ${userId} disconnected from WebSocket`);
      }
    });
  });

  // Broadcast function for real-time updates
  function broadcastToUser(userId: string, data: any) {
    const connections = userConnections.get(userId);
    if (connections) {
      const message = JSON.stringify(data);
      connections.forEach(ws => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(message);
        }
      });
    }
  }

  // Simulate real-time market data updates
  setInterval(() => {
    const symbols = ['NIFTY', 'SENSEX', 'BANKNIFTY', 'RELIANCE', 'TCS', 'INFY'];
    
    symbols.forEach(symbol => {
      const basePrice = symbol === 'NIFTY' ? 19674.25 : symbol === 'SENSEX' ? 66285.90 : 2456.50;
      const change = (Math.random() - 0.5) * 50;
      const price = basePrice + change;
      const changePercent = (change / basePrice) * 100;
      
      const marketData = {
        symbol,
        price: price.toFixed(2),
        change: change.toFixed(2),
        changePercent: changePercent.toFixed(2),
        timestamp: new Date().toISOString()
      };
      
      // Broadcast to all connected users
      userConnections.forEach((connections, userId) => {
        broadcastToUser(userId, { type: 'marketData', data: marketData });
      });
    });
  }, 5000);

  return httpServer;
}

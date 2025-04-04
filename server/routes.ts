import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertItemSchema, insertMessageSchema } from "@shared/schema";
import multer from "multer";
import { mkdir } from "fs/promises";
import { join } from "path";
import express from "express";
import { setupAuth } from "./auth";

// Configure multer for memory storage
const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  // Setup authentication
  setupAuth(app);

  // Ensure uploads directory exists
  const uploadDir = join(process.cwd(), 'uploads');
  await mkdir(uploadDir, { recursive: true });

  // Serve uploaded files
  app.use('/uploads', express.static(uploadDir));

  // WebSocket connections
  const clients = new Map<string, WebSocket>();

  wss.on('connection', (ws) => {
    ws.on('message', (message) => {
      const data = JSON.parse(message.toString());
      if (data.type === 'register') {
        clients.set(data.username, ws);
      }
    });

    ws.on('close', () => {
      // Find and remove the disconnected client
      Array.from(clients.entries()).forEach(([username, socket]) => {
        if (socket === ws) {
          clients.delete(username);
        }
      });
    });
  });

  // Image upload endpoint
  app.post('/api/upload', upload.single('image'), async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    try {
      const imageUrl = await storage.uploadImage(req.file);
      res.json({ imageUrl });
    } catch (error) {
      res.status(500).json({ message: 'Failed to upload image' });
    }
  });

  // Items API
  app.get('/api/items', async (_req, res) => {
    const items = await storage.getItems();
    res.json(items);
  });

  app.get('/api/items/:id', async (req, res) => {
    const item = await storage.getItem(parseInt(req.params.id));
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  });

  app.post('/api/items', async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Please login to report items' });
    }

    // Handle date formatting for lostFoundDate
    const processedData = {
      ...req.body,
      reportedBy: req.user?.username || 'anonymous',
      // If lostFoundDate is a string, convert it to a Date object
      ...(req.body.lostFoundDate && { 
        lostFoundDate: req.body.lostFoundDate instanceof Date 
          ? req.body.lostFoundDate 
          : new Date(req.body.lostFoundDate) 
      })
    };
    
    console.log("Received item data:", processedData);
    
    const result = insertItemSchema.safeParse(processedData);
    if (!result.success) {
      console.log("Validation errors:", result.error.errors);
      return res.status(400).json({ 
        message: 'Invalid item data', 
        errors: result.error.errors 
      });
    }
    
    // Ensure the date is properly parsed by this point
    console.log("Parsed data:", result.data);
    
    const item = await storage.createItem(result.data);
    res.status(201).json(item);
  });

  app.patch('/api/items/:id/status', async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Please login to update items' });
    }

    const { status } = req.body;
    if (!status || !['open', 'closed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const item = await storage.updateItemStatus(parseInt(req.params.id), status);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  });

  app.delete('/api/items/:id', async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Please login to delete items' });
    }

    // Get the item first to check ownership
    const itemId = parseInt(req.params.id);
    const item = await storage.getItem(itemId);
    
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    
    // Ensure the user is the owner of the item
    if (item.reportedBy !== req.user!.username) {
      return res.status(403).json({ message: 'You can only delete your own items' });
    }
    
    const success = await storage.deleteItem(itemId);
    if (success) {
      res.status(200).json({ message: 'Item deleted successfully' });
    } else {
      res.status(500).json({ message: 'Failed to delete item' });
    }
  });

  app.get('/api/items/search', async (req, res) => {
    const { q } = req.query;
    if (typeof q !== 'string') {
      return res.status(400).json({ message: 'Invalid search query' });
    }
    const items = await storage.searchItems(q);
    res.json(items);
  });

  // User's Items API
  app.get('/api/users/:id/items', async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Please login to view your items' });
    }

    // Only allow users to view their own items
    if (req.user!.id !== parseInt(req.params.id)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const items = await storage.getItems();
    const userItems = items.filter(item => item.reportedBy === req.user!.username);
    res.json(userItems);
  });

  // User's Unread Messages Count API
  app.get('/api/users/:id/messages/unread', async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Please login to view messages' });
    }

    if (req.user!.id !== parseInt(req.params.id)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const messages = await storage.getMessages();
    // Since we don't have a read status field yet, return 0 for now
    // In a real app, we would need to add a 'read' field to the messages schema
    const unreadCount = 0;

    res.json(unreadCount);
  });


  // Debug endpoints - Remove in production
  app.get('/api/debug/users', async (req, res) => {
    const users = await db.select().from(schema.users);
    res.json(users);
  });

  app.get('/api/debug/items', async (req, res) => {
    const items = await db.select().from(schema.items);
    res.json(items);
  });

  app.get('/api/debug/messages', async (req, res) => {
    const messages = await db.select().from(schema.messages);
    res.json(messages);
  });

  // Messages API
  app.get('/api/items/:id/messages', async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Please login to view messages' });
    }
    const messages = await storage.getMessages(parseInt(req.params.id));
    res.json(messages);
  });

  app.post('/api/messages', async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Please login to send messages' });
    }

    const result = insertMessageSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: 'Invalid message data' });
    }

    const message = await storage.createMessage(result.data);

    // Notify receiver via WebSocket
    const receiverSocket = clients.get(message.receiver);
    if (receiverSocket?.readyState === WebSocket.OPEN) {
      receiverSocket.send(JSON.stringify({
        type: 'new_message',
        message
      }));
    }

    res.status(201).json(message);
  });

  return httpServer;
}
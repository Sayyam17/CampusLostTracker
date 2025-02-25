import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertItemSchema, insertMessageSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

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
      for (const [username, socket] of clients.entries()) {
        if (socket === ws) {
          clients.delete(username);
          break;
        }
      }
    });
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
    const result = insertItemSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: 'Invalid item data' });
    }
    const item = await storage.createItem(result.data);
    res.status(201).json(item);
  });

  app.patch('/api/items/:id/status', async (req, res) => {
    const { status } = req.body;
    if (!status || !['open', 'closed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const item = await storage.updateItemStatus(parseInt(req.params.id), status);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  });

  app.get('/api/items/search', async (req, res) => {
    const { q } = req.query;
    if (typeof q !== 'string') {
      return res.status(400).json({ message: 'Invalid search query' });
    }
    const items = await storage.searchItems(q);
    res.json(items);
  });

  // Messages API
  app.get('/api/items/:id/messages', async (req, res) => {
    const messages = await storage.getMessages(parseInt(req.params.id));
    res.json(messages);
  });

  app.post('/api/messages', async (req, res) => {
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

import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertItemSchema, insertMessageSchema } from "@shared/schema";
import multer from "multer";
import { mkdir } from "fs/promises";
import { join } from "path";
import express from "express";
import { z } from "zod";
import { setupAuth } from "./auth";
import { rateLimiter } from "./rate-limiter";
import { analyzeImage } from "./image-recognition";
import { findMatches } from "./recommendation";
import { getCoordinates, getNearbyPlaces } from "./location-service";
import { createClaim, getItemClaims, getUserClaims, updateClaimStatus } from "./claims";
import { initializeAnalytics, generateDailyReport, scheduleReportGeneration } from "./analytics";
import { pool } from "./db";
import { log } from "./vite";

// Configure multer for memory storage
const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  // Setup authentication
  setupAuth(app);

  // Initialize analytics
  if (pool) {
    await initializeAnalytics(pool);
    scheduleReportGeneration(pool);
  }

  // Ensure uploads directory exists
  const uploadDir = join(process.cwd(), 'uploads');
  await mkdir(uploadDir, { recursive: true });

  // Serve uploaded files
  app.use('/uploads', express.static(uploadDir));

  // Apply rate limiting to API endpoints
  app.use('/api/', rateLimiter);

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

  // Image analysis endpoint
  app.post('/api/images/analyze', upload.single('image'), async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    try {
      const imageUrl = await storage.uploadImage(req.file);
      const imagePath = `${process.cwd()}${imageUrl}`;
      const analysis = await analyzeImage(imagePath);
      
      res.json({
        imageUrl,
        analysis
      });
    } catch (error) {
      res.status(500).json({ message: 'Failed to analyze image' });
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

    const result = insertItemSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: 'Invalid item data' });
    }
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

  app.get('/api/items/search', async (req, res) => {
    const { q } = req.query;
    if (typeof q !== 'string') {
      return res.status(400).json({ message: 'Invalid search query' });
    }
    const items = await storage.searchItems(q);
    res.json(items);
  });

  // Item Matches API
  app.get('/api/items/:id/matches', async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Please login to view matches' });
    }
    
    const itemId = parseInt(req.params.id);
    const item = await storage.getItem(itemId);
    
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    
    // Only the reporter can see matches
    if (item.reportedBy !== req.user!.username) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    // Get matches from database
    const existingMatches = await storage.getItemMatches(itemId);
    
    // If no matches found, find matches now
    if (!existingMatches.length) {
      const { matchedItems, score } = await findMatches(item);
      
      // Store matches for future reference
      for (let i = 0; i < matchedItems.length; i++) {
        await storage.createItemMatch(itemId, matchedItems[i].id, score[i]);
      }
      
      res.json(matchedItems.map((item, i) => ({
        ...item,
        matchScore: score[i]
      })));
    } else {
      res.json(existingMatches);
    }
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
    const unreadCount = messages.filter(
      msg => msg.receiver === req.user!.username && !msg.read
    ).length;

    res.json(unreadCount);
  });

  // User Profile API
  app.get('/api/users/:id/profile', async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Please login to view profile' });
    }
    
    // Users can view their own profile or public profiles of others
    const userId = parseInt(req.params.id);
    const isOwnProfile = req.user!.id === userId;
    
    const user = await storage.getUserById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Get profile data
    const profile = await storage.getUserByUsername(user.username);
    
    // If not own profile, only return public info
    if (!isOwnProfile) {
      return res.json({
        username: user.username,
        avatarUrl: profile?.avatarUrl
      });
    }
    
    // Return full profile for own user
    res.json(profile);
  });
  
  app.put('/api/users/:id/profile', async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Please login to update profile' });
    }
    
    // Users can only update their own profile
    const userId = parseInt(req.params.id);
    if (req.user!.id !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    // Validate profile data
    const profileSchema = z.object({
      email: z.string().email().optional(),
      phone: z.string().optional(),
      fullName: z.string().optional(),
      avatarUrl: z.string().optional(),
      preferences: z.record(z.any()).optional()
    });
    
    const result = profileSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: 'Invalid profile data' });
    }
    
    // Update profile
    const success = await storage.updateUserProfile(userId, result.data);
    
    if (success) {
      const updatedProfile = await storage.getUserByUsername(req.user!.username);
      res.json(updatedProfile);
    } else {
      res.status(500).json({ message: 'Failed to update profile' });
    }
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
  
  app.post('/api/messages/read', async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Please login to mark messages as read' });
    }
    
    await storage.markMessagesAsRead(req.user!.username);
    res.json({ success: true });
  });

  // Location services API
  app.get('/api/locations/geocode', async (req, res) => {
    const { location } = req.query;
    if (typeof location !== 'string') {
      return res.status(400).json({ message: 'Invalid location parameter' });
    }
    
    const coordinates = await getCoordinates(location);
    res.json(coordinates);
  });
  
  app.get('/api/locations/nearby', async (req, res) => {
    const { lat, lng, radius } = req.query;
    
    const latitude = parseFloat(lat as string);
    const longitude = parseFloat(lng as string);
    const searchRadius = radius ? parseInt(radius as string) : 500;
    
    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({ message: 'Invalid coordinates' });
    }
    
    const places = await getNearbyPlaces(latitude, longitude, searchRadius);
    res.json(places);
  });

  // Claims API
  app.post('/api/items/:id/claims', async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Please login to submit a claim' });
    }
    
    const itemId = parseInt(req.params.id);
    const item = await storage.getItem(itemId);
    
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    
    // Define claim schema
    const claimSchema = z.object({
      description: z.string().min(10),
      contactInfo: z.string().optional(),
      evidenceUrl: z.string().optional()
    });
    
    const result = claimSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: 'Invalid claim data' });
    }
    
    // Create claim
    const claim = await createClaim({
      itemId,
      userId: req.user!.id,
      description: result.data.description,
      contactInfo: result.data.contactInfo,
      evidenceUrl: result.data.evidenceUrl
    });
    
    if (!claim) {
      return res.status(500).json({ message: 'Failed to create claim' });
    }
    
    res.status(201).json(claim);
  });
  
  app.get('/api/items/:id/claims', async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Please login to view claims' });
    }
    
    const itemId = parseInt(req.params.id);
    const item = await storage.getItem(itemId);
    
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    
    // Only item reporter can see claims
    if (item.reportedBy !== req.user!.username) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    const claims = await getItemClaims(itemId);
    res.json(claims);
  });
  
  app.get('/api/users/:id/claims', async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Please login to view your claims' });
    }
    
    const userId = parseInt(req.params.id);
    
    // Only allow users to view their own claims
    if (req.user!.id !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    const claims = await getUserClaims(userId);
    res.json(claims);
  });
  
  app.patch('/api/claims/:id', async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Please login to update claims' });
    }
    
    const claimId = parseInt(req.params.id);
    const { status } = req.body;
    
    if (!status || !['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const claim = await updateClaimStatus(claimId, status as 'approved' | 'rejected', req.user!.id);
    
    if (!claim) {
      return res.status(404).json({ message: 'Claim not found or unauthorized' });
    }
    
    res.json(claim);
  });

  // Analytics API (admin only)
  app.get('/api/analytics/report', async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Please login to view analytics' });
    }
    
    // Check if user is admin
    const isAdmin = req.user!.username === 'admin'; // Simple admin check, should be more robust
    if (!isAdmin) {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const { date } = req.query;
    let reportDate: Date;
    
    if (typeof date === 'string') {
      reportDate = new Date(date);
      if (isNaN(reportDate.getTime())) {
        reportDate = new Date();
      }
    } else {
      reportDate = new Date();
    }
    
    // Generate report if it doesn't exist
    await generateDailyReport(pool, reportDate);
    
    // Get the report from storage
    const reportData = await storage.getAnalyticsReport(reportDate);
    res.json(reportData);
  });

  return httpServer;
}
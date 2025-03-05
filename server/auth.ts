import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import type { Express, Request } from "express";
import session from "express-session";
import { storage } from "./storage";
import { setupOAuth } from "./auth-oauth";
import { rateLimiter } from "./rate-limiter";

declare global {
  namespace Express {
    interface User {
      id: number;
      username: string;
      oauthId?: string;
      oauthProvider?: string;
    }
  }
}

declare module "express-session" {
  interface SessionData {
    passport: {
      user: number;
    };
  }
}

export function setupAuth(app: Express) {
  // Session configuration
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "development-secret",
      resave: false,
      saveUninitialized: false,
    })
  );

  // Initialize Passport
  app.use(passport.initialize());
  app.use(passport.session());

  // Apply rate limiting to auth endpoints
  app.use("/api/login", rateLimiter);
  app.use("/api/register", rateLimiter);

  // Local strategy for username/password login
  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUser(username);
        if (!user) {
          return done(null, false);
        }

        const isValidPassword = await storage.verifyPassword(
          user.id,
          password
        );
        if (!isValidPassword) {
          return done(null, false);
        }

        return done(null, user);
      } catch (error) {
        return done(error as Error);
      }
    })
  );

  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUserById(id);
      done(null, user);
    } catch (error) {
      done(error as Error);
    }
  });

  // Authentication routes
  app.post("/api/login", passport.authenticate("local"), (req, res) => {
    // Track login analytics
    if (req.user) {
      const analyticsData = {
        event: 'login',
        userId: req.user.id,
        timestamp: new Date(),
        method: 'local'
      };
      // Async track without awaiting
      storage.trackAnalytics(analyticsData);
    }
    res.json(req.user);
  });

  app.post("/api/logout", (req, res) => {
    if (req.user) {
      const analyticsData = {
        event: 'logout',
        userId: req.user.id,
        timestamp: new Date()
      };
      // Async track without awaiting
      storage.trackAnalytics(analyticsData);
    }

    req.logout(() => {
      res.status(200).json({ message: "Logged out successfully" });
    });
  });

  app.post("/api/register", async (req, res) => {
    try {
      const { username, password } = req.body;

      // Check if user already exists
      const existingUser = await storage.getUser(username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already taken" });
      }

      // Create new user
      const user = await storage.createUser({ username, password });

      // Track registration analytics
      const analyticsData = {
        event: 'registration',
        userId: user.id,
        timestamp: new Date(),
        method: 'local'
      };
      storage.trackAnalytics(analyticsData);

      // Auto-login
      req.login(user, (err) => {
        if (err) throw err;
        res.status(201).json(user);
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to register user" });
    }
  });

  app.get("/api/user", (req, res) => {
    if (req.isAuthenticated()) {
      res.json(req.user);
    } else {
      res.status(401).json({ message: "Not authenticated" });
    }
  });

  // Setup OAuth strategies (Google, etc.)
  if (process.env.ENABLE_OAUTH === "true") {
    setupOAuth(app);
  }
}

// Helper method to check if user is authenticated
export function isAuthenticated(req: Request) {
  return req.isAuthenticated();
}

import rateLimit from 'express-rate-limit';
import { Express } from 'express';

export function setupRateLimits(app: Express) {
  // General API rate limiter
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      message: 'Too many requests, please try again later.'
    }
  });
  
  // Apply to all API routes
  app.use('/api/', apiLimiter);
  
  // More strict rate limiter for authentication endpoints
  const authLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // limit each IP to 10 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      message: 'Too many login attempts, please try again later.'
    }
  });
  
  // Apply to auth routes
  app.use('/api/login', authLimiter);
  app.use('/api/register', authLimiter);
}

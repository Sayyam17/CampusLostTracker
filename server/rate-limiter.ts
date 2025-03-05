
import { Request, Response, NextFunction } from 'express';

// Simple in-memory rate limiter
const requests: Record<string, { count: number, resetTime: number }> = {};

// Configure rate limits
const MAX_REQUESTS = 60; // Maximum requests allowed in time window
const TIME_WINDOW = 60 * 1000; // Time window in milliseconds (1 minute)

export const rateLimiter = (req: Request, res: Response, next: NextFunction) => {
  // Get client IP address
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  
  const now = Date.now();
  
  // Initialize or get existing request counter for this IP
  if (!requests[clientIp]) {
    requests[clientIp] = {
      count: 0,
      resetTime: now + TIME_WINDOW
    };
  }
  
  // Reset counter if time window has passed
  if (now > requests[clientIp].resetTime) {
    requests[clientIp] = {
      count: 0,
      resetTime: now + TIME_WINDOW
    };
  }
  
  // Increment request count
  requests[clientIp].count++;
  
  // Calculate remaining requests
  const remainingRequests = Math.max(0, MAX_REQUESTS - requests[clientIp].count);
  
  // Set rate limit headers
  res.setHeader('X-RateLimit-Limit', MAX_REQUESTS.toString());
  res.setHeader('X-RateLimit-Remaining', remainingRequests.toString());
  res.setHeader('X-RateLimit-Reset', Math.ceil(requests[clientIp].resetTime / 1000).toString());
  
  // If rate limit exceeded, return error
  if (requests[clientIp].count > MAX_REQUESTS) {
    return res.status(429).json({
      message: 'Too many requests, please try again later.',
      retryAfter: Math.ceil((requests[clientIp].resetTime - now) / 1000)
    });
  }
  
  next();
};

// Cleanup mechanism to prevent memory leaks
setInterval(() => {
  const now = Date.now();
  for (const ip in requests) {
    if (now > requests[ip].resetTime + TIME_WINDOW) {
      delete requests[ip];
    }
  }
}, 5 * 60 * 1000); // Clean up every 5 minutes

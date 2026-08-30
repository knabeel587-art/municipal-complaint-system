import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Middleware to protect routes and verify JWT token
export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route, token missing',
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'supersecretjwtkey_citizen_portal_development'
    );

    // Attach decoded user info (id and role) to request
    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, token invalid or expired',
    });
  }
};

// Middleware to restrict access to officers only
export const officerOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'officer') {
    return res.status(403).json({
      success: false,
      message: 'Access denied: Officers only',
    });
  }
  next();
};

// Middleware to restrict access to citizens only
export const citizenOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'citizen') {
    return res.status(403).json({
      success: false,
      message: 'Access denied: Citizens only',
    });
  }
  next();
};

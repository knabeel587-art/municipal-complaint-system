import express from 'express';
import { signup, login, getMe, register } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Public auth routes
router.post('/signup', signup);
router.post('/register', register); // Alias for signup
router.post('/login', login);

// Protected auth routes
router.get('/me', protect, getMe);

export default router;

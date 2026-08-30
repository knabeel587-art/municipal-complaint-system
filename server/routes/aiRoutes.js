import express from 'express';
import { getOfficerSummary } from '../controllers/aiController.js';
import { protect, officerOnly } from '../middleware/auth.js';

const router = express.Router();

// POST /api/ai/officer-summary
router.post('/officer-summary', protect, officerOnly, getOfficerSummary);

export default router;

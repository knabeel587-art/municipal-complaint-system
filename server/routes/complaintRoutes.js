import express from 'express';
import {
  createComplaint,
  getAllComplaints,
  exportComplaintsCSV,
  getMyComplaints,
  checkDuplicateComplaint,
  getOfficerStats,
  getComplaintById,
  updateComplaintStatus,
  submitCitizenFeedback,
  upvoteComplaint,
} from '../controllers/complaintController.js';
import { protect, citizenOnly, officerOnly } from '../middleware/auth.js';
import { uploadComplaintMedia } from '../middleware/upload.js';

const router = express.Router();

// ==========================================
// 1. Root & Special Static Routes
// (MUST be declared BEFORE /:id parameterized routes)
// ==========================================
router.get('/', getAllComplaints);
router.post('/', protect, citizenOnly, uploadComplaintMedia, createComplaint);
router.get('/export', protect, officerOnly, exportComplaintsCSV);
router.get('/mine', protect, getMyComplaints);
router.get('/check-duplicate', protect, checkDuplicateComplaint);
router.get('/officer-stats', protect, officerOnly, getOfficerStats);

// ==========================================
// 2. Dynamic Parameterized Routes (/:id)
// ==========================================
router.get('/:id', getComplaintById);
router.patch('/:id/status', protect, officerOnly, updateComplaintStatus);
router.patch('/:id/feedback', protect, submitCitizenFeedback);
router.patch('/:id/upvote', protect, upvoteComplaint);

export default router;

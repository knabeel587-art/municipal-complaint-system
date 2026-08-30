import mongoose from 'mongoose';
import path from 'path';
import { Parser } from 'json2csv';
import Complaint from '../models/Complaint.js';
import { attachPriority } from '../utils/priority.js';
import { calculateOfficerStats } from '../services/officerStats.js';

const VALID_CATEGORIES = ['Road', 'Garbage', 'Water', 'Electricity', 'Other'];
const VALID_STATUSES = ['Pending', 'In Progress', 'Resolved'];
const VIDEO_EXTENSIONS = ['.mp4', '.webm', '.mov'];

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Private (Citizen only)
export const createComplaint = async (req, res, next) => {
  try {
    const { title, description, category, city = 'Quetta', area } = req.body;

    if (!title || !description || !category || !area || !city) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, description, category, city, and area',
      });
    }

    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Category must be one of: ${VALID_CATEGORIES.join(', ')}`,
      });
    }

    let finalImageUrl = '';
    let finalMediaUrl = '';
    let finalMediaType = null;

    if (req.file) {
      const ext = path.extname(req.file.originalname).toLowerCase();
      const isVideo =
        req.file.mediaCategory === 'video' || VIDEO_EXTENSIONS.includes(ext);

      const filePath = `/uploads/${req.file.filename}`;
      finalMediaUrl = filePath;
      finalMediaType = isVideo ? 'video' : 'image';

      if (!isVideo) {
        finalImageUrl = filePath;
      }
    } else if (req.body.imageUrl && typeof req.body.imageUrl === 'string') {
      const url = req.body.imageUrl.trim();
      const ext = path.extname(url).toLowerCase();
      const isVideo = VIDEO_EXTENSIONS.includes(ext);

      finalMediaUrl = url;
      finalMediaType = isVideo ? 'video' : 'image';
      if (!isVideo) {
        finalImageUrl = url;
      }
    } else if (req.body.mediaUrl && typeof req.body.mediaUrl === 'string') {
      const url = req.body.mediaUrl.trim();
      const ext = path.extname(url).toLowerCase();
      const isVideo = VIDEO_EXTENSIONS.includes(ext);

      finalMediaUrl = url;
      finalMediaType = isVideo ? 'video' : 'image';
      if (!isVideo) {
        finalImageUrl = url;
      }
    }

    const complaint = await Complaint.create({
      title: title.trim(),
      description: description.trim(),
      category,
      city: city.trim(),
      area: area.trim(),
      imageUrl: finalImageUrl,
      mediaUrl: finalMediaUrl,
      mediaType: finalMediaType,
      createdBy: req.user.id,
      status: 'Pending',
      upvotes: 0,
      upvotedBy: [],
    });

    const populated = await Complaint.findById(complaint._id).populate('createdBy', 'name');
    const responseData = attachPriority(populated);

    return res.status(201).json(responseData);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all complaints with filters, search, priority filtering, and dynamic priority sorting
// @route   GET /api/complaints
// @access  Public
export const getAllComplaints = async (req, res, next) => {
  try {
    const { search, category, city, status, area, priority, sortBy = 'newest' } = req.query;

    const filter = {};

    // Case-insensitive partial matching on title or description
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: searchRegex }, { description: searchRegex }];
    }

    // Exact match for category
    if (category && category.trim() && category !== 'All') {
      filter.category = category.trim();
    }

    // Match city if specified
    if (city && city.trim() && city !== 'All') {
      filter.city = new RegExp(`^${city.trim()}$`, 'i');
    }

    // Exact match for status
    if (status && status.trim() && status !== 'All') {
      filter.status = status.trim();
    }

    // Case-insensitive match for area
    if (area && area.trim()) {
      filter.area = new RegExp(area.trim(), 'i');
    }

    // Query database with newest first by default
    const complaints = await Complaint.find(filter)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    // Attach dynamic priority and priorityScore to all complaints
    let results = complaints.map((c) => attachPriority(c));

    // Dynamic priority filter (computed dynamically in JS)
    if (priority && priority.trim() && priority !== 'All') {
      results = results.filter(
        (c) => c.priority && c.priority.toLowerCase() === priority.trim().toLowerCase()
      );
    }

    // Sort by computed priority score if requested
    if (sortBy === 'priority') {
      results.sort((a, b) => {
        if (b.priorityScore !== a.priorityScore) {
          return b.priorityScore - a.priorityScore;
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    }

    return res.status(200).json(results);
  } catch (error) {
    next(error);
  }
};

// @desc    Export filtered complaints dataset as CSV
// @route   GET /api/complaints/export
// @access  Private (Officer only)
export const exportComplaintsCSV = async (req, res, next) => {
  try {
    const { search, category, city, status, area, priority } = req.query;

    const filter = {};

    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: searchRegex }, { description: searchRegex }];
    }

    if (category && category.trim() && category !== 'All') {
      filter.category = category.trim();
    }

    if (city && city.trim() && city !== 'All') {
      filter.city = new RegExp(`^${city.trim()}$`, 'i');
    }

    if (status && status.trim() && status !== 'All') {
      filter.status = status.trim();
    }

    if (area && area.trim()) {
      filter.area = new RegExp(area.trim(), 'i');
    }

    const complaints = await Complaint.find(filter)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    let results = complaints.map((c) => attachPriority(c));

    // Apply computed priority filter
    if (priority && priority.trim() && priority !== 'All') {
      results = results.filter(
        (c) => c.priority && c.priority.toLowerCase() === priority.trim().toLowerCase()
      );
    }

    const fields = [
      { label: 'ID', value: (row) => row._id.toString() },
      { label: 'Title', value: 'title' },
      { label: 'Category', value: 'category' },
      { label: 'City', value: (row) => row.city || 'Quetta' },
      { label: 'Area', value: 'area' },
      { label: 'Status', value: 'status' },
      { label: 'Priority', value: 'priority' },
      { label: 'Priority Score', value: (row) => row.priorityScore ?? 0 },
      { label: 'Upvotes', value: (row) => row.upvotes || 0 },
      { label: 'Filed By', value: (row) => row.createdBy?.name || 'Citizen' },
      {
        label: 'Filed On',
        value: (row) => (row.createdAt ? new Date(row.createdAt).toISOString().slice(0, 10) : ''),
      },
      {
        label: 'Last Updated',
        value: (row) => (row.updatedAt ? new Date(row.updatedAt).toISOString().slice(0, 10) : ''),
      },
      { label: 'Officer Remark', value: (row) => row.officerRemark || '' },
    ];

    const json2csvParser = new Parser({ fields });
    const csvData = json2csvParser.parse(results);

    const filename = `complaints_export_${new Date().toISOString().slice(0, 10)}.csv`;

    res.header('Content-Type', 'text/csv');
    res.attachment(filename);
    return res.status(200).send(csvData);
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in user's complaints
// @route   GET /api/complaints/mine
// @access  Private
export const getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ createdBy: req.user.id })
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    const results = complaints.map((c) => attachPriority(c));

    return res.status(200).json(results);
  } catch (error) {
    next(error);
  }
};

// @desc    Check for similar active complaints in the same city, category & area
// @route   GET /api/complaints/check-duplicate
// @access  Private
export const checkDuplicateComplaint = async (req, res, next) => {
  try {
    const { category, city, area } = req.query;

    if (!category || !area || !area.trim()) {
      return res.status(200).json([]);
    }

    const queryFilter = {
      category: category.trim(),
      area: new RegExp(area.trim(), 'i'),
      status: { $in: ['Pending', 'In Progress'] },
    };

    if (city && city.trim()) {
      queryFilter.city = new RegExp(`^${city.trim()}$`, 'i');
    }

    const duplicates = await Complaint.find(queryFilter)
      .select('_id title category city area status')
      .limit(3)
      .sort({ createdAt: -1 });

    return res.status(200).json(duplicates);
  } catch (error) {
    next(error);
  }
};

// @desc    Get real officer statistics and aggregations via shared service
// @route   GET /api/complaints/officer-stats
// @access  Private (Officer only)
export const getOfficerStats = async (req, res, next) => {
  try {
    const stats = await calculateOfficerStats();
    return res.status(200).json(stats);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single complaint by ID
// @route   GET /api/complaints/:id
// @access  Public
export const getComplaintById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    const complaint = await Complaint.findById(id).populate('createdBy', 'name');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    const result = attachPriority(complaint);
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

// @desc    Officer status update with optional remark
// @route   PATCH /api/complaints/:id/status
// @access  Private (Officer only)
export const updateComplaintStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, remark } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    complaint.status = status;

    if (remark !== undefined) {
      complaint.officerRemark = typeof remark === 'string' ? remark.trim() : '';
    }

    // Status transition feedback logic
    if (status === 'Resolved') {
      if (!complaint.feedbackGiven) {
        complaint.feedbackPending = true;
      }
    } else {
      // Reverted back to Pending or In Progress
      if (!complaint.feedbackGiven) {
        complaint.feedbackPending = false;
      }
    }

    await complaint.save();

    const populated = await Complaint.findById(id).populate('createdBy', 'name');
    const result = attachPriority(populated);

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

// @desc    Citizen feedback on resolved complaint
// @route   PATCH /api/complaints/:id/feedback
// @access  Private (Citizen creator only)
export const submitCitizenFeedback = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    // Authorization: Only the citizen creator may submit feedback
    if (complaint.createdBy.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the citizen who created this complaint can submit feedback',
      });
    }

    // Feedback only allowed when Resolved
    if (complaint.status !== 'Resolved') {
      return res.status(400).json({
        success: false,
        message: 'Feedback may only be submitted when complaint status is Resolved',
      });
    }

    // Check if feedback was already submitted
    if (complaint.feedbackGiven || !complaint.feedbackPending) {
      return res.status(400).json({
        success: false,
        message: 'Feedback has already been submitted for this complaint',
      });
    }

    // Validate rating is an integer between 1 and 5
    const numRating = Number(rating);
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Feedback rating must be an integer between 1 and 5',
      });
    }

    complaint.feedbackRating = numRating;
    complaint.feedbackComment = comment ? comment.trim() : '';
    complaint.feedbackGiven = true;
    complaint.feedbackPending = false;

    await complaint.save();

    const populated = await Complaint.findById(id).populate('createdBy', 'name');
    const result = attachPriority(populated);

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

// @desc    Upvote a complaint
// @route   PATCH /api/complaints/:id/upvote
// @access  Private
export const upvoteComplaint = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    // Check if user has already upvoted
    const hasUpvoted =
      complaint.upvotedBy &&
      complaint.upvotedBy.some((uid) => uid.toString() === userId.toString());

    if (hasUpvoted) {
      return res.status(400).json({
        success: false,
        message: 'You have already upvoted this complaint',
      });
    }

    // Add user to upvotedBy and increment upvotes
    complaint.upvotedBy = complaint.upvotedBy || [];
    complaint.upvotedBy.push(userId);
    complaint.upvotes = (complaint.upvotes || 0) + 1;

    await complaint.save();

    const populated = await Complaint.findById(id).populate('createdBy', 'name');
    const result = attachPriority(populated);

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

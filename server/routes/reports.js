const express = require('express');
const { body, validationResult } = require('express-validator');
const Report = require('../models/Report');
const protect = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Sanitize input
const sanitize = (str) => {
  if (typeof str !== 'string') return str;
  return str.replace(/[<>"'&]/g, (char) => {
    const map = { '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;', '&': '&amp;' };
    return map[char];
  });
};

// @route   POST /api/reports
// @desc    Create a new report with optional evidence files
router.post(
  '/',
  protect,
  upload.array('evidenceFiles', 5),
  [
    body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }),
    body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 5000 }),
    body('crimeType')
      .notEmpty()
      .withMessage('Crime type is required')
      .isIn(['Phishing', 'Identity Theft', 'Ransomware', 'Fraud', 'Hacking', 'Cyberbullying', 'Other']),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
      }

      const { title, description, crimeType } = req.body;

      // Map uploaded files
      const evidenceFiles = req.files
        ? req.files.map((file) => ({
            filename: file.filename,
            originalName: sanitize(file.originalname),
            mimetype: file.mimetype,
            size: file.size,
            path: file.path,
          }))
        : [];

      const report = await Report.create({
        title: sanitize(title),
        description: sanitize(description),
        crimeType,
        evidenceFiles,
        user: req.user._id,
      });

      res.status(201).json(report);
    } catch (error) {
      console.error('Create report error:', error.message);
      res.status(500).json({ message: 'Server error while creating report' });
    }
  }
);

// @route   GET /api/reports/my
// @desc    Get all reports for the logged-in user
router.get('/my', protect, async (req, res) => {
  try {
    const reports = await Report.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Server error while fetching reports' });
  }
});

// @route   GET /api/reports/:id
// @desc    Get a single report (user can only view their own)
router.get('/:id', protect, async (req, res) => {
  try {
    const report = await Report.findById(req.params.id).populate('user', 'name email');

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    // Only allow the report owner or admin to view
    if (report.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(report);
  } catch (error) {
    res.status(500).json({ message: 'Server error while fetching report' });
  }
});

module.exports = router;

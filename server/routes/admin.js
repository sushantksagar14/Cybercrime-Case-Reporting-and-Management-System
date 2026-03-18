const express = require('express');
const { body, validationResult } = require('express-validator');
const fs = require('fs');
const path = require('path');
const Report = require('../models/Report');
const User = require('../models/User');
const protect = require('../middleware/auth');
const adminOnly = require('../middleware/admin');

const router = express.Router();

// All admin routes require authentication + admin role
router.use(protect, adminOnly);

// @route   GET /api/admin/reports
// @desc    Get all reports (admin)
router.get('/reports', async (req, res) => {
  try {
    const { status, crimeType, search } = req.query;
    const filter = {};

    if (status && ['Pending', 'Investigating', 'Resolved'].includes(status)) {
      filter.status = status;
    }
    if (crimeType) {
      filter.crimeType = crimeType;
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const reports = await Report.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json(reports);
  } catch (error) {
    console.error('Admin fetch reports error:', error.message);
    res.status(500).json({ message: 'Server error while fetching reports' });
  }
});

// @route   PUT /api/admin/reports/:id
// @desc    Update report status (admin)
router.put(
  '/reports/:id',
  [
    body('status')
      .notEmpty()
      .withMessage('Status is required')
      .isIn(['Pending', 'Investigating', 'Resolved'])
      .withMessage('Invalid status value'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
      }

      const report = await Report.findById(req.params.id);
      if (!report) {
        return res.status(404).json({ message: 'Report not found' });
      }

      report.status = req.body.status;
      await report.save();

      const updatedReport = await Report.findById(report._id).populate('user', 'name email');
      res.json(updatedReport);
    } catch (error) {
      console.error('Admin update report error:', error.message);
      res.status(500).json({ message: 'Server error while updating report' });
    }
  }
);

// @route   DELETE /api/admin/reports/:id
// @desc    Delete a report and its evidence files (admin)
router.delete('/reports/:id', async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    // Delete evidence files from disk
    if (report.evidenceFiles && report.evidenceFiles.length > 0) {
      for (const file of report.evidenceFiles) {
        const filePath = path.join(__dirname, '..', 'uploads', file.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
    }

    await Report.findByIdAndDelete(req.params.id);
    res.json({ message: 'Report deleted successfully' });
  } catch (error) {
    console.error('Admin delete report error:', error.message);
    res.status(500).json({ message: 'Server error while deleting report' });
  }
});

// @route   GET /api/admin/stats
// @desc    Get analytics/statistics (admin)
router.get('/stats', async (req, res) => {
  try {
    const totalReports = await Report.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'user' });

    const statusCounts = await Report.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const crimeTypeCounts = await Report.aggregate([
      { $group: { _id: '$crimeType', count: { $sum: 1 } } },
    ]);

    const recentReports = await Report.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalReports,
      totalUsers,
      statusCounts: statusCounts.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
      crimeTypeCounts: crimeTypeCounts.reduce((acc, c) => ({ ...acc, [c._id]: c.count }), {}),
      recentReports,
    });
  } catch (error) {
    console.error('Admin stats error:', error.message);
    res.status(500).json({ message: 'Server error while fetching stats' });
  }
});

module.exports = router;

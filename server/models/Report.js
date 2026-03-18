const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    crimeType: {
      type: String,
      required: [true, 'Crime type is required'],
      enum: [
        'Phishing',
        'Identity Theft',
        'Ransomware',
        'Fraud',
        'Hacking',
        'Cyberbullying',
        'Other',
      ],
    },
    status: {
      type: String,
      enum: ['Pending', 'Investigating', 'Resolved'],
      default: 'Pending',
    },
    evidenceFiles: [
      {
        filename: String,
        originalName: String,
        mimetype: String,
        size: Number,
        path: String,
      },
    ],
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);

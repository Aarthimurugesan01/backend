const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({

  name: {
    type: String,
    required: true,
    trim: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },

  password: {
    type: String,
    required: true
  },

  role: {
    type: String,
    enum: ['admin', 'student'],
    default: 'student'
  },

  bio: {
    type: String,
    default: ''
  },

  education: {
    type: Array,
    default: []
  },

  skills: {
    type: [String],
    default: []
  },

  interestedExam: {
    type: String,
    default: ''
  },

  profilePhoto: {
    type: String,
    default: ''
  },

  resumeFile: {
    type: String,
    default: ''
  },

  profileComplete: {
    type: Boolean,
    default: false
  }

}, {
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);
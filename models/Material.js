const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  text: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
})

const materialSchema = new mongoose.Schema({

  title: {
    type: String,
    required: true,
    trim: true
  },

  subject: {
    type: String,
    required: true
  },

  content: {
    type: String,
    required: true
  },

  examType: {
    type: String,
    required: true
  },

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  pdfUrl: {
    type: String,
    default: null
  },

  createdAt: {
    type: Date,
    default: Date.now
  },

  likes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  ],

  dislikes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  ],
  comments: [commentSchema]

});


module.exports = mongoose.model('Material', materialSchema);
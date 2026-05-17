const express = require('express')
const router = express.Router()
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const User = require('../models/User')
const verifyToken = require('../middleware/authMiddleware')

const uploadDir = path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir)              
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9)
    cb(null, unique + path.extname(file.originalname))
  }
})
const upload = multer({ storage })
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password')
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json(user)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})
router.put(
  '/setup',
  verifyToken,
  upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'resume', maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      const { bio, education, skills, interestedExam } = req.body

      const updateData = {
        bio,
        education:      JSON.parse(education || '[]'),
        skills:         JSON.parse(skills || '[]'),
        interestedExam,
        profileComplete: true,
      }

      if (req.files?.photo) {
        updateData.profilePhoto = req.files.photo[0].filename
      }

      if (req.files?.resume) {
        updateData.resumeFile = req.files.resume[0].filename
      }

      if (req.body.removeResume === 'true') {
        updateData.resumeFile = null
      }

      const user = await User.findByIdAndUpdate(
        req.user.id,
        updateData,
        { new: true }
      ).select('-password')

      res.json(user)

    } catch (err) {
      console.error(err)
      res.status(500).json({ message: 'Server error' })
    }
  }
)

module.exports = router
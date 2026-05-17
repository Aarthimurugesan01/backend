const express = require('express')
const router = express.Router()

const User = require('../models/User')
const Result = require('../models/Result')
const Question = require('../models/Question')
const protect = require('../middleware/authMiddleware')


router.get('/stats', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Admin only" })
    }

    const totalUsers = await User.countDocuments()
    const totalStudents = await User.countDocuments({ role: "student" })

    const results = await Result.find()
    const totalTests = results.length
    const totalScore = results.reduce((sum, r) => sum + (r.score || 0), 0)
    const averageScore = results.length ? totalScore / results.length : 0

    res.json({
      totalUsers,
      totalStudents,
      totalTests,
      averageScore: averageScore.toFixed(2)
    })

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})


router.get('/users', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Admin only" })
    }

    const users = await User.find().select('-password')
    res.json(users)

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})


router.get('/users/:id', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Admin only" })
    }

    const user = await User.findById(req.params.id).select('-password')
    if (!user) return res.status(404).json({ message: "User not found" })

    const results = await Result.find({ userId: req.params.id }).sort({ createdAt: -1 })

    res.json({ user, results })

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})


router.get('/users-with-results', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Admin only" })
    }

    const users = await User.find().select('-password')

    const data = await Promise.all(
      users.map(async (user) => {
        const results = await Result.find({ userId: user._id })
        return { ...user._doc, results }
      })
    )

    res.json(data)

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})


router.delete('/user/:id', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Admin only" })
    }

    if (req.user.id === req.params.id) {
      return res.status(400).json({ message: "You cannot delete yourself" })
    }

    await Result.deleteMany({ userId: req.params.id })
    await User.findByIdAndDelete(req.params.id)

    res.json({ message: "User deleted" })

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})


router.post('/questions', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Admin only" })
    }

    const { exam, question, options, correct } = req.body

    if (!exam || !question || options.length !== 4) {
      return res.status(400).json({ message: "Invalid data" })
    }

    const newQuestion = new Question({ exam, question, options, correct })
    await newQuestion.save()

    res.json({ message: "Question added.." })

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
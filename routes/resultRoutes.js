const express = require('express')
const router = express.Router()
const Result = require('../models/Result')
const protect = require('../middleware/authMiddleware')

router.post('/', protect, async (req, res) => {
  try {

    console.log(req.user)

   const result = new Result({
   userId: req.user.id,
   userName: "User",
   examName: req.body.examName,
   score: req.body.score,
   totalQuestions: req.body.totalQuestions
  })
    await result.save()

    res.json({ message: "Result saved" })

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.get('/', protect, async (req, res) => {
  try {
    const results = await Result.find({ userId: req.user.id })
    res.json(results)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.get('/all', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Admin only" })
    }

    const results = await Result.find() 
    res.json(results)
  } catch (err) {    
    res.status(500).json({ message: err.message })
  }
})

router.delete('/:resultId', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Admin only" })
    }

    const result = await Result.findById(req.params.resultId)

    if (!result) {
      return res.status(404).json({ message: "Result not found" })
    }

    await Result.findByIdAndDelete(req.params.resultId)

    res.json({ message: "Deleted successfully" })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
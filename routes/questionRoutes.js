const express = require('express')
const router = express.Router()
const Question = require('../models/Question')

router.post('/', async (req, res) => {
  try {
    const question = new Question(req.body)
    await question.save()
    res.json(question)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/', async (req, res) => {
  try {
    const exam = req.query.exam

    let data

    if (exam) {
      data = await Question.find({
        exam: {
          $regex: new RegExp(`^${exam.trim()}$`, 'i')
        }
      })
    } else {
      data = await Question.find()
    }

    res.json(data)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
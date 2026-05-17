const mongoose = require('mongoose')

const questionSchema = new mongoose.Schema({
  exam: { type: String, required: true },
  question: { type: String, required: true },
  options: { type: [String], required: true },
  correct: { type: Number, required: true }
})

const Question = mongoose.model('Question', questionSchema)

console.log("MODEL CREATED:", Question) 

module.exports = Question
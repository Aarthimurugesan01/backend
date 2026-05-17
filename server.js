const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const dotenv = require('dotenv')
const path = require('path')

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

const authRoutes = require('./routes/authRoutes')
const materialRoutes = require('./routes/materialRoutes')
const resultRoutes = require('./routes/resultRoutes')
const questionRoutes = require('./routes/questionRoutes')
const adminRoutes = require('./routes/adminRoutes')
const profileRoutes = require('./routes/profile')      

app.use('/api/auth', authRoutes)
app.use('/api/materials', materialRoutes)
app.use('/api/results', resultRoutes)
app.use('/api/questions', questionRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/profile', profileRoutes)                

app.use('/uploads', express.static(path.join(__dirname, 'uploads')))


app.get('/', (req, res) => {
  res.json({ message: 'Exam Prep Backend is running!' })
})


const PORT = process.env.PORT || 5000
const MONGO_URI = process.env.MONGO_URI

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB Connected!')
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`)
    })
  })
  .catch((err) => {
    console.log('MongoDB Connection Failed:', err.message)
  })

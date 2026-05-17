const express = require('express')
const router = express.Router()
const Material = require('../models/Material')
const protect = require('../middleware/authMiddleware')

const multer = require('multer')
const path = require('path')

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/')
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname))
  }
})

const upload = multer({ storage })


const isAdmin = (req) => req.user?.role === 'admin'



router.get('/', async (req, res) => {
  try {
    const materials = await Material.find()
      .populate('user', 'name email role')
      .populate('comments.user', 'name')
      .sort({ createdAt: -1 })

    res.json(materials)

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.post('/', protect, upload.single('pdf'), async (req, res) => {
  try {
    const { title, subject, content, examType } = req.body

    if (!title || !subject || !content || !examType) {
      return res.status(400).json({ message: "Missing fields" })
    }

    const pdfUrl = req.file ? `/uploads/${req.file.filename}` : ""

    const material = await Material.create({
      title,
      subject,
      content,
      examType,
      pdfUrl,
      user: req.user.id
    })

    res.status(201).json(material)

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.delete('/:id', protect, async (req, res) => {
  try {
    const material = await Material.findById(req.params.id)

    if (!material) {
      return res.status(404).json({ message: "Not found" })
    }

    const isOwner = material.user.toString() === req.user.id.toString()

    if (!isOwner && !isAdmin(req)) {
      return res.status(403).json({ message: "Not allowed" })
    }

    await material.deleteOne()

    res.json({ message: "Deleted successfully" })

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.post('/:id/like', protect, async (req, res) => {
  try {
    const material = await Material.findById(req.params.id)
    if (!material) return res.status(404).json({ message: "Not found" })

    const userId = req.user.id.toString()

    material.dislikes = material.dislikes.filter(id => id.toString() !== userId)

    const alreadyLiked = material.likes.some(id => id.toString() === userId)
    if (alreadyLiked) {
      
      material.likes = material.likes.filter(id => id.toString() !== userId)
    } else {
      material.likes.push(userId)
    }

    await material.save()
    res.json({ likes: material.likes.length, dislikes: material.dislikes.length })

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})


router.post('/:id/dislike', protect, async (req, res) => {
  try {
    const material = await Material.findById(req.params.id)
    if (!material) return res.status(404).json({ message: "Not found" })

    const userId = req.user.id.toString()

    material.likes = material.likes.filter(id => id.toString() !== userId)

    const alreadyDisliked = material.dislikes.some(id => id.toString() === userId)
    if (alreadyDisliked) {
      material.dislikes = material.dislikes.filter(id => id.toString() !== userId)
    } else {
      material.dislikes.push(userId)
    }

    await material.save()
    res.json({ likes: material.likes.length, dislikes: material.dislikes.length })

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.post('/:id/comment', protect, async (req, res) => {
  try {
    const material = await Material.findById(req.params.id)
    if (!material) return res.status(404).json({ message: "Not found" })

    if (!req.body.text || !req.body.text.trim()) {
      return res.status(400).json({ message: "Comment text required" })
    }

    material.comments.push({
      user: req.user.id,
      text: req.body.text.trim(),
      status: 'pending'
    })

    await material.save()
    res.status(201).json({ message: "Comment submitted for approval" })

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})


router.patch('/:id/comment/:commentId', protect, async (req, res) => {
  try {
    if (!isAdmin(req)) {
      return res.status(403).json({ message: "Admin access required" })
    }

    const material = await Material.findById(req.params.id)
    if (!material) return res.status(404).json({ message: "Not found" })

    const comment = material.comments.id(req.params.commentId)
    if (!comment) return res.status(404).json({ message: "Comment not found" })

    const { status } = req.body
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: "Status must be approved or rejected" })
    }

    comment.status = status
    await material.save()
    res.json({ message: `Comment ${status}` })

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.delete('/:id/comment/:commentId', protect, async (req, res) => {
  try {
    if (!isAdmin(req)) {
      return res.status(403).json({ message: "Admin access required" })
    }
    const material = await Material.findById(req.params.id)
    if (!material) return res.status(404).json({ message: "Not found" })

    material.comments = material.comments.filter(
      c => c._id.toString() !== req.params.commentId
    )
    await material.save()
    res.json({ message: "Comment deleted" })

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.get('/admin/pending-comments', protect, async (req, res) => {
  try {
    if (!isAdmin(req)) {
      return res.status(403).json({ message: "Admin access required" })
    }

    const materials = await Material.find({ 'comments.status': 'pending' })
      .populate('comments.user', 'name')
      .select('title comments')

    const pending = []
    materials.forEach(mat => {
      mat.comments
        .filter(c => c.status === 'pending')
        .forEach(c => {
          pending.push({
            materialId: mat._id,
            materialTitle: mat.title,
            commentId: c._id,
            text: c.text,
            user: c.user,
            createdAt: c.createdAt
          })
        })
    })

    res.json(pending)

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})


module.exports = router
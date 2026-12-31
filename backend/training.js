import express from 'express'
import mongoose from 'mongoose'
import { Member, Training } from './models.js'

const router = express.Router()

// Use the same YYYY-MM-DD format as the date field.
function today() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Colombo' })
}

router.get('/', async (req, res) => {
  const sessions = await Training.find().sort({ date: -1, time: -1 })
  res.json(sessions)
})

function checkSession(req, res, next) {
  const { topic, venue, date, time } = req.body
  if (![topic, venue, date, time].every(value => typeof value === 'string')) {
    return res.status(400).json({ message: 'Complete all four training fields.' })
  }
  next()
}

router.post('/', checkSession, async (req, res) => {
  const { topic, venue, date, time } = req.body
  const session = await Training.create({ topic, venue, date, time })
  res.status(201).json(session)
})

router.put('/:id', checkSession, async (req, res) => {
  const { topic, venue, date, time } = req.body
  const session = await Training.findById(req.params.id)
  if (!session) return res.status(404).json({ message: 'Session not found.' })
  if (session.present && date > today()) {
    return res.status(400).json({ message: 'A session with saved attendance cannot move to a future date.' })
  }
  session.set({ topic, venue, date, time })
  await session.save()
  res.json(session)
})

router.delete('/:id', async (req, res) => {
  const session = await Training.findByIdAndDelete(req.params.id)
  if (!session) return res.status(404).json({ message: 'Session not found.' })
  res.json(session)
})

router.put('/:id/attendance', async (req, res) => {
  const session = await Training.findById(req.params.id)
  if (!session) return res.status(404).json({ message: 'Session not found.' })
  if (session.date > today()) {
    return res.status(400).json({ message: 'Wait until the training date to take attendance.' })
  }

  const { present } = req.body
  if (!Array.isArray(present) || !present.every(id => mongoose.isObjectIdOrHexString(id))) {
    return res.status(400).json({ message: 'Select members from the list.' })
  }
  const count = await Member.countDocuments({ _id: { $in: present } })
  if (count !== present.length) {
    return res.status(400).json({ message: 'A member is missing or listed twice. Refresh the page and try again.' })
  }
  session.present = present
  await session.save()
  res.json(session)
})

export default router

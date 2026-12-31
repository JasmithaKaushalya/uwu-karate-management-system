import express from 'express'
import { Member, Training } from './models.js'

const router = express.Router()

router.get('/', async (req, res) => {
  const members = await Member.find().sort({ name: 1 })
  res.json(members)
})

function checkMember(req, res, next) {
  const { name, studentId, belt } = req.body
  if (typeof name !== 'string' || typeof studentId !== 'string' || typeof belt !== 'string') {
    return res.status(400).json({ message: 'Fill in the name, student number and belt.' })
  }
  next()
}

router.post('/', checkMember, async (req, res) => {
  const { name, studentId, belt } = req.body
  const member = await Member.create({ name, studentId, belt })
  res.status(201).json(member)
})

router.put('/:id', checkMember, async (req, res) => {
  const { name, studentId, belt } = req.body
  const member = await Member.findByIdAndUpdate(req.params.id, { name, studentId, belt },
    { returnDocument: 'after', runValidators: true })
  if (!member) return res.status(404).json({ message: 'Member not found.' })
  res.json(member)
})

router.delete('/:id', async (req, res) => {
  const attended = await Training.exists({ present: req.params.id })
  if (attended) {
    return res.status(409).json({ message: 'This member has attendance records. Keep the member to preserve their history.' })
  }
  const member = await Member.findByIdAndDelete(req.params.id)
  if (!member) return res.status(404).json({ message: 'Member not found.' })
  res.json(member)
})

export default router

import express from 'express'
import mongoose from 'mongoose'
import members from './members.js'
import training from './training.js'
import { Member, Training } from './models.js'

const app = express()
const database = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/uwu_karate'

app.use(express.json({ limit: '32kb' }))
app.use('/api', (req, res, next) => {
  if (!['127.0.0.1', 'localhost'].includes(req.hostname)) {
    return res.status(403).json({ message: 'This app runs on your computer only.' })
  }
  if (req.method !== 'GET' && (!req.is('application/json') || !req.body)) {
    return res.status(415).json({ message: 'Send a JSON request.' })
  }
  next()
})

app.use('/api/members', members)
app.use('/api/training', training)
app.use(express.static('../frontend/dist'))

app.use((err, req, res, next) => {
  if (err.code === 11000) {
    const message = err.keyPattern.studentId
      ? 'That student number is already in use.'
      : 'There is already a session at this date and time.'
    return res.status(409).json({ message })
  }
  if (err.name === 'ValidationError' || err.name === 'CastError' || err.status === 400) {
    return res.status(400).json({ message: 'Check your entries and try again.' })
  }
  if (err.status === 413) return res.status(413).json({ message: 'Request too large.' })
  res.status(500).json({ message: 'Could not access the club records. Check MongoDB.' })
})

try {
  await mongoose.connect(database, { serverSelectionTimeoutMS: 5000 })
  await Member.init()
  await Training.init()
  app.listen(5000, '127.0.0.1', () => console.log('UWU Karate is running at http://127.0.0.1:5000'))
} catch {
  console.error('Could not open the club database. Check that the MongoDB service is running.')
  process.exit(1)
}

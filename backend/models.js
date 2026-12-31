import mongoose from 'mongoose'

const memberSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 70 },
  studentId: {
    type: String, required: true, trim: true, uppercase: true, unique: true,
    match: /^[A-Z0-9]+([/-][A-Z0-9]+)*$/, maxlength: 35
  },
  belt: {
    type: String, required: true,
    enum: ['White', 'Yellow', 'Orange', 'Green', 'Blue', 'Purple', 'Brown', 'Black']
  }
})

function validDate(day) {
  const date = new Date(day)
  return /^\d{4}-\d{2}-\d{2}$/.test(day) && !isNaN(date) && date.toISOString().startsWith(day)
}

const trainingSchema = new mongoose.Schema({
  topic: { type: String, required: true, trim: true, maxlength: 60 },
  venue: { type: String, required: true, trim: true, maxlength: 60 },
  date: { type: String, required: true, validate: validDate },
  time: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  // Missing means the roll hasn't been taken. An empty list means nobody came.
  present: { type: [String], default: undefined }
})

trainingSchema.index({ date: 1, time: 1 }, { unique: true })

export const Member = mongoose.model('Member', memberSchema)
export const Training = mongoose.model('Training', trainingSchema)

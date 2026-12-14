import mongoose from 'mongoose'

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  slug: { type: String, required: true, unique: true },
  url: { type: String, required: true, maxlength: 2048 },
}, { timestamps: true })

export default mongoose.model('Project', projectSchema)

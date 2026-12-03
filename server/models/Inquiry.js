import mongoose from 'mongoose'

const inquirySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
  phone: { type: String, required: true, trim: true, maxlength: 24 },
  services: [{ type: String, required: true, trim: true, maxlength: 120 }],
  message: { type: String, trim: true, maxlength: 2000, default: '' },
  status: { type: String, enum: ['new', 'read'], default: 'new' },
}, { timestamps: true })

inquirySchema.index({ createdAt: -1 })

export default mongoose.model('Inquiry', inquirySchema)

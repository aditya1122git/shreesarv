import mongoose from 'mongoose'
import { applicationReference } from '../utils/identifiers.js'

const applicationSchema = new mongoose.Schema({
  referenceNo: { type: String, default: applicationReference, immutable: true },
  course: { type: String, trim: true, maxlength: 160 },
  specialization: { type: String, trim: true, maxlength: 160 },
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
  phone: { type: String, required: true, trim: true, maxlength: 24 },
  dob: { type: Date, required: true },
  address: { type: String, required: true, trim: true, maxlength: 500 },
  currentLocation: { type: String, required: true, trim: true, maxlength: 120 },
  qualification: { type: String, required: true, trim: true, maxlength: 160 },
  experience: { type: String, required: true, trim: true, maxlength: 100 },
  currentCompany: { type: String, trim: true, maxlength: 160, default: '' },
  linkedin: { type: String, trim: true, maxlength: 300, default: '' },
  portfolio: { type: String, trim: true, maxlength: 300, default: '' },
  coverNote: { type: String, trim: true, maxlength: 2000, default: '' },
  resume: {
    filename: { type: String, required: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true, select: false },
  },
  status: { type: String, enum: ['new', 'reviewed', 'shortlisted', 'rejected'], default: 'new' },
}, { timestamps: true })

applicationSchema.index({ job: 1, email: 1 }, { unique: true })
applicationSchema.index({ createdAt: -1 })
applicationSchema.index({ referenceNo: 1 }, { unique: true, sparse: true })

export default mongoose.model('Application', applicationSchema)

import mongoose from 'mongoose'

const jobSchema = new mongoose.Schema(
  {
    jobId: { type: String, match: /^\d{6}$/, immutable: true },
    qualification: { type: String, trim: true, maxlength: 160, default: '' },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 150 },
    department: { type: String, required: true, trim: true, maxlength: 80 },
    location: { type: String, required: true, trim: true, maxlength: 100 },
    employmentType: { type: String, required: true, enum: ['Full-time', 'Part-time', 'Contract', 'Internship'] },
    workplace: { type: String, required: true, enum: ['On-site', 'Hybrid', 'Remote'] },
    experience: { type: String, required: true, trim: true, maxlength: 80 },
    summary: { type: String, required: true, trim: true, maxlength: 320 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    responsibilities: [{ type: String, trim: true, maxlength: 500 }],
    requirements: [{ type: String, trim: true, maxlength: 500 }],
    skills: [{ type: String, trim: true, maxlength: 80 }],
    applicationEmail: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    deadline: Date,
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    publishedAt: Date,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
  },
  { timestamps: true },
)

jobSchema.index({ status: 1, publishedAt: -1 })
jobSchema.index({ jobId: 1 }, { unique: true, sparse: true })

export default mongoose.model('Job', jobSchema)

import { Router } from 'express'
import path from 'node:path'
import multer from 'multer'
import rateLimit from 'express-rate-limit'
import Job from '../models/Job.js'
import Application from '../models/Application.js'

const router = Router()

const allowedResumeTypes = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => callback(allowedResumeTypes.has(file.mimetype) ? null : new Error('Resume must be a PDF, DOC or DOCX file.'), allowedResumeTypes.has(file.mimetype)),
})

const applicationLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many applications. Please try again later.' } })

function resumeUpload(req, res, next) {
  upload.single('resume')(req, res, (error) => {
    if (!error) return next()
    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'Resume must be 5 MB or smaller.' })
    return res.status(400).json({ message: error.message || 'Unable to upload resume.' })
  })
}

router.get('/', async (req, res, next) => {
  try {
    const jobs = await Job.find({ status: 'published' })
      .select('-createdBy -__v')
      .sort({ publishedAt: -1, createdAt: -1 })
      .lean()
    return res.json({ jobs })
  } catch (error) {
    return next(error)
  }
})

router.get('/:slug', async (req, res, next) => {
  try {
    const job = await Job.findOne({ slug: req.params.slug, status: 'published' })
      .select('-createdBy -__v')
      .lean()

    if (!job) return res.status(404).json({ message: 'Job opening not found' })
    return res.json({ job })
  } catch (error) {
    return next(error)
  }
})

router.post('/:slug/apply', applicationLimiter, resumeUpload, async (req, res, next) => {
  try {
    const body = req.body || {}
    const job = await Job.findOne({ slug: req.params.slug, status: 'published' }).lean()
    if (!job) return res.status(404).json({ message: 'Job opening not found.' })
    if (job.deadline) {
      const deadline = new Date(job.deadline)
      deadline.setHours(23, 59, 59, 999)
      if (deadline < new Date()) return res.status(410).json({ message: 'Applications for this role are closed.' })
    }

    const required = ['name', 'email', 'phone', 'dob', 'address', 'currentLocation', 'qualification', 'experience']
    if (required.some((field) => !String(body[field] || '').trim()) || !req.file || body.consent !== 'true') {
      return res.status(400).json({ message: 'Please complete all required fields.' })
    }

    const email = String(body.email).trim().toLowerCase()
    const phone = String(body.phone).trim()
    const dob = new Date(body.dob)
    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address.' })
    if (!/^[+()\d\s-]{7,24}$/.test(phone)) return res.status(400).json({ message: 'Enter a valid phone number.' })
    if (Number.isNaN(dob.getTime()) || dob >= new Date()) return res.status(400).json({ message: 'Enter a valid date of birth.' })
    const experienceYears = Number(body.experience)
    if (!Number.isInteger(experienceYears) || experienceYears < 0 || experienceYears > 50) return res.status(400).json({ message: 'Experience must be a whole number between 0 and 50 years.' })

    const optionalUrls = ['linkedin', 'portfolio']
    for (const field of optionalUrls) {
      const value = String(body[field] || '').trim()
      if (value && !/^https?:\/\//i.test(value)) return res.status(400).json({ message: `${field === 'linkedin' ? 'LinkedIn' : 'Portfolio'} URL must start with http:// or https://.` })
    }

    if (!String(body.course || '').trim() || !String(body.specialization || '').trim()) return res.status(400).json({ message: 'Please select your course and specialization.' })
    const application = await Application.create({
      job: job._id,
      name: String(body.name).trim(),
      email,
      phone,
      dob,
      address: String(body.address).trim(),
      currentLocation: String(body.currentLocation).trim(),
      qualification: String(body.qualification).trim(),
      course: String(body.course).trim(),
      specialization: String(body.specialization).trim(),
      experience: String(experienceYears),
      currentCompany: String(body.currentCompany || '').trim(),
      linkedin: String(body.linkedin || '').trim(),
      portfolio: String(body.portfolio || '').trim(),
      coverNote: String(body.coverNote || '').trim(),
      resume: {
        filename: path.basename(req.file.originalname).replace(/[^\x20-\x7E]/g, '_').replace(/[\r\n"]/g, ''),
        contentType: req.file.mimetype,
        size: req.file.size,
        data: req.file.buffer,
      },
    })

    return res.status(201).json({ message: 'Application received successfully.', referenceNo: application.referenceNo })
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'You have already applied for this role with this email.' })
    return next(error)
  }
})

export default router

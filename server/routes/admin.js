import { Router } from 'express'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import Admin from '../models/Admin.js'
import Job from '../models/Job.js'
import Inquiry from '../models/Inquiry.js'
import Application from '../models/Application.js'
import { requireAdmin } from '../middleware/auth.js'
import { createJobWithId } from '../utils/identifiers.js'

const router = Router()

const allowedTypes = ['Full-time', 'Part-time', 'Contract', 'Internship']
const allowedWorkplaces = ['On-site', 'Hybrid', 'Remote']

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 120)
}

function cleanList(value, limit = 20) {
  if (!Array.isArray(value)) return []
  return value.map((item) => String(item).trim()).filter(Boolean).slice(0, limit)
}

function validateJob(body) {
  const required = ['title', 'department', 'location', 'employmentType', 'workplace', 'experience', 'summary', 'description', 'applicationEmail']
  if (required.some((field) => !String(body[field] || '').trim())) return 'Please complete all required fields'
  if (!allowedTypes.includes(body.employmentType)) return 'Invalid employment type'
  if (!allowedWorkplaces.includes(body.workplace)) return 'Invalid workplace type'
  if (!String(body.applicationEmail).includes('@')) return 'A valid application email is required'
  return null
}

async function uniqueSlug(title, currentId) {
  const base = slugify(title) || 'job-opening'
  let slug = base
  let suffix = 2
  while (await Job.exists({ slug, ...(currentId ? { _id: { $ne: currentId } } : {}) })) {
    slug = `${base}-${suffix}`
    suffix += 1
  }
  return slug
}

function jobPayload(body) {
  const status = body.status === 'published' ? 'published' : 'draft'
  return {
    title: String(body.title).trim(),
    qualification: String(body.qualification || '').trim(),
    department: String(body.department).trim(),
    location: String(body.location).trim(),
    employmentType: body.employmentType,
    workplace: body.workplace,
    experience: String(body.experience).trim(),
    summary: String(body.summary).trim(),
    description: String(body.description).trim(),
    responsibilities: cleanList(body.responsibilities),
    requirements: cleanList(body.requirements),
    skills: cleanList(body.skills),
    applicationEmail: String(body.applicationEmail).trim().toLowerCase(),
    deadline: body.deadline ? new Date(body.deadline) : null,
    status,
  }
}

router.use(requireAdmin)

router.get('/overview', async (req, res, next) => {
  try {
    const [admin, administratorCount, jobCount, publishedJobCount] = await Promise.all([
      Admin.findById(req.adminId).lean(),
      Admin.countDocuments(),
      Job.countDocuments(),
      Job.countDocuments({ status: 'published' }),
    ])

    return res.json({
      profile: {
        name: admin?.name || 'Administrator',
        email: admin?.email || '',
        lastLoginAt: admin?.lastLoginAt || null,
      },
      stats: {
        services: 13,
        administrators: administratorCount,
        database: mongoose.connection.readyState === 1 ? 'Connected' : 'Unavailable',
        environment: process.env.NODE_ENV || 'development',
        jobs: jobCount,
        publishedJobs: publishedJobCount,
      },
    })
  } catch (error) {
    return next(error)
  }
})

router.get('/jobs', async (req, res, next) => {
  try {
    const [jobs, applicationCounts] = await Promise.all([
      Job.find().sort({ updatedAt: -1 }).lean(),
      Application.aggregate([{ $group: { _id: '$job', count: { $sum: 1 } } }]),
    ])
    const countMap = new Map(applicationCounts.map((item) => [String(item._id), item.count]))
    return res.json({ jobs: jobs.map((job) => ({ ...job, applicationCount: countMap.get(String(job._id)) || 0 })) })
  } catch (error) {
    return next(error)
  }
})

router.get('/jobs/:id/applications', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid job id' })
    const [job, applications] = await Promise.all([
      Job.findById(req.params.id).lean(),
      Application.find({ job: req.params.id }).select('-resume.data').sort({ createdAt: -1 }).lean(),
    ])
    if (!job) return res.status(404).json({ message: 'Job opening not found' })
    return res.json({ job, applications })
  } catch (error) {
    return next(error)
  }
})

router.patch('/applications/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid application id' })
    const allowedStatuses = ['new', 'reviewed', 'shortlisted', 'rejected']
    if (!allowedStatuses.includes(req.body.status)) return res.status(400).json({ message: 'Invalid application status' })
    const application = await Application.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }).select('-resume.data')
    if (!application) return res.status(404).json({ message: 'Application not found' })
    return res.json({ application })
  } catch (error) {
    return next(error)
  }
})

router.get('/applications/:id/resume', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid application id' })
    const application = await Application.findById(req.params.id).select('+resume.data')
    if (!application) return res.status(404).json({ message: 'Application not found' })
    res.setHeader('Content-Type', application.resume.contentType)
    res.setHeader('Content-Disposition', `attachment; filename="${application.resume.filename.replace(/["\\]/g, '')}"`)
    return res.send(application.resume.data)
  } catch (error) {
    return next(error)
  }
})

router.get('/inquiries', async (req, res, next) => {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 }).lean()
    return res.json({ inquiries })
  } catch (error) {
    return next(error)
  }
})

router.get('/inquiries/unread-count', async (req, res, next) => {
  try {
    const unreadCount = await Inquiry.countDocuments({ status: 'new' })
    return res.json({ unreadCount })
  } catch (error) {
    return next(error)
  }
})

router.patch('/inquiries/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid inquiry id' })
    const status = req.body.status === 'read' ? 'read' : 'new'
    const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, { status }, { new: true })
    if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' })
    return res.json({ inquiry })
  } catch (error) {
    return next(error)
  }
})

router.patch('/profile', async (req, res, next) => {
  try {
    const action = req.body.action === 'password' ? 'password' : 'details'
    const admin = await Admin.findById(req.adminId).select('+passwordHash')
    if (!admin) return res.status(404).json({ message: 'Administrator not found.' })

    if (action === 'password') {
      const currentPassword = String(req.body.currentPassword || '')
      const newPassword = String(req.body.newPassword || '')
      if (!currentPassword || newPassword.length < 12 || newPassword.length > 128) return res.status(400).json({ message: 'Current password and a 12–128 character new password are required.' })
      if (!(await bcrypt.compare(currentPassword, admin.passwordHash))) return res.status(401).json({ message: 'Current password is incorrect.' })
      admin.passwordHash = await bcrypt.hash(newPassword, 12)
    } else {
      const name = String(req.body.name || '').trim()
      const email = String(req.body.email || '').trim().toLowerCase()
      if (!name || !email) return res.status(400).json({ message: 'Name and email are required.' })
      if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address.' })

      if (email !== admin.email) {
        const currentPassword = String(req.body.currentPassword || '')
        if (!currentPassword || !(await bcrypt.compare(currentPassword, admin.passwordHash))) return res.status(401).json({ message: 'Enter the correct password to update your email.' })
      }

      admin.name = name
      admin.email = email
    }

    await admin.save()

    return res.json({ admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role } })
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'This email address is already in use.' })
    return next(error)
  }
})

router.post('/jobs', async (req, res, next) => {
  try {
    const validationError = validateJob(req.body)
    if (validationError) return res.status(400).json({ message: validationError })

    const payload = jobPayload(req.body)
    const job = await createJobWithId(Job, {
      ...payload,
      slug: await uniqueSlug(payload.title),
      createdBy: req.adminId,
      publishedAt: payload.status === 'published' ? new Date() : null,
    })
    return res.status(201).json({ job })
  } catch (error) {
    return next(error)
  }
})

router.put('/jobs/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid job id' })
    const validationError = validateJob(req.body)
    if (validationError) return res.status(400).json({ message: validationError })

    const existing = await Job.findById(req.params.id)
    if (!existing) return res.status(404).json({ message: 'Job opening not found' })

    const payload = jobPayload(req.body)
    Object.assign(existing, payload, {
      slug: existing.title === payload.title ? existing.slug : await uniqueSlug(payload.title, existing.id),
      publishedAt: payload.status === 'published' ? (existing.publishedAt || new Date()) : null,
    })
    await existing.save()
    return res.json({ job: existing })
  } catch (error) {
    return next(error)
  }
})

router.delete('/jobs/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid job id' })
    const job = await Job.findByIdAndDelete(req.params.id)
    if (!job) return res.status(404).json({ message: 'Job opening not found' })
    await Application.deleteMany({ job: job._id })
    return res.status(204).end()
  } catch (error) {
    return next(error)
  }
})

export default router

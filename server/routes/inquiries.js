import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import Inquiry from '../models/Inquiry.js'

const router = Router()

const allowedServices = [
  'Custom Software Development',
  'Website Development & Management',
  'Web & Mobile App Development',
  'AI & Automation',
  'Social Media & Digital Communication',
  'Government IT & e-Governance',
  'Software Maintenance & Support',
  'Database, Cloud & Infrastructure',
  'Data Analytics & Business Intelligence',
  'Cybersecurity & Quality Assurance',
  'IT Consultancy & Digital Transformation',
  'Dashboard',
  'Watch Tower',
]

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again shortly.' },
})

router.post('/', submitLimiter, async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim()
    const email = String(req.body.email || '').trim().toLowerCase()
    const phone = String(req.body.phone || '').trim()
    const message = String(req.body.message || '').trim()
    const services = Array.isArray(req.body.services)
      ? [...new Set(req.body.services.map((item) => String(item).trim()))]
      : []

    if (!name || !email || !phone || services.length === 0) {
      return res.status(400).json({ message: 'Please complete all required fields.' })
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address.' })
    if (!/^[+()\d\s-]{7,24}$/.test(phone)) return res.status(400).json({ message: 'Enter a valid phone number.' })
    if (services.some((service) => !allowedServices.includes(service))) return res.status(400).json({ message: 'Select a valid service.' })

    await Inquiry.create({ name, email, phone, services, message })
    return res.status(201).json({ message: 'Project request received.' })
  } catch (error) {
    return next(error)
  }
})

export default router

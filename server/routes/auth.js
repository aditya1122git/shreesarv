import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { rateLimit } from 'express-rate-limit'
import Admin from '../models/Admin.js'
import {
  clearSessionCookie,
  createSessionToken,
  requireAdmin,
  setSessionCookie,
} from '../middleware/auth.js'

const router = Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again later.' },
})

router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = String(req.body.password || '')

    if (!email || !password || password.length > 128) {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    const admin = await Admin.findOne({ email }).select('+passwordHash')
    const passwordMatches = admin
      ? await bcrypt.compare(password, admin.passwordHash)
      : await bcrypt.compare(password, '$2b$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidi')

    if (!admin || !passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    admin.lastLoginAt = new Date()
    await admin.save()

    setSessionCookie(res, createSessionToken(admin))
    return res.json({
      admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role },
    })
  } catch (error) {
    return next(error)
  }
})

router.get('/me', requireAdmin, async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.adminId).lean()

    if (!admin) {
      clearSessionCookie(res)
      return res.status(401).json({ message: 'Administrator not found' })
    }

    return res.json({
      admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
    })
  } catch (error) {
    return next(error)
  }
})

router.post('/logout', requireAdmin, (req, res) => {
  clearSessionCookie(res)
  res.status(204).end()
})

export default router

import { Router } from 'express'
import mongoose from 'mongoose'
import Project from '../models/Project.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()
router.get('/', async (req, res, next) => {
  try { return res.json({ projects: await Project.find().select('name url').sort({ name: 1 }).lean() }) }
  catch (error) { return next(error) }
})
router.get('/manage', requireAdmin, async (req, res, next) => {
  try { return res.json({ projects: await Project.find().sort({ createdAt: -1 }).lean() }) }
  catch (error) { return next(error) }
})
router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim()
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    let target
    try { target = new URL(String(req.body.url || '')) } catch { return res.status(400).json({ message: 'Enter a valid project URL.' }) }
    if (!name || name.length > 80 || !slug) return res.status(400).json({ message: 'Enter a valid project name.' })
    if (!['http:', 'https:'].includes(target.protocol) || target.username || target.password || target.href.length > 2048) return res.status(400).json({ message: 'Use an HTTP or HTTPS URL without credentials.' })
    const project = await Project.create({ name, slug, url: target.href })
    return res.status(201).json({ project })
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'A project with this name already exists.' })
    return next(error)
  }
})
router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid project.' })
    if (!await Project.findByIdAndDelete(req.params.id)) return res.status(404).json({ message: 'Project not found.' })
    return res.json({ message: 'Project removed.' })
  } catch (error) { return next(error) }
})
export default router

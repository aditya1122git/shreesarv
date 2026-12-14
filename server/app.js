import path from 'node:path'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import express from 'express'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import authRoutes from './routes/auth.js'
import adminRoutes from './routes/admin.js'
import jobRoutes from './routes/jobs.js'
import inquiryRoutes from './routes/inquiries.js'
import projectRoutes from './routes/projects.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const clientDist = path.resolve(__dirname, '../dist')

export function createApp() {
  const app = express()

  if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1)
  }

  app.disable('x-powered-by')
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://cdnjs.cloudflare.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'https://cdnjs.cloudflare.com', 'data:'],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
      },
    },
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }))
  app.use(express.json({ limit: '20kb' }))
  app.use(cookieParser())

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' })
  })
  app.use('/api/auth', authRoutes)
  app.use('/api/jobs', jobRoutes)
  app.use('/api/inquiries', inquiryRoutes)
  app.use('/api/admin', adminRoutes)
  app.use('/api/projects', projectRoutes)

  if (existsSync(clientDist)) {
    app.use(express.static(clientDist, { index: false, maxAge: '1h' }))
    app.get(/.*/, (req, res) => res.sendFile(path.join(clientDist, 'index.html')))
  }

  app.use((error, req, res, next) => {
    if (res.headersSent) {
      return next(error)
    }

    console.error(error)
    return res.status(500).json({ message: 'Internal server error' })
  })

  return app
}

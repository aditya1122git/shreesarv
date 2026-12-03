import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { createInterface } from 'node:readline'
import Admin from '../models/Admin.js'
import { connectDatabase, disconnectDatabase } from '../config/database.js'

async function readCredentials() {
  const reader = createInterface({ input: process.stdin, terminal: false })

  for await (const line of reader) {
    reader.close()
    if (line.trim()) return JSON.parse(line)
  }

  throw new Error('Admin credentials must be supplied as JSON through standard input')
}

const credentials = await readCredentials()
const email = String(credentials.email || '').trim().toLowerCase()
const password = String(credentials.password || '')
const name = String(credentials.name || 'Shreesarv Admin').trim()

if (!email || !email.includes('@')) throw new Error('A valid admin email is required')
if (password.length < 12 || password.length > 128) {
  throw new Error('Admin password must contain between 12 and 128 characters')
}

try {
  await connectDatabase()
  const passwordHash = await bcrypt.hash(password, 12)

  await Admin.findOneAndUpdate(
    { email },
    { $set: { email, name, passwordHash, role: 'admin' } },
    { upsert: true, returnDocument: 'after', runValidators: true },
  )

  console.log(`Administrator ${email} seeded successfully. Only the bcrypt hash was stored.`)
} finally {
  await disconnectDatabase()
}

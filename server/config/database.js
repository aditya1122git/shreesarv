import mongoose from 'mongoose'

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI

  if (!uri) {
    throw new Error('MONGODB_URI is required')
  }

  mongoose.set('sanitizeFilter', true)
  console.log('⏳ Connecting to MongoDB Atlas...')
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  })
  console.log(`✅ MongoDB Atlas connected: ${mongoose.connection.name}`)
}

export async function disconnectDatabase() {
  await mongoose.disconnect()
}

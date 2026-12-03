import 'dotenv/config'
import { createApp } from './app.js'
import { connectDatabase, disconnectDatabase } from './config/database.js'

const port = Number(process.env.PORT) || 5000

async function start() {
  await connectDatabase()
  const app = createApp()
  const server = app.listen(port, () => {
    console.log(`✅ Express server running: http://127.0.0.1:${port}`)
  })

  async function shutdown() {
    server.close(async () => {
      await disconnectDatabase()
      process.exit(0)
    })
  }

  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

start().catch((error) => {
  console.error('❌ Server startup failed:', error.message)
  process.exit(1)
})

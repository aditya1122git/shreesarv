import { randomInt, randomUUID } from 'node:crypto'
export async function createJobWithId(Model, payload) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    try { return await Model.create({ ...payload, jobId: String(randomInt(100000, 1000000)) }) }
    catch (error) { if (error.code !== 11000 || !error.keyPattern?.jobId) throw error }
  }
  throw new Error('Unable to allocate a job ID. Please try again.')
}
export const applicationReference = () => `APP-${randomUUID().toUpperCase()}`

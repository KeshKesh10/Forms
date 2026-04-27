const { createApp } = require('./app')
const { createBaseClient, createDocumentClient, ensureTableExists } = require('./db')
const { createRegistrationRepository } = require('./registrationRepository')

const PORT = Number(process.env.PORT || 3001)
const DB_INIT_TIMEOUT_MS = Number(process.env.DB_INIT_TIMEOUT_MS || 3000)

function withTimeout(promise, timeoutMs, label) {
  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      const error = new Error(`${label} timed out after ${timeoutMs}ms`)
      error.name = 'DbInitTimeoutError'
      reject(error)
    }, timeoutMs)

    promise
      .then((result) => {
        clearTimeout(timeoutId)
        resolve(result)
      })
      .catch((error) => {
        clearTimeout(timeoutId)
        reject(error)
      })
  })
}

async function startServer() {
  const baseClient = createBaseClient()

  try {
    await withTimeout(ensureTableExists(baseClient), DB_INIT_TIMEOUT_MS, 'ensureTableExists')
  } catch (error) {
    console.warn('[startup] DynamoDB init failed, API will continue with repository fallback:', error.message)
  }

  const client = createDocumentClient(baseClient)
  const repository = createRegistrationRepository(client)
  const app = createApp({ repository })

  app.listen(PORT, () => {
    console.log(`API listening on port ${PORT}`)
  })
}

startServer().catch((error) => {
  console.error('Failed to start API', error)
  process.exit(1)
})
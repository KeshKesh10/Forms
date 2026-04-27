const express = require('express')
const cors = require('cors')
const { validateRegistration } = require('./validation')

function createApp({ repository }) {
  const app = express()

  app.use(cors())
  app.use(express.json())

  app.get('/health', (_request, response) => {
    response.json({ ok: true })
  })

  app.get('/api/signups', async (request, response) => {
    try {
      const records = await repository.list(request.query.category)
      response.json(records)
    } catch (error) {
      response.status(500).json({ message: 'Unable to load signups' })
    }
  })

  app.post('/api/signups', async (request, response) => {
    const errors = validateRegistration(request.body)

    if (Object.keys(errors).length > 0) {
      response.status(400).json({ message: 'Validation failed', errors })
      return
    }

    const payload = {
      ...request.body,
      phone: request.body.phone.replace(/\D/g, ''),
    }

    try {
      await new Promise((resolve) => setTimeout(resolve, 5000))
      const created = await repository.create(payload)
      response.status(201).json(created)
    } catch (error) {
      response.status(500).json({ message: 'Unable to save signup' })
    }
  })

  return app
}

module.exports = {
  createApp,
}
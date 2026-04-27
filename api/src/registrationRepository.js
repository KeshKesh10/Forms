const { randomUUID } = require('node:crypto')
const { PutCommand, QueryCommand, ScanCommand } = require('@aws-sdk/lib-dynamodb')
const { CATEGORY_INDEX, TABLE_NAME } = require('./db')

const DB_OPERATION_TIMEOUT_MS = Number(process.env.DB_OPERATION_TIMEOUT_MS || 3000)

function withTimeout(promise, timeoutMs, label) {
  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      const error = new Error(`${label} timed out after ${timeoutMs}ms`)
      error.name = 'DbTimeoutError'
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

function sortByCreatedAtDesc(items) {
  return [...items].sort((left, right) => right.createdAt.localeCompare(left.createdAt))
}

function createRegistrationRepository(client) {
  const fallbackStore = []

  async function runWithFallback(label, operation, fallback) {
    try {
      return await withTimeout(operation(), DB_OPERATION_TIMEOUT_MS, label)
    } catch (error) {
      console.warn(`[repository] ${label} failed, using in-memory fallback:`, error.message)
      return fallback()
    }
  }

  return {
    async list(category) {
      if (category && category !== 'All') {
        return runWithFallback(
          'Query signups by category',
          async () => {
            const result = await client.send(
              new QueryCommand({
                TableName: TABLE_NAME,
                IndexName: CATEGORY_INDEX,
                KeyConditionExpression: 'category = :category',
                ExpressionAttributeValues: {
                  ':category': category,
                },
              }),
            )

            return sortByCreatedAtDesc(result.Items || [])
          },
          () => sortByCreatedAtDesc(fallbackStore.filter((item) => item.category === category)),
        )
      }

      return runWithFallback(
        'Scan signups',
        async () => {
          const result = await client.send(new ScanCommand({ TableName: TABLE_NAME }))
          return sortByCreatedAtDesc(result.Items || [])
        },
        () => sortByCreatedAtDesc(fallbackStore),
      )
    },

    async create(input) {
      const item = {
        id: randomUUID(),
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        phone: input.phone.trim(),
        category: input.category,
        createdAt: new Date().toISOString(),
      }

      await runWithFallback(
        'Put signup',
        () =>
          client.send(
            new PutCommand({
              TableName: TABLE_NAME,
              Item: item,
            }),
          ),
        () => {
          fallbackStore.push(item)
        },
      )

      return item
    },
  }
}

module.exports = {
  createRegistrationRepository,
}
const { DynamoDBClient, CreateTableCommand, DescribeTableCommand } = require('@aws-sdk/client-dynamodb')
const { DynamoDBDocumentClient } = require('@aws-sdk/lib-dynamodb')

const REGION = process.env.AWS_REGION || 'us-east-1'
const ENDPOINT = process.env.DYNAMODB_ENDPOINT || 'http://dynamodb:8000'
const TABLE_NAME = process.env.TABLE_NAME || 'signups'
const CATEGORY_INDEX = 'category-index'

function createBaseClient() {
  return new DynamoDBClient({
    region: REGION,
    endpoint: ENDPOINT,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'local',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'local',
    },
  })
}

function createDocumentClient(baseClient) {
  const client = baseClient || createBaseClient()

  return DynamoDBDocumentClient.from(client, {
    marshallOptions: {
      removeUndefinedValues: true,
    },
  })
}

async function ensureTableExists(client) {
  try {
    await client.send(new DescribeTableCommand({ TableName: TABLE_NAME }))
    return
  } catch (error) {
    if (error.name !== 'ResourceNotFoundException') {
      throw error
    }
  }

  await client.send(
    new CreateTableCommand({
      TableName: TABLE_NAME,
      BillingMode: 'PAY_PER_REQUEST',
      AttributeDefinitions: [
        { AttributeName: 'id', AttributeType: 'S' },
        { AttributeName: 'category', AttributeType: 'S' },
      ],
      KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
      GlobalSecondaryIndexes: [
        {
          IndexName: CATEGORY_INDEX,
          KeySchema: [{ AttributeName: 'category', KeyType: 'HASH' }],
          Projection: { ProjectionType: 'ALL' },
        },
      ],
    }),
  )
}

module.exports = {
  CATEGORY_INDEX,
  TABLE_NAME,
  createBaseClient,
  createDocumentClient,
  ensureTableExists,
}
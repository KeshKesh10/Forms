const { PutCommand, QueryCommand, ScanCommand } = require('@aws-sdk/lib-dynamodb')
const { createRegistrationRepository } = require('./registrationRepository')

describe('createRegistrationRepository', () => {
  it('queries the category index when a category filter is provided', async () => {
    const client = {
      send: vi.fn().mockResolvedValue({ Items: [{ id: '1', category: 'Colors', createdAt: '2026-04-25T00:00:00.000Z' }] }),
    }

    const repository = createRegistrationRepository(client)
    const items = await repository.list('Colors')

    expect(items).toHaveLength(1)
    expect(client.send).toHaveBeenCalledTimes(1)
    expect(client.send.mock.calls[0][0]).toBeInstanceOf(QueryCommand)
  })

  it('scans the table when no category filter is provided', async () => {
    const client = {
      send: vi.fn().mockResolvedValue({ Items: [] }),
    }

    const repository = createRegistrationRepository(client)
    await repository.list()

    expect(client.send.mock.calls[0][0]).toBeInstanceOf(ScanCommand)
  })

  it('writes a normalized record for a new signup', async () => {
    const client = {
      send: vi.fn().mockResolvedValue({}),
    }

    const repository = createRegistrationRepository(client)
    const item = await repository.create({
      name: ' Sam ',
      email: 'SAM@EXAMPLE.COM ',
      phone: '5551234567',
      category: 'College',
    })

    expect(item.name).toBe('Sam')
    expect(item.email).toBe('sam@example.com')
    expect(item.category).toBe('College')
    expect(client.send.mock.calls[0][0]).toBeInstanceOf(PutCommand)
  })
})
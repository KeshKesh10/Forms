const request = require('supertest')
const { createApp } = require('./app')

describe('createApp', () => {
  it('returns signups from the repository', async () => {
    const repository = {
      list: vi.fn().mockResolvedValue([{ id: '1', category: 'Colors' }]),
      create: vi.fn(),
    }

    const app = createApp({ repository })
    const response = await request(app).get('/api/signups?category=Colors')

    expect(response.statusCode).toBe(200)
    expect(response.body).toEqual([{ id: '1', category: 'Colors' }])
    expect(repository.list).toHaveBeenCalledWith('Colors')
  })

  it('rejects invalid submissions before saving', async () => {
    const repository = {
      list: vi.fn(),
      create: vi.fn(),
    }

    const app = createApp({ repository })
    const response = await request(app).post('/api/signups').send({
      name: '',
      email: 'bad',
      phone: '123',
      category: '',
    })

    expect(response.statusCode).toBe(400)
    expect(response.body.errors).toEqual({
      name: 'Name Required',
      email: 'Invalid Email',
      phone: '10-digit Phone Required',
      category: 'Category Required',
    })
    expect(repository.create).not.toHaveBeenCalled()
  })

  it('saves valid submissions', async () => {
    const repository = {
      list: vi.fn(),
      create: vi.fn().mockResolvedValue({ id: '1', name: 'Sam' }),
    }

    const app = createApp({ repository })
    const response = await request(app).post('/api/signups').send({
      name: 'Sam',
      email: 'sam@example.com',
      phone: '(555) 123-4567',
      category: 'Colors',
    })

    expect(response.statusCode).toBe(201)
    expect(repository.create).toHaveBeenCalledWith({
      name: 'Sam',
      email: 'sam@example.com',
      phone: '5551234567',
      category: 'Colors',
    })
    expect(response.body).toEqual({ id: '1', name: 'Sam' })
  }, 7000)
})
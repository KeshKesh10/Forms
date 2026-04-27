const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

async function handleResponse(response) {
  if (!response.ok) {
    let payload = null

    try {
      payload = await response.json()
    } catch {
      payload = null
    }

    const error = new Error(payload?.message || 'Request failed')
    error.status = response.status
    error.details = payload
    throw error
  }

  return response.json()
}

export async function fetchSignups(category = 'All') {
  const url = new URL('/api/signups', API_BASE_URL)

  if (category && category !== 'All') {
    url.searchParams.set('category', category)
  }

  const response = await fetch(url)
  return handleResponse(response)
}

export async function createSignup(payload) {
  const response = await fetch(new URL('/api/signups', API_BASE_URL), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  return handleResponse(response)
}
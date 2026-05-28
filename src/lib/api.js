const JSON_HEADERS = {
  'Content-Type': 'application/json',
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '')

function buildApiUrl(path) {
  if (API_BASE_URL) return `${API_BASE_URL}/api${path}`
  return `/api${path}`
}

async function request(path, options = {}) {
  const response = await fetch(buildApiUrl(path), {
    ...options,
    headers: {
      ...JSON_HEADERS,
      ...(options.headers || {}),
    },
  })

  if (!response.ok) {
    const message = await response.text()
    throw new Error(message || 'Request failed')
  }

  return response.json()
}

export function getAppData() {
  return request('/data')
}

export function createRestaurant(restaurant) {
  return request('/restaurants', {
    method: 'POST',
    body: JSON.stringify(restaurant),
  })
}

export function updateRestaurant(restaurant) {
  return request(`/restaurants/${restaurant.id}`, {
    method: 'PUT',
    body: JSON.stringify(restaurant),
  })
}

export function deleteRestaurant(id) {
  return request(`/restaurants/${id}`, {
    method: 'DELETE',
  })
}

export function saveGroup(group) {
  return request(group.id ? `/groups/${group.id}` : '/groups', {
    method: group.id ? 'PUT' : 'POST',
    body: JSON.stringify(group),
  })
}

export function deleteGroup(id) {
  return request(`/groups/${id}`, {
    method: 'DELETE',
  })
}

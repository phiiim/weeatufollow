import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SAMPLE_RESTAURANTS } from './src/data.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const DB_FILE = path.join(__dirname, 'db.json')
const PORT = 3001

function seedData() {
  return {
    restaurants: SAMPLE_RESTAURANTS.map((restaurant) => ({ ...restaurant, group: null })),
    groups: [],
  }
}

async function loadDb() {
  try {
    const raw = await fs.readFile(DB_FILE, 'utf8')
    return JSON.parse(raw)
  } catch {
    const data = seedData()
    await saveDb(data)
    return data
  }
}

async function saveDb(data) {
  await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2))
}

function json(response, statusCode, payload) {
  response.writeHead(statusCode, { 'Content-Type': 'application/json' })
  response.end(JSON.stringify(payload))
}

function text(response, statusCode, message) {
  response.writeHead(statusCode, { 'Content-Type': 'text/plain' })
  response.end(message)
}

function getNextId(items) {
  return items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
}

async function readBody(request) {
  const chunks = []
  for await (const chunk of request) chunks.push(chunk)
  const body = Buffer.concat(chunks).toString('utf8')
  return body ? JSON.parse(body) : {}
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host}`)
    const method = request.method || 'GET'
    const db = await loadDb()

    if (url.pathname === '/api/data' && method === 'GET') {
      json(response, 200, db)
      return
    }

    if (url.pathname === '/api/restaurants' && method === 'POST') {
      const body = await readBody(request)
      const restaurant = {
        ...body,
        id: body.id || getNextId(db.restaurants),
      }
      db.restaurants.unshift(restaurant)
      await saveDb(db)
      json(response, 201, restaurant)
      return
    }

    if (url.pathname.startsWith('/api/restaurants/') && method === 'PUT') {
      const id = url.pathname.split('/').pop()
      const body = await readBody(request)
      const updated = { ...body, id: Number.isNaN(Number(id)) ? id : Number(id) }
      db.restaurants = db.restaurants.map((restaurant) => (
        String(restaurant.id) === String(id) ? updated : restaurant
      ))
      await saveDb(db)
      json(response, 200, updated)
      return
    }

    if (url.pathname.startsWith('/api/restaurants/') && method === 'DELETE') {
      const id = url.pathname.split('/').pop()
      db.restaurants = db.restaurants.filter((restaurant) => String(restaurant.id) !== String(id))
      await saveDb(db)
      json(response, 200, { ok: true })
      return
    }

    if (url.pathname === '/api/groups' && method === 'POST') {
      const body = await readBody(request)
      const group = {
        ...body,
        id: body.id || `group-${getNextId(db.groups)}`,
      }
      db.groups = db.groups.filter((entry) => String(entry.id) !== String(group.id))
      db.groups.push(group)
      await saveDb(db)
      json(response, 201, group)
      return
    }

    if (url.pathname.startsWith('/api/groups/') && method === 'PUT') {
      const id = url.pathname.split('/').pop()
      const body = await readBody(request)
      const updated = { ...body, id }
      db.groups = db.groups.map((group) => (String(group.id) === String(id) ? updated : group))
      await saveDb(db)
      json(response, 200, updated)
      return
    }

    if (url.pathname.startsWith('/api/groups/') && method === 'DELETE') {
      const id = url.pathname.split('/').pop()
      db.groups = db.groups.filter((group) => String(group.id) !== String(id))
      db.restaurants = db.restaurants.map((restaurant) => (
        String(restaurant.group) === String(id) ? { ...restaurant, group: null } : restaurant
      ))
      await saveDb(db)
      json(response, 200, { ok: true })
      return
    }

    text(response, 404, 'Not found')
  } catch (error) {
    console.error(error)
    text(response, 500, 'Server error')
  }
})

server.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`)
})

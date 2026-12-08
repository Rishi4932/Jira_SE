import 'dotenv/config'
import express from 'express'
import { MongoClient } from 'mongodb'
import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'

const scrypt = promisify(scryptCallback)
const app = express()
const port = Number(process.env.PORT) || 3001
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017'
const databaseName = process.env.MONGODB_DB || 'Jira_SE'
const accountsCollection = process.env.MONGODB_ACCOUNTS_COLLECTION || 'Login_Det'
const attemptsCollection = process.env.MONGODB_ATTEMPTS_COLLECTION || 'attempts'
const sessionSecret = process.env.SESSION_SECRET || randomBytes(32).toString('hex')
const sessionCookie = 'arcadia_session'
const sessionDurationSeconds = 7 * 24 * 60 * 60
const client = new MongoClient(mongoUri)
const appDirectory = path.dirname(fileURLToPath(import.meta.url))
const distDirectory = path.resolve(appDirectory, '../dist')
let database
let connectionPromise

app.use(express.json({ limit: '32kb' }))

async function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const hash = await scrypt(password, salt, 64)
  return { salt, passwordHash: hash.toString('hex') }
}

function createSessionToken(account) {
  const payload = Buffer.from(JSON.stringify({
    email: account.email,
    name: account.name,
    expiresAt: Date.now() + sessionDurationSeconds * 1000,
  })).toString('base64url')
  const signature = createHmac('sha256', sessionSecret).update(payload).digest('base64url')
  return `${payload}.${signature}`
}

function getSessionUser(request) {
  const cookie = request.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${sessionCookie}=`))
  const token = cookie?.slice(sessionCookie.length + 1)
  if (!token) return null

  const [payload, signature] = token.split('.')
  if (!payload || !signature) return null

  const expected = createHmac('sha256', sessionSecret).update(payload).digest()
  const supplied = Buffer.from(signature, 'base64url')
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null

  try {
    const user = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    return user.expiresAt > Date.now() ? { email: user.email, name: user.name } : null
  } catch {
    return null
  }
}

function setSessionCookie(response, account) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  response.setHeader('Set-Cookie', `${sessionCookie}=${createSessionToken(account)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${sessionDurationSeconds}${secure}`)
}

function requireAuth(request, response, next) {
  const user = getSessionUser(request)
  if (!user) return response.status(401).json({ error: 'Please sign in to continue.' })
  request.user = user
  return next()
}

async function getDatabase() {
  if (!connectionPromise) {
    connectionPromise = client.connect()
      .then(() => {
        database = client.db(databaseName)
        return database
      })
      .catch((error) => {
        connectionPromise = undefined
        throw error
      })
  }

  return connectionPromise
}

app.get('/api/health', async (_request, response) => {
  try {
    const db = await getDatabase()
    await db.command({ ping: 1 })
    return response.json({ api: 'ok', database: 'connected', databaseName })
  } catch {
    return response.status(503).json({ api: 'ok', database: 'unavailable' })
  }
})

app.get('/api/auth/me', (request, response) => {
  const user = getSessionUser(request)
  if (!user) return response.status(401).json({ error: 'Not signed in.' })
  return response.json({ user })
})

app.post('/api/auth/signup', async (request, response) => {
  const name = typeof request.body?.name === 'string' ? request.body.name.trim() : ''
  const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : ''
  const password = typeof request.body?.password === 'string' ? request.body.password : ''

  if (!name || name.length > 100 || !email.includes('@') || email.length > 254 || password.length < 8 || password.length > 256) {
    return response.status(400).json({ error: 'Enter a name, valid email, and password between 8 and 256 characters.' })
  }

  try {
    const db = await getDatabase()
    const accounts = db.collection(accountsCollection)
    await accounts.createIndex({ email: 1 }, { unique: true })
    const credentials = await hashPassword(password)
    const account = { name, email, ...credentials, createdAt: new Date() }
    await accounts.insertOne(account)
    setSessionCookie(response, account)
    return response.status(201).json({ user: { name, email } })
  } catch (error) {
    if (error.code === 11000) return response.status(409).json({ error: 'An account with this email already exists.' })
    return response.status(503).json({ error: 'Could not create the account. Check the database connection and try again.' })
  }
})

app.post('/api/auth/login', async (request, response) => {
  const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : ''
  const password = typeof request.body?.password === 'string' ? request.body.password : ''
  if (!email || !password) return response.status(400).json({ error: 'Enter your email and password.' })

  try {
    const db = await getDatabase()
    const account = await db.collection(accountsCollection).findOne({ email })
    if (!account) return response.status(401).json({ error: 'Email or password is incorrect.' })
    const candidate = await hashPassword(password, account.salt)
    const expectedHash = Buffer.from(account.passwordHash, 'hex')
    const suppliedHash = Buffer.from(candidate.passwordHash, 'hex')
    if (expectedHash.length !== suppliedHash.length || !timingSafeEqual(expectedHash, suppliedHash)) {
      return response.status(401).json({ error: 'Email or password is incorrect.' })
    }
    setSessionCookie(response, account)
    return response.json({ user: { name: account.name, email: account.email } })
  } catch {
    return response.status(503).json({ error: 'Could not sign in. Check the database connection and try again.' })
  }
})

app.post('/api/auth/logout', (_request, response) => {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  response.setHeader('Set-Cookie', `${sessionCookie}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`)
  return response.status(204).end()
})

app.get('/api/attempts', requireAuth, async (request, response) => {
  try {
    const db = await getDatabase()
    const attempts = await db.collection(attemptsCollection)
      .find({ userEmail: request.user.email }, { projection: { _id: 0, userEmail: 0 } })
      .sort({ completedAt: -1 })
      .limit(30)
      .toArray()
    return response.json({ attempts })
  } catch (error) {
    return response.status(error.status || 503).json({ error: 'Could not load exam history.' })
  }
})

app.post('/api/attempts', requireAuth, async (request, response) => {
  const { quizId, title, subject, correct, total, percentage, answers, completedAt } = request.body || {}
  const validScore = Number.isInteger(correct) && Number.isInteger(total) && total > 0 && total <= 100 && correct >= 0 && correct <= total
  const validAnswers = answers && typeof answers === 'object' && !Array.isArray(answers)

  if (typeof quizId !== 'string' || typeof title !== 'string' || typeof subject !== 'string' || !validScore || !Number.isInteger(percentage) || percentage !== Math.round((correct / total) * 100) || !validAnswers) {
    return response.status(400).json({ error: 'Exam attempt data is invalid.' })
  }

  try {
    const db = await getDatabase()
    const attempt = {
      userEmail: request.user.email,
      quizId: quizId.slice(0, 80),
      title: title.slice(0, 200),
      subject: subject.slice(0, 100),
      correct,
      total,
      percentage,
      answers,
      completedAt: completedAt && !Number.isNaN(Date.parse(completedAt)) ? new Date(completedAt) : new Date(),
    }
    await db.collection(attemptsCollection).insertOne(attempt)
    const { userEmail: _userEmail, ...publicAttempt } = attempt
    return response.status(201).json({ attempt: publicAttempt })
  } catch (error) {
    return response.status(error.status || 503).json({ error: 'Could not save exam attempt.' })
  }
})

if (existsSync(distDirectory)) {
  app.use(express.static(distDirectory))
  app.get(/^(?!\/api).*/, (_request, response) => response.sendFile(path.join(distDirectory, 'index.html')))
}

app.listen(port, '127.0.0.1', () => {
  console.log(`Arcadia API listening on http://127.0.0.1:${port}`)
})

async function closeServer() {
  if (client) await client.close()
  process.exit(0)
}

process.on('SIGINT', closeServer)
process.on('SIGTERM', closeServer)
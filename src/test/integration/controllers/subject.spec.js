jest.mock('~/logger/logger', () => ({
  error: jest.fn(),
  info: jest.fn()
}))

const express = require('express')
const cookieParser = require('cookie-parser')
const request = require('supertest')
const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')

const router = require('~/routes')
const errorMiddleware = require('~/middlewares/error')
const databaseInitialization = require('~/initialization/database')
const { serverCleanup } = require('~/test/setup')

const Subject = require('~/models/subject')
const Category = require('~/models/category')

const {
  config: { JWT_ACCESS_SECRET }
} = require('~/configs/config')

const {
  roles: { ADMIN, STUDENT }
} = require('~/consts/auth')

const app = express()
app.use(cookieParser())
app.use(express.json())
app.use('/', router)
app.use(errorMiddleware)

describe('Subject routes', () => {
  let category
  let subject

  const getAccessToken = (role) =>
    jwt.sign({ id: new mongoose.Types.ObjectId().toString(), role }, JWT_ACCESS_SECRET, {
      expiresIn: '1h'
    })

  beforeAll(async () => {
    await databaseInitialization()
  })

  beforeEach(async () => {
    await Subject.createIndexes()

    category = await Category.create({ name: 'Mathematics' })

    subject = await Subject.create({
      name: 'Algebra',
      category: category._id
    })
  })

  afterEach(async () => {
    await serverCleanup()
  })

  afterAll(async () => {
    await mongoose.connection.close()
  })

  it('should delete a subject as admin', async () => {
    const response = await request(app)
      .delete(`/subjects/${subject._id}`)
      .set('Cookie', [`accessToken=${getAccessToken(ADMIN)}`])

    expect(response.status).toBe(204)

    const deletedSubject = await Subject.findById(subject._id)
    expect(deletedSubject).toBeNull()
  })

  it('should return 404 if subject does not exist', async () => {
    const nonExistentId = new mongoose.Types.ObjectId()

    const response = await request(app)
      .delete(`/subjects/${nonExistentId}`)
      .set('Cookie', [`accessToken=${getAccessToken(ADMIN)}`])

    expect(response.status).toBe(404)
  })

  it('should forbid subject deletion for a student', async () => {
    const response = await request(app)
      .delete(`/subjects/${subject._id}`)
      .set('Cookie', [`accessToken=${getAccessToken(STUDENT)}`])

    expect(response.status).toBe(403)
  })

  it('should require authentication', async () => {
    const response = await request(app).delete(`/subjects/${subject._id}`)

    expect(response.status).toBe(401)
  })

  it('should create a subject as admin', async () => {
    const response = await request(app)
      .post('/subjects')
      .set('Cookie', [`accessToken=${getAccessToken(ADMIN)}`])
      .send({
        name: 'Geometry',
        category: category._id
      })

    expect(response.status).toBe(201)
    expect(response.body.name).toBe('Geometry')
    expect(response.body.category).toBe(category._id.toString())

    const createdSubject = await Subject.findOne({ name: 'Geometry' })
    expect(createdSubject).not.toBeNull()
  })

  it('should require authentication to create a subject', async () => {
    const response = await request(app).post('/subjects').send({
      name: 'Geometry',
      category: category._id
    })

    expect(response.status).toBe(401)
  })

  it('should forbid subject creation for a student', async () => {
    const response = await request(app)
      .post('/subjects')
      .set('Cookie', [`accessToken=${getAccessToken(STUDENT)}`])
      .send({
        name: 'Geometry',
        category: category._id
      })

    expect(response.status).toBe(403)
  })

  it('should return 400 if subject name is missing', async () => {
    const response = await request(app)
      .post('/subjects')
      .set('Cookie', [`accessToken=${getAccessToken(ADMIN)}`])
      .send({ category: category._id })

    expect(response.status).toBe(409)
  })

  it('should return 400 if category is missing', async () => {
    const response = await request(app)
      .post('/subjects')
      .set('Cookie', [`accessToken=${getAccessToken(ADMIN)}`])
      .send({ name: 'Geometry' })

    expect(response.status).toBe(409)
  })

  it('should return 404 if category does not exist', async () => {
    const nonExistentCategoryId = new mongoose.Types.ObjectId()

    const response = await request(app)
      .post('/subjects')
      .set('Cookie', [`accessToken=${getAccessToken(ADMIN)}`])
      .send({
        name: 'Geometry',
        category: nonExistentCategoryId
      })

    expect(response.status).toBe(404)
  })

  it('should return an error if subject name already exists', async () => {
    const response = await request(app)
      .post('/subjects')
      .set('Cookie', [`accessToken=${getAccessToken(ADMIN)}`])
      .send({
        name: 'Algebra',
        category: category._id
      })

    expect(response.status).toBe(409)
  })
})

const mongoose = require('mongoose')

const { serverInit, serverCleanup, stopServer } = require('~/test/setup')
const testUserAuthentication = require('~/utils/testUserAuth')
const TokenService = require('~/services/token')
const Lesson = require('~/models/lesson')
const {
  roles: { TUTOR }
} = require('~/consts/auth')

const endpointUrl = '/lessons/'

describe('Lesson controller', () => {
  let app, server, accessToken, lesson

  beforeAll(async () => {
    ;({ app, server } = await serverInit())
  })

  beforeEach(async () => {
    accessToken = await testUserAuthentication(app, { role: TUTOR })
    const author = TokenService.validateAccessToken(accessToken).id
    ;[lesson] = await Lesson.create([
      {
        title: 'Introduction to algebra',
        description: 'Learn the fundamentals of algebra.',
        content: 'This lesson introduces variables, expressions, and basic algebraic equations.',
        author
      }
    ])
  })

  afterEach(async () => {
    await serverCleanup()
  })

  afterAll(async () => {
    await stopServer(server)
  })

  it('should retrieve a lesson by ID', async () => {
    const response = await app.get(`${endpointUrl}${lesson._id}`).set('Cookie', [`accessToken=${accessToken}`])

    expect(response.statusCode).toBe(200)
    expect(response.body).toMatchObject({
      _id: lesson._id.toString(),
      title: lesson.title,
      description: lesson.description,
      content: lesson.content,
      author: lesson.author.toString()
    })
  })

  it('should return 404 for a valid but nonexistent lesson ID', async () => {
    const missingId = new mongoose.Types.ObjectId().toString()
    const response = await app.get(`${endpointUrl}${missingId}`).set('Cookie', [`accessToken=${accessToken}`])

    expect(response.statusCode).toBe(404)
    expect(response.body.code).toBe('DOCUMENT_NOT_FOUND')
  })

  it('should reject an invalid lesson ID', async () => {
    const response = await app.get(`${endpointUrl}invalid-id`).set('Cookie', [`accessToken=${accessToken}`])

    expect(response.statusCode).toBe(400)
    expect(response.body.code).toBe('INVALID_ID')
  })

  it('should require authentication', async () => {
    const response = await app.get(`${endpointUrl}${lesson._id}`)

    expect(response.statusCode).toBe(401)
    expect(response.body.code).toBe('UNAUTHORIZED')
  })
})

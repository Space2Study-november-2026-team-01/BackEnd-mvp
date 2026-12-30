const { serverInit, serverCleanup, stopServer } = require('~/test/setup')
const testUserAuthentication = require('~/utils/testUserAuth')
const Category = require('~/models/category')
const Subject = require('~/models/subject')

const {
  roles: { ADMIN, STUDENT, TUTOR }
} = require('~/consts/auth')
const { INVALID_ID, DOCUMENT_NOT_FOUND, BAD_REQUEST } = require('~/consts/errors')
const { expectError } = require('~/test/helpers')

const endpointUrl = '/categories'

const createUserToken = (app, role, email) =>
  testUserAuthentication(app, {
    role,
    firstName: 'Test',
    lastName: role,
    email,
    password: 'Qwerty123@',
    FAQ: { student: [{ question: 'question1', answer: 'answer1' }] },
    isEmailConfirmed: true,
    lastLoginAs: role
  })

describe('Subject names controller', () => {
  let app, server, studentAccessToken, adminAccessToken

  beforeAll(async () => {
    ;({ app, server } = await serverInit())
  })

  beforeEach(async () => {
    studentAccessToken = await createUserToken(app, STUDENT, 'student.subject.test@gmail.com')
    adminAccessToken = await createUserToken(app, ADMIN, 'admin.subject.test@gmail.com')
  })

  afterEach(async () => {
    await serverCleanup()
  })

  afterAll(async () => {
    await stopServer(server)
  })

  it('returns only subject IDs and names for the requested category', async () => {
    const category = await Category.create({ name: 'Mathematics' })
    const otherCategory = await Category.create({ name: 'Science' })
    const matchingSubject = await Subject.create({
      name: 'Algebra',
      category: category._id
    })
    await Subject.create({ name: 'Biology', category: otherCategory._id })

    const response = await app
      .get(`${endpointUrl}/${category._id}/subjects/names`)
      .set('Cookie', [`accessToken=${studentAccessToken}`])

    expect(response.statusCode).toBe(200)
    expect(response.body).toEqual([{ _id: matchingSubject.id, name: matchingSubject.name }])
    expect(Object.keys(response.body[0]).sort()).toEqual(['_id', 'name'])
  })

  it('returns an empty array when the category has no subjects', async () => {
    const category = await Category.create({ name: 'History' })

    const response = await app
      .get(`${endpointUrl}/${category._id}/subjects/names`)
      .set('Cookie', [`accessToken=${studentAccessToken}`])

    expect(response.statusCode).toBe(200)
    expect(response.body).toEqual([])
  })

  it('returns all subject names when the category ID is omitted', async () => {
    const firstCategory = await Category.create({ name: 'Mathematics' })
    const secondCategory = await Category.create({ name: 'Science' })
    const algebra = await Subject.create({
      name: 'Algebra',
      category: firstCategory._id
    })
    const biology = await Subject.create({
      name: 'Biology',
      category: secondCategory._id
    })

    const response = await app.get(`${endpointUrl}/subjects/names`).set('Cookie', [`accessToken=${studentAccessToken}`])

    expect(response.statusCode).toBe(200)
    expect(response.body).toEqual(
      expect.arrayContaining([
        { _id: algebra.id, name: algebra.name },
        { _id: biology.id, name: biology.name }
      ])
    )
    expect(response.body).toHaveLength(2)
  })

  it('returns 400 for an invalid MongoDB ObjectId', async () => {
    const response = await app
      .get(`${endpointUrl}/invalid-id/subjects/names`)
      .set('Cookie', [`accessToken=${studentAccessToken}`])

    expectError(400, INVALID_ID, response)
  })

  it('returns 404 when the category does not exist', async () => {
    const response = await app
      .get(`${endpointUrl}/64f1c2a9e4b0a1b2c3d4e5f6/subjects/names`)
      .set('Cookie', [`accessToken=${studentAccessToken}`])

    expectError(404, DOCUMENT_NOT_FOUND(['Category']), response)
  })

  it('requires authentication', async () => {
    const response = await app.get(`${endpointUrl}/subjects/names`)

    expect(response.statusCode).toBe(401)
  })

  it('allows tutors to retrieve subject names', async () => {
    const tutorAccessToken = await createUserToken(app, TUTOR, 'tutor.subject.test@gmail.com')
    const response = await app.get(`${endpointUrl}/subjects/names`).set('Cookie', [`accessToken=${tutorAccessToken}`])

    expect(response.statusCode).toBe(200)
    expect(response.body).toEqual([])
  })

  it('allows tutors to retrieve subject names by category ID', async () => {
    const category = await Category.create({ name: 'Mathematics' })
    const subject = await Subject.create({
      name: 'Algebra',
      category: category._id
    })
    const tutorAccessToken = await createUserToken(app, TUTOR, 'tutor.subject.category.test@gmail.com')

    const response = await app
      .get(`${endpointUrl}/${category._id}/subjects/names`)
      .set('Cookie', [`accessToken=${tutorAccessToken}`])

    expect(response.statusCode).toBe(200)
    expect(response.body).toEqual([{ _id: subject.id, name: subject.name }])
  })

  it('rejects roles other than student and tutor', async () => {
    const response = await app.get(`${endpointUrl}/subjects/names`).set('Cookie', [`accessToken=${adminAccessToken}`])

    expect(response.statusCode).toBe(403)
  })

  it('rejects unsupported query parameters', async () => {
    const response = await app
      .get(`${endpointUrl}/subjects/names?unexpected=value`)
      .set('Cookie', [`accessToken=${studentAccessToken}`])

    expectError(400, BAD_REQUEST, response)
  })
})

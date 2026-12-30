const mongoose = require('mongoose')

const { serverInit, serverCleanup, stopServer } = require('~/test/setup')
const { expectError } = require('~/test/helpers')
const testUserAuthentication = require('~/utils/testUserAuth')
const Category = require('~/models/category')
const Subject = require('~/models/subject')
const {
  roles: { ADMIN, STUDENT, TUTOR }
} = require('~/consts/auth')
const { DOCUMENT_NOT_FOUND, FORBIDDEN, INVALID_ID, UNAUTHORIZED } = require('~/consts/errors')

const endpointUrl = '/subjects'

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

describe('Subject CRUD controller', () => {
  let app, server, adminAccessToken, studentAccessToken, tutorAccessToken, category, subject

  beforeAll(async () => {
    ;({ app, server } = await serverInit())
  })

  beforeEach(async () => {
    await Subject.createIndexes()
    adminAccessToken = await createUserToken(app, ADMIN, 'admin.subject.crud.test@gmail.com')
    studentAccessToken = await createUserToken(app, STUDENT, 'student.subject.crud.test@gmail.com')
    tutorAccessToken = await createUserToken(app, TUTOR, 'tutor.subject.crud.test@gmail.com')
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
    await stopServer(server)
  })

  describe(`GET ${endpointUrl}`, () => {
    it('returns all subjects for authenticated users', async () => {
      const response = await app.get(endpointUrl).set('Cookie', [`accessToken=${studentAccessToken}`])

      expect(response.statusCode).toBe(200)
      expect(response.body).toHaveLength(1)
      expect(response.body[0]).toMatchObject({
        _id: subject._id.toString(),
        name: 'Algebra',
        category: category._id.toString()
      })
    })

    it('requires authentication', async () => {
      const response = await app.get(endpointUrl)

      expectError(401, UNAUTHORIZED, response)
    })
  })

  describe(`GET ${endpointUrl}/:id`, () => {
    it('returns a subject by ID for students and tutors', async () => {
      const studentResponse = await app
        .get(`${endpointUrl}/${subject._id}`)
        .set('Cookie', [`accessToken=${studentAccessToken}`])
      const tutorResponse = await app
        .get(`${endpointUrl}/${subject._id}`)
        .set('Cookie', [`accessToken=${tutorAccessToken}`])

      expect(studentResponse.statusCode).toBe(200)
      expect(studentResponse.body.name).toBe('Algebra')
      expect(tutorResponse.statusCode).toBe(200)
      expect(tutorResponse.body.name).toBe('Algebra')
    })

    it('returns 400 for an invalid subject ID', async () => {
      const response = await app.get(`${endpointUrl}/invalid-id`).set('Cookie', [`accessToken=${adminAccessToken}`])

      expectError(400, INVALID_ID, response)
    })

    it('returns 404 when the subject does not exist', async () => {
      const missingId = new mongoose.Types.ObjectId().toString()
      const response = await app.get(`${endpointUrl}/${missingId}`).set('Cookie', [`accessToken=${adminAccessToken}`])

      expectError(404, DOCUMENT_NOT_FOUND(['Subject']), response)
    })
  })

  describe(`POST ${endpointUrl}`, () => {
    it('creates a subject as admin', async () => {
      const response = await app
        .post(endpointUrl)
        .send({ name: 'Geometry', category: category._id.toString(), extra: 'ignored' })
        .set('Cookie', [`accessToken=${adminAccessToken}`])

      expect(response.statusCode).toBe(201)
      expect(response.body).toMatchObject({
        name: 'Geometry',
        category: category._id.toString()
      })
      expect(response.body.extra).toBeUndefined()
      expect(await Subject.findOne({ name: 'Geometry' })).not.toBeNull()
    })

    it('rejects an invalid category ID', async () => {
      const response = await app
        .post(endpointUrl)
        .send({ name: 'Geometry', category: 'invalid-id' })
        .set('Cookie', [`accessToken=${adminAccessToken}`])

      expectError(400, INVALID_ID, response)
    })

    it('returns 404 when the category does not exist', async () => {
      const response = await app
        .post(endpointUrl)
        .send({ name: 'Geometry', category: new mongoose.Types.ObjectId().toString() })
        .set('Cookie', [`accessToken=${adminAccessToken}`])

      expectError(404, DOCUMENT_NOT_FOUND(['Category']), response)
    })

    it('returns 409 when the subject name already exists', async () => {
      const response = await app
        .post(endpointUrl)
        .send({ name: 'Algebra', category: category._id.toString() })
        .set('Cookie', [`accessToken=${adminAccessToken}`])

      expect(response.statusCode).toBe(409)
    })

    it('forbids students and tutors from creating a subject', async () => {
      const studentResponse = await app
        .post(endpointUrl)
        .send({ name: 'Geometry', category: category._id.toString() })
        .set('Cookie', [`accessToken=${studentAccessToken}`])
      const tutorResponse = await app
        .post(endpointUrl)
        .send({ name: 'Geometry', category: category._id.toString() })
        .set('Cookie', [`accessToken=${tutorAccessToken}`])

      expectError(403, FORBIDDEN, studentResponse)
      expectError(403, FORBIDDEN, tutorResponse)
    })
  })

  describe(`DELETE ${endpointUrl}/:id`, () => {
    it('deletes a subject as admin', async () => {
      const response = await app
        .delete(`${endpointUrl}/${subject._id}`)
        .set('Cookie', [`accessToken=${adminAccessToken}`])

      expect(response.statusCode).toBe(204)
      expect(await Subject.findById(subject._id)).toBeNull()
    })

    it('returns 404 when the subject does not exist', async () => {
      const response = await app
        .delete(`${endpointUrl}/${new mongoose.Types.ObjectId()}`)
        .set('Cookie', [`accessToken=${adminAccessToken}`])

      expectError(404, DOCUMENT_NOT_FOUND(['Subject']), response)
    })

    it('forbids students from deleting a subject', async () => {
      const response = await app
        .delete(`${endpointUrl}/${subject._id}`)
        .set('Cookie', [`accessToken=${studentAccessToken}`])

      expectError(403, FORBIDDEN, response)
      expect(await Subject.findById(subject._id)).not.toBeNull()
    })
  })

  it('keeps subject update available after adding CRUD routes', async () => {
    const response = await app
      .patch(`${endpointUrl}/${subject._id}`)
      .send({ name: 'Geometry' })
      .set('Cookie', [`accessToken=${adminAccessToken}`])

    expect(response.statusCode).toBe(200)
    expect(response.body.name).toBe('Geometry')
  })
})

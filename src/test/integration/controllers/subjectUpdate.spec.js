const mongoose = require('mongoose')

const { serverInit, serverCleanup, stopServer } = require('~/test/setup')
const { expectError } = require('~/test/helpers')
const testUserAuthentication = require('~/utils/testUserAuth')
const Category = require('~/models/category')
const Subject = require('~/models/subject')
const {
  roles: { ADMIN, STUDENT, TUTOR }
} = require('~/consts/auth')
const { BAD_REQUEST, DOCUMENT_NOT_FOUND, INVALID_ID, UNAUTHORIZED, FORBIDDEN } = require('~/consts/errors')

const endpointUrl = '/subjects/'

const studentUserData = {
  role: STUDENT,
  firstName: 'Student',
  lastName: 'Tester',
  email: 'student.subject.update.test@gmail.com',
  password: 'Qwerty123@',
  appLanguage: 'en',
  isEmailConfirmed: true,
  lastLogin: new Date().toJSON(),
  lastLoginAs: STUDENT
}

const tutorUserData = {
  role: TUTOR,
  firstName: 'Tutor',
  lastName: 'Tester',
  email: 'tutor.subject.update.test@gmail.com',
  password: 'Qwerty123@',
  appLanguage: 'en',
  isEmailConfirmed: true,
  lastLogin: new Date().toJSON(),
  lastLoginAs: TUTOR
}

describe('Subject update controller', () => {
  let app, server, adminAccessToken, studentAccessToken, tutorAccessToken, category, subject

  beforeAll(async () => {
    ;({ app, server } = await serverInit())
  })

  beforeEach(async () => {
    await Subject.createIndexes()
    adminAccessToken = await testUserAuthentication(app, { role: ADMIN })
    studentAccessToken = await testUserAuthentication(app, studentUserData)
    tutorAccessToken = await testUserAuthentication(app, tutorUserData)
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

  it('updates allowed subject fields as an admin', async () => {
    const newCategory = await Category.create({ name: 'Science' })

    const response = await app
      .patch(`${endpointUrl}${subject._id}`)
      .send({ name: 'Geometry', category: newCategory._id.toString() })
      .set('Cookie', [`accessToken=${adminAccessToken}`])

    expect(response.statusCode).toBe(200)
    expect(response.body).toMatchObject({
      _id: subject._id.toString(),
      name: 'Geometry',
      category: newCategory._id.toString()
    })
    const savedSubject = await Subject.findById(subject._id).lean()
    expect(savedSubject.name).toBe('Geometry')
    expect(savedSubject.category.toString()).toBe(newCategory._id.toString())
  })

  it('rejects unsupported and protected fields without changing the subject', async () => {
    const response = await app
      .patch(`${endpointUrl}${subject._id}`)
      .send({ name: 'Geometry', author: new mongoose.Types.ObjectId().toString() })
      .set('Cookie', [`accessToken=${adminAccessToken}`])

    expectError(400, BAD_REQUEST, response)
    expect((await Subject.findById(subject._id)).name).toBe('Algebra')
  })

  it('rejects an empty update body', async () => {
    const response = await app
      .patch(`${endpointUrl}${subject._id}`)
      .send({})
      .set('Cookie', [`accessToken=${adminAccessToken}`])

    expectError(400, BAD_REQUEST, response)
  })

  it('applies model validators to updates', async () => {
    const response = await app
      .patch(`${endpointUrl}${subject._id}`)
      .send({ name: '' })
      .set('Cookie', [`accessToken=${adminAccessToken}`])

    expect(response.statusCode).toBe(409)
    expect(response.body.code).toBe('VALIDATION_ERROR')
    expect((await Subject.findById(subject._id)).name).toBe('Algebra')
  })

  it('rejects non-string update values', async () => {
    const response = await app
      .patch(`${endpointUrl}${subject._id}`)
      .send({ name: 123 })
      .set('Cookie', [`accessToken=${adminAccessToken}`])

    expect(response.statusCode).toBe(422)
    expect(response.body.code).toBe('FIELD_IS_NOT_OF_PROPER_TYPE')
  })

  it('rejects an invalid subject ID', async () => {
    const response = await app
      .patch(`${endpointUrl}invalid-id`)
      .send({ name: 'Geometry' })
      .set('Cookie', [`accessToken=${adminAccessToken}`])

    expectError(400, INVALID_ID, response)
  })

  it('returns not found for a valid but nonexistent subject ID', async () => {
    const missingSubjectId = new mongoose.Types.ObjectId().toString()
    const response = await app
      .patch(`${endpointUrl}${missingSubjectId}`)
      .send({ name: 'Geometry' })
      .set('Cookie', [`accessToken=${adminAccessToken}`])

    expectError(404, DOCUMENT_NOT_FOUND(['Subject']), response)
  })

  it('rejects an invalid category ID', async () => {
    const response = await app
      .patch(`${endpointUrl}${subject._id}`)
      .send({ category: 'invalid-id' })
      .set('Cookie', [`accessToken=${adminAccessToken}`])

    expectError(400, INVALID_ID, response)
  })

  it('returns not found for a valid but nonexistent category ID', async () => {
    const missingCategoryId = new mongoose.Types.ObjectId().toString()
    const response = await app
      .patch(`${endpointUrl}${subject._id}`)
      .send({ category: missingCategoryId })
      .set('Cookie', [`accessToken=${adminAccessToken}`])

    expectError(404, DOCUMENT_NOT_FOUND(['Category']), response)
  })

  it('returns a conflict when the updated subject name already exists', async () => {
    await Subject.create({ name: 'Geometry', category: category._id })

    const response = await app
      .patch(`${endpointUrl}${subject._id}`)
      .send({ name: 'Geometry' })
      .set('Cookie', [`accessToken=${adminAccessToken}`])

    expect(response.statusCode).toBe(409)
    expect(response.body.code).toBe('DOCUMENT_ALREADY_EXISTS')
  })

  it('requires authentication', async () => {
    const response = await app.patch(`${endpointUrl}${subject._id}`).send({ name: 'Geometry' })

    expectError(401, UNAUTHORIZED, response)
  })

  it('rejects non-admin users', async () => {
    const response = await app
      .patch(`${endpointUrl}${subject._id}`)
      .send({ name: 'Geometry' })
      .set('Cookie', [`accessToken=${studentAccessToken}`])

    expectError(403, FORBIDDEN, response)
  })

  it('rejects tutors from updating a subject', async () => {
    const response = await app
      .patch(`${endpointUrl}${subject._id}`)
      .send({ name: 'Geometry' })
      .set('Cookie', [`accessToken=${tutorAccessToken}`])

    expectError(403, FORBIDDEN, response)
    expect((await Subject.findById(subject._id)).name).toBe('Algebra')
  })
})

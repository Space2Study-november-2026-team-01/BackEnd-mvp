const mongoose = require('mongoose')

const { serverInit, serverCleanup, stopServer } = require('~/test/setup')
const { expectError } = require('~/test/helpers')
const { UNAUTHORIZED, FORBIDDEN, DOCUMENT_NOT_FOUND, INVALID_ID } = require('~/consts/errors')
const testUserAuthentication = require('~/utils/testUserAuth')
const TokenService = require('~/services/token')
const ResourcesCategory = require('~/models/resourcesCategory')
const Lesson = require('~/models/lesson')
const { roles } = require('~/consts/auth')
const User = require('~/models/user')
const { hashPassword } = require('~/utils/password')

const endpointUrl = '/lessons/'

const testLessonData = {
  title: 'Introduction to JavaScript',
  description: 'Learn the basics of JavaScript programming.',
  content: 'JavaScript is a programming language used to create interactive web pages. '.repeat(2)
}

const studentUserData = {
  role: roles.STUDENT,
  firstName: 'Yamada',
  lastName: 'Kizen',
  email: 'yamakai@gmail.com',
  password: 'ninpopass',
  appLanguage: 'en',
  isEmailConfirmed: true,
  lastLogin: new Date().toJSON(),
  lastLoginAs: roles.STUDENT
}

const tutorUserData = {
  role: roles.TUTOR,
  firstName: 'Test',
  lastName: 'Tutor',
  email: 'test.tutor.lesson@gmail.com',
  password: 'Qwerty123@',
  appLanguage: 'en',
  isEmailConfirmed: true,
  lastLogin: new Date().toJSON(),
  lastLoginAs: roles.TUTOR
}

const adminUserData = {
  role: roles.ADMIN,
  firstName: 'Test',
  lastName: 'Admin',
  email: 'test.admin.lesson@gmail.com',
  password: 'Qwerty123@',
  appLanguage: 'en',
  isEmailConfirmed: true,
  lastLogin: new Date().toJSON(),
  lastLoginAs: roles.ADMIN
}

describe('Lesson controller', () => {
  let app, server
  let accessToken, adminAccessToken, studentAccessToken
  let currentUser

  beforeAll(async () => {
    ;({ app, server } = await serverInit())
  })

  beforeEach(async () => {
    accessToken = await testUserAuthentication(app, tutorUserData)
    adminAccessToken = await testUserAuthentication(app, adminUserData)
    studentAccessToken = await testUserAuthentication(app, studentUserData)

    currentUser = TokenService.validateAccessToken(accessToken)
  })

  afterEach(async () => {
    await serverCleanup()
  })

  afterAll(async () => {
    await stopServer(server)
  })

  describe(`POST ${endpointUrl}`, () => {
    it('should create a new lesson without category', async () => {
      const response = await app.post(endpointUrl).send(testLessonData).set('Cookie', `accessToken=${accessToken}`)

      expect(response.statusCode).toBe(201)

      expect(response.body).toMatchObject({
        _id: expect.any(String),
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
        author: currentUser.id,
        category: null,
        resourceType: 'lessons',
        ...testLessonData
      })
    })

    it('should create a new lesson with category', async () => {
      const category = await ResourcesCategory.create({
        name: 'JavaScript',
        author: currentUser.id
      })

      const response = await app
        .post(endpointUrl)
        .send({
          ...testLessonData,
          category: category._id
        })
        .set('Cookie', `accessToken=${accessToken}`)

      expect(response.statusCode).toBe(201)

      expect(response.body).toMatchObject({
        _id: expect.any(String),
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
        author: currentUser.id,
        category: category._id.toString(),
        resourceType: 'lessons',
        ...testLessonData
      })
    })

    it('should not create a lesson with another tutor category', async () => {
      const anotherTutor = await User.create({
        ...tutorUserData,
        email: 'another.tutor.lesson@gmail.com',
        password: await hashPassword(tutorUserData.password)
      })

      const category = await ResourcesCategory.create({
        name: 'JavaScript',
        author: anotherTutor._id
      })

      const response = await app
        .post(endpointUrl)
        .send({
          ...testLessonData,
          category: category._id
        })
        .set('Cookie', `accessToken=${accessToken}`)

      expect(response.status).toBe(403)
      expectError(403, FORBIDDEN, response)
    })

    it('should allow admin to create a lesson with another tutor category', async () => {
      const anotherTutor = await User.create({
        ...tutorUserData,
        email: 'another.tutor.admin.lesson@gmail.com',
        password: await hashPassword(tutorUserData.password)
      })

      const category = await ResourcesCategory.create({
        name: 'JavaScript',
        author: anotherTutor._id
      })

      const response = await app
        .post(endpointUrl)
        .send({
          ...testLessonData,
          category: category._id
        })
        .set('Cookie', `accessToken=${adminAccessToken}`)

      expect(response.statusCode).toBe(201)

      expect(response.body).toMatchObject({
        _id: expect.any(String),
        author: expect.any(String),
        category: category._id.toString(),
        resourceType: 'lessons',
        ...testLessonData
      })
    })

    it('should return 404 if category does not exist', async () => {
      const nonExistentCategoryId = '507f1f77bcf86cd799439011'

      const response = await app
        .post(endpointUrl)
        .send({
          ...testLessonData,
          category: nonExistentCategoryId
        })
        .set('Cookie', `accessToken=${accessToken}`)

      expect(response.status).toBe(404)
      expectError(404, DOCUMENT_NOT_FOUND(['ResourcesCategory']), response)
    })

    it('should return 400 if category ID is invalid', async () => {
      const response = await app
        .post(endpointUrl)
        .send({
          ...testLessonData,
          category: 'invalid-id'
        })
        .set('Cookie', `accessToken=${accessToken}`)

      expect(response.status).toBe(400)
      expectError(400, INVALID_ID, response)
    })

    it('should ignore protected fields from the request body', async () => {
      const response = await app
        .post(endpointUrl)
        .send({
          ...testLessonData,
          author: '507f1f77bcf86cd799439011',
          resourceType: 'quizzes'
        })
        .set('Cookie', `accessToken=${accessToken}`)

      expect(response.statusCode).toBe(201)
      expect(response.body.author).toBe(currentUser.id)
      expect(response.body.resourceType).toBe('lessons')
    })

    it('should not allow student to create a lesson', async () => {
      const response = await app
        .post(endpointUrl)
        .send(testLessonData)
        .set('Cookie', `accessToken=${studentAccessToken}`)

      expect(response.status).toBe(403)
      expectError(403, FORBIDDEN, response)
    })

    it('should not allow unauthorized user to create a lesson', async () => {
      const response = await app.post(endpointUrl).send(testLessonData)

      expect(response.status).toBe(401)
      expectError(401, UNAUTHORIZED, response)
    })

    it('should return 409 if title is missing', async () => {
      const data = { ...testLessonData }
      delete data.title

      const response = await app.post(endpointUrl).send(data).set('Cookie', `accessToken=${accessToken}`)

      expect(response.status).toBe(409)
      expect(response.body.code).toBe('VALIDATION_ERROR')
    })

    it('should return 409 if description is missing', async () => {
      const data = { ...testLessonData }
      delete data.description

      const response = await app.post(endpointUrl).send(data).set('Cookie', `accessToken=${accessToken}`)

      expect(response.status).toBe(409)
      expect(response.body.code).toBe('VALIDATION_ERROR')
    })

    it('should return 409 if content is missing', async () => {
      const data = { ...testLessonData }
      delete data.content

      const response = await app.post(endpointUrl).send(data).set('Cookie', `accessToken=${accessToken}`)

      expect(response.status).toBe(409)
      expect(response.body.code).toBe('VALIDATION_ERROR')
    })
  })

  describe(`GET ${endpointUrl}:id`, () => {
    let lesson

    beforeEach(async () => {
      lesson = await Lesson.create({
        ...testLessonData,
        author: currentUser.id
      })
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

    it('should allow a student to retrieve a lesson by ID', async () => {
      const response = await app.get(`${endpointUrl}${lesson._id}`).set('Cookie', [`accessToken=${studentAccessToken}`])

      expect(response.statusCode).toBe(200)
      expect(response.body._id).toBe(lesson._id.toString())
    })

    it('should return 404 for a valid but nonexistent lesson ID', async () => {
      const missingId = new mongoose.Types.ObjectId().toString()
      const response = await app.get(`${endpointUrl}${missingId}`).set('Cookie', [`accessToken=${accessToken}`])

      expectError(404, DOCUMENT_NOT_FOUND(['Lesson']), response)
    })

    it('should reject an invalid lesson ID', async () => {
      const response = await app.get(`${endpointUrl}invalid-id`).set('Cookie', [`accessToken=${accessToken}`])

      expectError(400, INVALID_ID, response)
    })

    it('should require authentication', async () => {
      const response = await app.get(`${endpointUrl}${lesson._id}`)

      expectError(401, UNAUTHORIZED, response)
    })
  })

  describe(`DELETE ${endpointUrl}:id`, () => {
    let lesson

    beforeEach(async () => {
      lesson = await Lesson.create({
        ...testLessonData,
        author: currentUser.id
      })
    })

    it('should delete a lesson as tutor', async () => {
      const response = await app.delete(`${endpointUrl}${lesson._id}`).set('Cookie', `accessToken=${accessToken}`)

      expect(response.statusCode).toBe(204)
      expect(await Lesson.findById(lesson._id)).toBeNull()
    })

    it('should delete a lesson as admin', async () => {
      const response = await app.delete(`${endpointUrl}${lesson._id}`).set('Cookie', `accessToken=${adminAccessToken}`)

      expect(response.statusCode).toBe(204)
      expect(await Lesson.findById(lesson._id)).toBeNull()
    })

    it('should return 404 if lesson does not exist', async () => {
      const nonExistentLessonId = '507f1f77bcf86cd799439011'

      const response = await app
        .delete(`${endpointUrl}${nonExistentLessonId}`)
        .set('Cookie', `accessToken=${accessToken}`)

      expectError(404, DOCUMENT_NOT_FOUND(['Lesson']), response)
    })

    it('should return 400 if lesson ID is invalid', async () => {
      const response = await app.delete(`${endpointUrl}invalid-id`).set('Cookie', `accessToken=${accessToken}`)

      expectError(400, INVALID_ID, response)
    })

    it('should not allow a tutor to delete another tutor lesson', async () => {
      const anotherTutor = await User.create({
        ...tutorUserData,
        email: 'another.tutor.delete.lesson@gmail.com',
        password: await hashPassword(tutorUserData.password)
      })
      const anotherLesson = await Lesson.create({
        ...testLessonData,
        author: anotherTutor._id
      })

      const response = await app
        .delete(`${endpointUrl}${anotherLesson._id}`)
        .set('Cookie', `accessToken=${accessToken}`)

      expectError(403, FORBIDDEN, response)
      expect(await Lesson.findById(anotherLesson._id)).not.toBeNull()
    })

    it('should not allow student to delete a lesson', async () => {
      const response = await app
        .delete(`${endpointUrl}${lesson._id}`)
        .set('Cookie', `accessToken=${studentAccessToken}`)

      expect(response.statusCode).toBe(403)
      expect(await Lesson.findById(lesson._id)).not.toBeNull()
    })

    it('should not allow unauthorized user to delete a lesson', async () => {
      const response = await app.delete(`${endpointUrl}${lesson._id}`)

      expect(response.statusCode).toBe(401)
      expect(await Lesson.findById(lesson._id)).not.toBeNull()
    })
  })
})

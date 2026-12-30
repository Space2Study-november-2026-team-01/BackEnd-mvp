const { serverInit, serverCleanup, stopServer } = require('~/test/setup')
const { expectError } = require('~/test/helpers')
const testUserAuthentication = require('~/utils/testUserAuth')
const Lesson = require('~/models/lesson')
const TokenService = require('~/services/token')
const { roles } = require('~/consts/auth')
const { DOCUMENT_NOT_FOUND, INVALID_ID, FORBIDDEN } = require('~/consts/errors')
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

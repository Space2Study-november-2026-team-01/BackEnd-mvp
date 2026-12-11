const { serverInit, serverCleanup, stopServer } = require('~/test/setup')
const testUserAuthentication = require('~/utils/testUserAuth')
const Category = require('~/models/category')

const {
  roles: { ADMIN }
} = require('~/consts/auth')

const endpointUrl = '/categories/'

const studentUserData = {
  role: 'student',
  firstName: 'Student',
  lastName: 'Tester',
  email: 'student.category.test@gmail.com',
  password: 'Qwerty123@',
  FAQ: { student: [{ question: 'question1', answer: 'answer1' }] },
  isEmailConfirmed: true,
  lastLoginAs: 'student'
}

const categoryData = {
  name: 'Mathematics',
  appearance: {
    icon: 'path/to/math-icon.svg',
    color: '#FF0000'
  }
}

describe('Category controller', () => {
  let app, server, adminAccessToken, studentAccessToken

  beforeAll(async () => {
    ;({ app, server } = await serverInit())
  })

  beforeEach(async () => {
    adminAccessToken = await testUserAuthentication(app, { role: ADMIN })
    studentAccessToken = await testUserAuthentication(app, studentUserData)
  })

  afterEach(async () => {
    await serverCleanup()
  })

  afterAll(async () => {
    await stopServer(server)
  })

  describe(`POST ${endpointUrl}`, () => {
    it('should create a category as admin', async () => {
      const response = await app
        .post(endpointUrl)
        .send(categoryData)
        .set('Cookie', [`accessToken=${adminAccessToken}`])

      expect(response.statusCode).toBe(201)
      expect(response.body).toMatchObject({
        _id: expect.any(String),
        name: categoryData.name,
        appearance: categoryData.appearance,
        createdAt: expect.any(String),
        updatedAt: expect.any(String)
      })

      expect(await Category.findById(response.body._id)).not.toBeNull()
    })

    it('should apply default appearance when it is omitted', async () => {
      const response = await app
        .post(endpointUrl)
        .send({ name: 'Physics' })
        .set('Cookie', [`accessToken=${adminAccessToken}`])

      expect(response.statusCode).toBe(201)
      expect(response.body.appearance).toMatchObject({
        icon: 'mocked-path-to-icon',
        color: '#66C42C'
      })
    })

    it('should trim category names and reject names that differ only by case', async () => {
      await Category.syncIndexes()

      const response = await app
        .post(endpointUrl)
        .send({ name: '  Physics  ' })
        .set('Cookie', [`accessToken=${adminAccessToken}`])

      expect(response.statusCode).toBe(201)
      expect(response.body.name).toBe('Physics')

      const duplicateResponse = await app
        .post(endpointUrl)
        .send({ name: 'physics' })
        .set('Cookie', [`accessToken=${adminAccessToken}`])

      expect(duplicateResponse.statusCode).toBe(409)
      expect(await Category.countDocuments()).toBe(1)
    })

    it('should reject a category name containing only whitespace', async () => {
      const response = await app
        .post(endpointUrl)
        .send({ name: '   ' })
        .set('Cookie', [`accessToken=${adminAccessToken}`])

      expect(response.statusCode).toBe(409)
      expect(await Category.countDocuments()).toBe(0)
    })

    it('should reject a request without authentication', async () => {
      const response = await app.post(endpointUrl).send(categoryData)

      expect(response.statusCode).toBe(401)
    })

    it('should reject a student user', async () => {
      const response = await app
        .post(endpointUrl)
        .send(categoryData)
        .set('Cookie', [`accessToken=${studentAccessToken}`])

      expect(response.statusCode).toBe(403)
    })

    it('should reject invalid category data', async () => {
      const response = await app
        .post(endpointUrl)
        .send({})
        .set('Cookie', [`accessToken=${adminAccessToken}`])

      expect(response.statusCode).toBe(409)
      expect(await Category.countDocuments()).toBe(0)
    })

    it('should reject a category with a duplicate name', async () => {
      await Category.createCollection()
      await Category.syncIndexes()

      await Category.create({ name: 'Mathematics' })

      const response = await app
        .post(endpointUrl)
        .send({ name: 'Mathematics' })
        .set('Cookie', [`accessToken=${adminAccessToken}`])

      expect(response.statusCode).toBe(409)
      expect(await Category.countDocuments()).toBe(1)
    })
  })
})

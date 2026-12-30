const { serverInit, serverCleanup, stopServer } = require('~/test/setup')
const testUserAuthentication = require('~/utils/testUserAuth')
const Category = require('~/models/category')

const {
  roles: { ADMIN, STUDENT, TUTOR, SUPERADMIN }
} = require('~/consts/auth')
const { BAD_REQUEST, INVALID_ID, DOCUMENT_NOT_FOUND } = require('~/consts/errors')
const { expectError } = require('~/test/helpers')

const endpointUrl = '/categories/'

const studentUserData = {
  role: STUDENT,
  firstName: 'Student',
  lastName: 'Tester',
  email: 'student.category.test@gmail.com',
  password: 'Qwerty123@',
  FAQ: { student: [{ question: 'question1', answer: 'answer1' }] },
  isEmailConfirmed: true,
  lastLoginAs: STUDENT
}

const tutorUserData = {
  role: TUTOR,
  firstName: 'Tutor',
  lastName: 'Tester',
  email: 'tutor.category.test@gmail.com',
  password: 'Qwerty123@',
  appLanguage: 'en',
  isEmailConfirmed: true,
  lastLogin: new Date().toJSON(),
  lastLoginAs: TUTOR
}

const adminUserData = {
  role: ADMIN,
  firstName: 'Admin',
  lastName: 'Tester',
  email: 'admin.category.test@gmail.com',
  password: 'Qwerty123@',
  FAQ: { student: [{ question: 'question1', answer: 'answer1' }] },
  isEmailConfirmed: true,
  lastLoginAs: ADMIN
}

const superadminUserData = {
  role: SUPERADMIN,
  firstName: 'Super',
  lastName: 'Admin',
  email: 'superadmin.category.test@gmail.com',
  password: 'Qwerty123@',
  FAQ: { student: [{ question: 'question1', answer: 'answer1' }] },
  isEmailConfirmed: true,
  lastLoginAs: ADMIN
}

const categoryData = {
  name: 'Mathematics',
  appearance: {
    icon: 'path/to/math-icon.svg',
    color: '#FF0000'
  }
}

describe('Category controller', () => {
  let app, server, adminAccessToken, studentAccessToken, tutorAccessToken, superadminAccessToken

  beforeAll(async () => {
    ;({ app, server } = await serverInit())
  })

  beforeEach(async () => {
    adminAccessToken = await testUserAuthentication(app, adminUserData)
    studentAccessToken = await testUserAuthentication(app, studentUserData)
    tutorAccessToken = await testUserAuthentication(app, tutorUserData)
    superadminAccessToken = await testUserAuthentication(app, superadminUserData)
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

  describe(`GET ${endpointUrl}`, () => {
    beforeEach(async () => {
      await Category.create([{ name: 'Mathematics' }, { name: 'Physics' }, { name: 'Chemistry' }])
    })

    it('should get all categories as a student', async () => {
      const response = await app.get(endpointUrl).set('Cookie', [`accessToken=${studentAccessToken}`])

      expect(response.statusCode).toBe(200)
      expect(response.body).toHaveLength(3)
      expect(response.body.map(({ name }) => name)).toEqual(
        expect.arrayContaining(['Mathematics', 'Physics', 'Chemistry'])
      )
    })

    it('should get all categories as a tutor', async () => {
      const response = await app.get(endpointUrl).set('Cookie', [`accessToken=${tutorAccessToken}`])

      expect(response.statusCode).toBe(200)
      expect(response.body).toHaveLength(3)
      expect(response.body.map(({ name }) => name)).toEqual(
        expect.arrayContaining(['Mathematics', 'Physics', 'Chemistry'])
      )
    })

    it('should reject a request without authentication', async () => {
      const response = await app.get(endpointUrl)

      expect(response.statusCode).toBe(401)
    })

    it('should return an empty array when there are no categories', async () => {
      await Category.deleteMany({})

      const response = await app.get(endpointUrl).set('Cookie', [`accessToken=${studentAccessToken}`])

      expect(response.statusCode).toBe(200)
      expect(response.body).toEqual([])
    })

    it('should get all categories as an admin', async () => {
      const response = await app.get(endpointUrl).set('Cookie', [`accessToken=${adminAccessToken}`])

      expect(response.statusCode).toBe(200)
      expect(response.body).toHaveLength(3)
      expect(response.body.map(({ name }) => name)).toEqual(
        expect.arrayContaining(['Mathematics', 'Physics', 'Chemistry'])
      )
    })

    it('should get all categories as a superadmin', async () => {
      const response = await app.get(endpointUrl).set('Cookie', [`accessToken=${superadminAccessToken}`])

      expect(response.statusCode).toBe(200)
      expect(response.body).toHaveLength(3)
      expect(response.body.map(({ name }) => name)).toEqual(
        expect.arrayContaining(['Mathematics', 'Physics', 'Chemistry'])
      )
    })
  })

  describe(`GET ${endpointUrl}names`, () => {
    it('should return category IDs and names for a student', async () => {
      const category = await Category.create({ name: 'Mathematics' })

      const response = await app.get(`${endpointUrl}names`).set('Cookie', [`accessToken=${studentAccessToken}`])

      expect(response.statusCode).toBe(200)
      expect(response.body).toEqual([
        {
          _id: category._id.toString(),
          name: category.name
        }
      ])
    })

    it('should return an empty array when no categories exist', async () => {
      const response = await app.get(`${endpointUrl}names`).set('Cookie', [`accessToken=${studentAccessToken}`])

      expect(response.statusCode).toBe(200)
      expect(response.body).toEqual([])
    })

    it('should allow tutors to retrieve category names', async () => {
      const category = await Category.create({ name: 'Physics' })

      const response = await app.get(`${endpointUrl}names`).set('Cookie', [`accessToken=${tutorAccessToken}`])

      expect(response.statusCode).toBe(200)
      expect(response.body).toEqual([
        {
          _id: category._id.toString(),
          name: category.name
        }
      ])
    })

    it('should reject a request without authentication', async () => {
      const response = await app.get(`${endpointUrl}names`)

      expect(response.statusCode).toBe(401)
    })

    it('should reject users with unauthorized roles', async () => {
      const response = await app.get(`${endpointUrl}names`).set('Cookie', [`accessToken=${adminAccessToken}`])

      expect(response.statusCode).toBe(403)
    })

    it('should reject unsupported query parameters', async () => {
      const response = await app
        .get(`${endpointUrl}names`)
        .query({ name: 'math' })
        .set('Cookie', [`accessToken=${studentAccessToken}`])

      expectError(400, BAD_REQUEST, response)
    })
  })

  describe(`GET ${endpointUrl}:id`, () => {
    it('should get a category by ID', async () => {
      const createdCategory = await Category.create(categoryData)

      const response = await app
        .get(`${endpointUrl}${createdCategory._id}`)
        .set('Cookie', [`accessToken=${adminAccessToken}`])

      expect(response.statusCode).toBe(200)
      expect(response.body).toMatchObject({
        _id: createdCategory._id.toString(),
        name: categoryData.name,
        appearance: categoryData.appearance
      })
    })

    it('should return 404 when category does not exist', async () => {
      const response = await app
        .get(`${endpointUrl}507f1f77bcf86cd799439011`)
        .set('Cookie', [`accessToken=${adminAccessToken}`])

      expectError(404, DOCUMENT_NOT_FOUND(['Category']), response)
    })

    it('should return 400 for an invalid category ID', async () => {
      const response = await app.get(`${endpointUrl}invalid-id`).set('Cookie', [`accessToken=${adminAccessToken}`])

      expectError(400, INVALID_ID, response)
    })

    it('should reject a request without authentication', async () => {
      const createdCategory = await Category.create(categoryData)

      const response = await app.get(`${endpointUrl}${createdCategory._id}`)

      expect(response.statusCode).toBe(401)
    })

    it('should allow a student to get a category', async () => {
      const createdCategory = await Category.create(categoryData)

      const response = await app
        .get(`${endpointUrl}${createdCategory._id}`)
        .set('Cookie', [`accessToken=${studentAccessToken}`])

      expect(response.statusCode).toBe(200)
      expect(response.body.name).toBe(categoryData.name)
    })

    it('should allow a tutor to get a category', async () => {
      const createdCategory = await Category.create(categoryData)

      const response = await app
        .get(`${endpointUrl}${createdCategory._id}`)
        .set('Cookie', [`accessToken=${tutorAccessToken}`])

      expect(response.statusCode).toBe(200)
      expect(response.body.name).toBe(categoryData.name)
    })

    it('should keep category names available after adding get by id', async () => {
      const category = await Category.create({ name: 'Physics' })

      const response = await app.get(`${endpointUrl}names`).set('Cookie', [`accessToken=${studentAccessToken}`])

      expect(response.statusCode).toBe(200)
      expect(response.body).toEqual([{ _id: category._id.toString(), name: category.name }])
    })
  })
})

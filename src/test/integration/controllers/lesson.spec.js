const { serverInit, serverCleanup, stopServer } = require('~/test/setup')
const { expectError } = require('~/test/helpers')
const { BAD_REQUEST, FORBIDDEN, UNAUTHORIZED } = require('~/consts/errors')
const {
  roles: { TUTOR }
} = require('~/consts/auth')
const testUserAuthentication = require('~/utils/testUserAuth')
const TokenService = require('~/services/token')
const Lesson = require('~/models/lesson')
const ResourcesCategory = require('~/models/resourcesCategory')

const endpointUrl = '/lessons/'
const lessonData = {
  title: 'Algebra Basics',
  description: 'Introduction to algebra',
  content: 'This lesson introduces variables, expressions, and basic algebraic equations.'
}
const otherTutorUserData = {
  role: TUTOR,
  firstName: 'Other',
  lastName: 'Tutor',
  email: 'other.tutor.lessons@gmail.com',
  password: 'Qwerty123@',
  appLanguage: 'en',
  isEmailConfirmed: true,
  lastLogin: new Date().toJSON(),
  lastLoginAs: TUTOR
}
const studentUserData = {
  role: 'student',
  firstName: 'Student',
  lastName: 'User',
  email: 'student.lessons@gmail.com',
  password: 'Qwerty123@',
  appLanguage: 'en',
  isEmailConfirmed: true,
  lastLogin: new Date().toJSON(),
  lastLoginAs: 'student'
}

describe('Lesson controller', () => {
  let app, server, accessToken, currentUser

  beforeAll(async () => {
    ;({ app, server } = await serverInit())
  })

  beforeEach(async () => {
    accessToken = await testUserAuthentication(app, { role: TUTOR })
    currentUser = TokenService.validateAccessToken(accessToken)
  })

  afterEach(async () => {
    await serverCleanup()
  })

  afterAll(async () => {
    await stopServer(server)
  })

  describe(`GET ${endpointUrl}`, () => {
    it('returns lessons with the frontend list shape and populated category', async () => {
      const category = await ResourcesCategory.create({
        name: 'Algebra',
        author: currentUser.id
      })
      const lesson = await Lesson.create({
        ...lessonData,
        author: currentUser.id,
        category: category._id
      })

      const response = await app.get(endpointUrl).set('Cookie', [`accessToken=${accessToken}`])

      expect(response.statusCode).toBe(200)
      expect(response.body).toMatchObject({
        count: 1,
        items: [
          {
            _id: lesson._id.toString(),
            title: lessonData.title,
            description: lessonData.description,
            content: lessonData.content,
            author: currentUser.id,
            category: {
              _id: category._id.toString(),
              name: category.name
            }
          }
        ]
      })
    })

    it('returns an empty list when no lessons match', async () => {
      const response = await app
        .get(endpointUrl)
        .query({ title: 'missing' })
        .set('Cookie', [`accessToken=${accessToken}`])

      expect(response.statusCode).toBe(200)
      expect(response.body).toEqual({ count: 0, items: [] })
    })

    it('requires authentication', async () => {
      const response = await app.get(endpointUrl)

      expectError(401, UNAUTHORIZED, response)
    })

    it('allows only tutors to retrieve lessons', async () => {
      const studentAccessToken = await testUserAuthentication(app, studentUserData)
      const response = await app.get(endpointUrl).set('Cookie', [`accessToken=${studentAccessToken}`])

      expectError(403, FORBIDDEN, response)
    })

    it('returns only lessons owned by the authenticated tutor', async () => {
      const otherTutorAccessToken = await testUserAuthentication(app, otherTutorUserData)
      const otherTutor = TokenService.validateAccessToken(otherTutorAccessToken)
      const ownLesson = await Lesson.create({ ...lessonData, title: 'My lesson', author: currentUser.id })
      await Lesson.create({ ...lessonData, title: 'Other lesson', author: otherTutor.id })

      const response = await app.get(endpointUrl).set('Cookie', [`accessToken=${accessToken}`])

      expect(response.statusCode).toBe(200)
      expect(response.body.count).toBe(1)
      expect(response.body.items.map(({ _id }) => _id)).toEqual([ownLesson._id.toString()])
    })

    it('supports title and category filters together with sorting and pagination', async () => {
      const category = await ResourcesCategory.create({
        name: 'Algebra',
        author: currentUser.id
      })
      await Lesson.create([
        { ...lessonData, title: 'Advanced algebra', category: category._id, author: currentUser.id },
        { ...lessonData, title: 'Algebra Basics', category: category._id, author: currentUser.id },
        { ...lessonData, title: 'Biology Basics', category: category._id, author: currentUser.id }
      ])

      const response = await app
        .get(endpointUrl)
        .query({
          title: 'algebra',
          categories: category._id.toString(),
          sort: { order: 'asc', orderBy: 'title' },
          skip: 1,
          limit: 1
        })
        .set('Cookie', [`accessToken=${accessToken}`])

      expect(response.statusCode).toBe(200)
      expect(response.body.count).toBe(2)
      expect(response.body.items.map(({ title }) => title)).toEqual(['Algebra Basics'])
    })

    it('filters lessons by multiple categories and uncategorized lessons', async () => {
      const firstCategory = await ResourcesCategory.create({
        name: 'Algebra',
        author: currentUser.id
      })
      const secondCategory = await ResourcesCategory.create({
        name: 'Geometry',
        author: currentUser.id
      })
      await Lesson.create([
        { ...lessonData, title: 'Algebra lesson', category: firstCategory._id, author: currentUser.id },
        { ...lessonData, title: 'Geometry lesson', category: secondCategory._id, author: currentUser.id },
        { ...lessonData, title: 'Uncategorized lesson', author: currentUser.id }
      ])

      const multipleCategoriesResponse = await app
        .get(endpointUrl)
        .query({
          categories: [firstCategory._id.toString(), secondCategory._id.toString()]
        })
        .set('Cookie', [`accessToken=${accessToken}`])

      expect(multipleCategoriesResponse.statusCode).toBe(200)
      expect(multipleCategoriesResponse.body.count).toBe(2)
      expect(multipleCategoriesResponse.body.items.map(({ title }) => title).sort()).toEqual([
        'Algebra lesson',
        'Geometry lesson'
      ])

      const uncategorizedResponse = await app
        .get(endpointUrl)
        .query({ categories: 'null' })
        .set('Cookie', [`accessToken=${accessToken}`])

      expect(uncategorizedResponse.statusCode).toBe(200)
      expect(uncategorizedResponse.body.count).toBe(1)
      expect(uncategorizedResponse.body.items[0].title).toBe('Uncategorized lesson')
    })

    it('rejects invalid query parameters', async () => {
      const invalidQueries = [
        { limit: 0 },
        { skip: -1 },
        { sort: { order: 'sideways', orderBy: 'title' } },
        { categories: 'not-an-object-id' },
        { unknown: 'value' }
      ]

      for (const query of invalidQueries) {
        const response = await app
          .get(endpointUrl)
          .query(query)
          .set('Cookie', [`accessToken=${accessToken}`])

        expectError(400, BAD_REQUEST, response)
      }
    })
  })
})

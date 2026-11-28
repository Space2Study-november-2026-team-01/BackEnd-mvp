const mongoose = require('mongoose')
const databaseInitialization = require('~/initialization/database')
const { serverCleanup } = require('~/test/setup')
const Category = require('~/models/category')
const Subject = require('~/models/subject')

describe('Subject model', () => {
  let category

  beforeAll(async () => {
    await databaseInitialization()
  })

  beforeEach(async () => {
    category = await Category.create({ name: 'Mathematics' })
  })

  afterEach(async () => {
    await serverCleanup()
  })

  afterAll(async () => {
    await mongoose.connection.close()
  })

  it('should create a subject with name and category', async () => {
    const subject = await Subject.create({
      name: 'Algebra',
      category: category._id
    })
    const saved = await Subject.findById(subject._id).lean().exec()

    expect(saved).toMatchObject({
      name: 'Algebra',
      category: category._id
    })
  })

  it('should reference an existing category', async () => {
    const subject = await Subject.create({
      name: 'Geometry',
      category: category._id
    })
    const populated = await Subject.findById(subject._id).populate('category').exec()

    expect(populated.category.name).toBe('Mathematics')
  })

  it('should reject a subject without a name', async () => {
    const subject = new Subject({ category: category._id })

    await expect(subject.validate()).rejects.toMatchObject({
      name: 'ValidationError',
      errors: { name: expect.anything() }
    })
  })

  it('should reject a subject without a category', async () => {
    const subject = new Subject({ name: 'Algebra' })

    await expect(subject.validate()).rejects.toMatchObject({
      name: 'ValidationError',
      errors: { category: expect.anything() }
    })
  })

  it('should reject a duplicate subject name', async () => {
    await Subject.createIndexes()
    await Subject.create({ name: 'Algebra', category: category._id })

    await expect(Subject.create({ name: 'Algebra', category: category._id })).rejects.toMatchObject({ code: 11000 })
  })
})

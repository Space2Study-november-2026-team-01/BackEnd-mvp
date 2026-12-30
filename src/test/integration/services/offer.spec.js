require('~/initialization/envSetup')

const mongoose = require('mongoose')
const { serverInit, serverCleanup, stopServer } = require('~/test/setup')
const offerService = require('~/services/offer')
const Offer = require('~/models/offer')
const User = require('~/models/user')
const Category = require('~/models/category')
const Subject = require('~/models/subject')
const offerAggregateOptions = require('~/utils/offers/offerAggregateOptions')

describe('Offer service', () => {
  let server

  beforeAll(async () => {
    ;({ server } = await serverInit())
  })

  afterEach(async () => {
    await serverCleanup()
  })

  afterAll(async () => {
    await stopServer(server)
  })

  describe('createOffer', () => {
    it('should create new offer', async () => {
      const authorData = {
        role: ['tutor'],
        firstName: 'Test',
        lastName: 'Author',
        email: 'test.author@gmail.com',
        password: 'testpass_135'
      }

      const author = await User.create(authorData)
      const offerData = {
        price: 100,
        proficiencyLevel: 'Advanced',
        title: 'English lessons',
        description: 'English lessons for beginners',
        languages: ['English', 'Ukrainian'],
        status: 'active',
        FAQ: [
          {
            question: 'How are lessons conducted?',
            answer: 'Online'
          }
        ]
      }
      const result = await offerService.createOffer(author._id, 'tutor', offerData)

      const savedOffer = await Offer.findById(result._id).lean()

      expect(result).toMatchObject({
        author: author._id,
        authorRole: 'tutor',
        price: offerData.price,
        proficiencyLevel: offerData.proficiencyLevel,
        title: offerData.title,
        description: offerData.description,
        languages: offerData.languages,
        status: offerData.status
      })

      expect(savedOffer).toBeTruthy()

      expect(savedOffer).toMatchObject({
        author: author._id,
        authorRole: 'tutor',
        price: offerData.price,
        title: offerData.title,
        description: offerData.description
      })
    })
  })

  describe('getOffers', () => {
    it('should get all offers', async () => {
      const author = await User.create({
        role: ['tutor'],
        firstName: 'Test',
        lastName: 'Author',
        email: 'test.author@gmail.com',
        password: 'testpass_135'
      })

      const offer = await offerService.createOffer(author._id, 'tutor', {
        title: 'English lessons',
        price: 100
      })

      const result = await offerService.getOffers([{ $match: {} }])

      expect(result._id.toString()).toBe(offer._id.toString())
      expect(result.title).toBe('English lessons')
    })
  })

  describe('getOfferById', () => {
    it('should get an offer by ID', async () => {
      const author = await User.create({
        role: ['tutor'],
        firstName: 'Test',
        lastName: 'Author',
        email: 'test.author@gmail.com',
        password: 'testpass_135'
      })

      const offer = await offerService.createOffer(author._id, 'tutor', {
        title: 'English lessons',
        price: 100
      })

      const result = await offerService.getOfferById(offer._id)

      expect(result).toBeDefined()
      expect(result._id.toString()).toBe(offer._id.toString())
      expect(result.title).toBe('English lessons')
      expect(result.author.firstName).toBe('Test')
      expect(result.author.lastName).toBe('Author')
    })

    it('should throw Document not found', async () => {
      const nonExistentId = new mongoose.Types.ObjectId()

      await expect(offerService.getOfferById(nonExistentId)).rejects.toMatchObject({
        code: 'DOCUMENT_NOT_FOUND'
      })
    })
  })

  describe('deleteOffer', () => {
    it('should delete offer by ID', async () => {
      const author = await User.create({
        role: ['tutor'],
        firstName: 'Test',
        lastName: 'Author',
        email: 'test.author@gmail.com',
        password: 'testpass_135'
      })

      const offer = await offerService.createOffer(author._id, 'tutor', {
        title: 'English lessons',
        price: 100
      })

      await offerService.deleteOffer(offer._id, author._id)

      const deletedOffer = await Offer.findById(offer._id)

      expect(deletedOffer).toBeNull()
    })
  })

  describe('offer author involvement', () => {
    const createUser = (email, firstName) =>
      User.create({
        role: ['tutor'],
        firstName,
        lastName: 'Test',
        email,
        password: 'testpass_135'
      })

    it('should update an offer by its author', async () => {
      const author = await createUser('author.update@gmail.com', 'Author')
      const offer = await offerService.createOffer(author._id, 'tutor', {
        title: 'English lessons',
        price: 100
      })

      await offerService.updateOffer(offer._id, author._id, {
        title: 'Updated English lessons'
      })

      const updatedOffer = await Offer.findById(offer._id)

      expect(updatedOffer.title).toBe('Updated English lessons')
    })

    it('should forbid updating an offer by a non-author', async () => {
      const author = await createUser('author.forbid.update@gmail.com', 'Author')
      const anotherUser = await createUser('another.update@gmail.com', 'Another')
      const offer = await offerService.createOffer(author._id, 'tutor', {
        title: 'English lessons',
        price: 100
      })

      await expect(
        offerService.updateOffer(offer._id, anotherUser._id, {
          title: 'Updated English lessons'
        })
      ).rejects.toMatchObject({ status: 403, code: 'FORBIDDEN' })
    })

    it('should forbid deleting an offer by a non-author', async () => {
      const author = await createUser('author.forbid.delete@gmail.com', 'Author')
      const anotherUser = await createUser('another.delete@gmail.com', 'Another')
      const offer = await offerService.createOffer(author._id, 'tutor', {
        title: 'English lessons',
        price: 100
      })

      await expect(offerService.deleteOffer(offer._id, anotherUser._id)).rejects.toMatchObject({
        status: 403,
        code: 'FORBIDDEN'
      })
      expect(await Offer.findById(offer._id)).not.toBeNull()
    })

    it('should return not found when updating a missing offer', async () => {
      const author = await createUser('author.missing.update@gmail.com', 'Author')

      await expect(
        offerService.updateOffer(new mongoose.Types.ObjectId(), author._id, { title: 'Missing' })
      ).rejects.toMatchObject({ status: 404, code: 'DOCUMENT_NOT_FOUND' })
    })
  })

  describe('category and subject', () => {
    const createAuthor = () =>
      User.create({
        role: ['tutor'],
        firstName: 'Test',
        lastName: 'Author',
        email: 'test.author@gmail.com',
        password: 'testpass_135'
      })

    const createCategoryAndSubject = async () => {
      const category = await Category.create({ name: 'Languages' })
      const subject = await Subject.create({ name: 'English', category: category._id })
      return { category, subject }
    }

    it('should save category and subject when creating an offer', async () => {
      const author = await createAuthor()
      const { category, subject } = await createCategoryAndSubject()

      const offer = await offerService.createOffer(author._id, 'tutor', {
        title: 'Lessons',
        price: 100,
        category: category._id,
        subject: subject._id
      })

      const savedOffer = await Offer.findById(offer._id).lean()

      expect(savedOffer.category.toString()).toBe(category._id.toString())
      expect(savedOffer.subject.toString()).toBe(subject._id.toString())
    })

    it('should return populated category and subject in getOfferById', async () => {
      const author = await createAuthor()
      const { category, subject } = await createCategoryAndSubject()

      const offer = await offerService.createOffer(author._id, 'tutor', {
        title: 'Lessons',
        price: 100,
        category: category._id,
        subject: subject._id
      })

      const result = await offerService.getOfferById(offer._id)

      expect(result.category.name).toBe('Languages')
      expect(result.subject.name).toBe('English')
    })

    it('should return category and subject in aggregated offers and keep offers without them', async () => {
      const author = await createAuthor()
      const { category, subject } = await createCategoryAndSubject()

      await offerService.createOffer(author._id, 'tutor', {
        title: 'With subject',
        price: 100,
        category: category._id,
        subject: subject._id
      })
      await offerService.createOffer(author._id, 'tutor', { title: 'Without subject', price: 50 })

      const { count, items } = await offerService.getOffers(offerAggregateOptions({}, {}))

      const withSubject = items.find((item) => item.title === 'With subject')
      const withoutSubject = items.find((item) => item.title === 'Without subject')

      expect(count).toBe(2)
      expect(withSubject.category.name).toBe('Languages')
      expect(withSubject.subject.name).toBe('English')
      expect(withoutSubject.category).toBeUndefined()
      expect(withoutSubject.subject).toBeUndefined()
    })

    it('should find author offers by subject name', async () => {
      const author = await createAuthor()
      const { category, subject } = await createCategoryAndSubject()

      await offerService.createOffer(author._id, 'tutor', {
        title: 'Lessons',
        price: 100,
        category: category._id,
        subject: subject._id
      })
      await offerService.createOffer(author._id, 'tutor', { title: 'Other', price: 50 })

      const pipeline = offerAggregateOptions({ search: 'Engl' }, { id: author._id.toString() })
      const { count, items } = await offerService.getOffers(pipeline)

      expect(count).toBe(1)
      expect(items[0].title).toBe('Lessons')
    })
  })
})

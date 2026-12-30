const mongoose = require('mongoose')
const Quiz = require('~/models/quiz')
const {
  enums: { RESOURCES_TYPES_ENUM }
} = require('~/consts/validation')
const { QUIZ, QUESTION, USER, RESOURCES_CATEGORY } = require('~/consts/models')

const createQuiz = (overrides = {}) =>
  new Quiz({
    title: 'Algebra basics',
    description: 'Questions covering basic algebra concepts.',
    items: [new mongoose.Types.ObjectId()],
    author: new mongoose.Types.ObjectId(),
    ...overrides
  })

describe('Quiz model', () => {
  it('should register the Quiz model and use the expected references', () => {
    expect(Quiz.modelName).toBe(QUIZ)
    expect(Quiz.schema.path('author').instance).toBe('ObjectID')
    expect(Quiz.schema.path('author').options.ref).toBe(USER)
    expect(Quiz.schema.path('category').instance).toBe('ObjectID')
    expect(Quiz.schema.path('category').options.ref).toBe(RESOURCES_CATEGORY)
    expect(Quiz.schema.path('items').caster.options.ref).toBe(QUESTION)
  })

  it('should create a valid quiz with successful defaults', () => {
    const quiz = createQuiz()

    expect(quiz.validateSync()).toBeUndefined()
    expect(quiz.category).toBeNull()
    expect(quiz.resourceType).toBe('quizzes')
    expect(quiz.settings.pointValues).toBe(false)
    expect(quiz.settings.scoredUnscoredResponses).toBe(false)
    expect(quiz.settings.correctAnswers).toBe(false)
    expect(quiz.settings.shuffleQuestions).toBe(false)
    expect(quiz.settings.quizView).toBe('scroll')
  })

  it('should require title, items, and author', () => {
    const error = new Quiz().validateSync()

    expect(error.errors.title).toBeDefined()
    expect(error.errors.items).toBeDefined()
    expect(error.errors.author).toBeDefined()
  })

  it('should accept title and description length boundaries', () => {
    expect(createQuiz({ title: 'T', description: 'D'.repeat(150) }).validateSync()).toBeUndefined()
    expect(createQuiz({ title: 'T'.repeat(100), description: undefined }).validateSync()).toBeUndefined()
  })

  it('should reject title and description outside their boundaries', () => {
    const error = createQuiz({
      title: 'T'.repeat(101),
      description: 'D'.repeat(151)
    }).validateSync()

    expect(error.errors.title).toBeDefined()
    expect(error.errors.description).toBeDefined()
    expect(createQuiz({ title: '' }).validateSync().errors.title).toBeDefined()
  })

  it('should reject empty or invalid items arrays', () => {
    expect(createQuiz({ items: [] }).validateSync().errors.items).toBeDefined()
    expect(createQuiz({ items: ['not-an-object-id'] }).validateSync().errors.items).toBeDefined()
  })

  it('should cast question, author, and category IDs to ObjectIds', () => {
    const item = new mongoose.Types.ObjectId()
    const author = new mongoose.Types.ObjectId()
    const category = new mongoose.Types.ObjectId()
    const quiz = createQuiz({
      items: [item.toString()],
      author: author.toString(),
      category: category.toString()
    })

    expect(quiz.validateSync()).toBeUndefined()
    expect(quiz.items[0]).toBeInstanceOf(mongoose.Types.ObjectId)
    expect(quiz.author).toBeInstanceOf(mongoose.Types.ObjectId)
    expect(quiz.category).toBeInstanceOf(mongoose.Types.ObjectId)
  })

  it('should reject invalid author, category, and items values', () => {
    const error = createQuiz({
      author: 'not-an-object-id',
      category: 'not-an-object-id',
      items: ['not-an-object-id']
    }).validateSync()

    expect(error.errors.author).toBeDefined()
    expect(error.errors.category).toBeDefined()
    expect(error.errors.items).toBeDefined()
  })

  it('should validate resource types and apply the quizzes default', () => {
    expect(createQuiz({ resourceType: 'quizzes' }).validateSync()).toBeUndefined()
    expect(createQuiz({ resourceType: 'invalid' }).validateSync().errors.resourceType).toBeDefined()
    expect(RESOURCES_TYPES_ENUM).toContain('quizzes')
  })

  it('should validate quiz settings and supported frontend defaults', () => {
    const omittedSettingsQuiz = createQuiz()

    expect(omittedSettingsQuiz.validateSync()).toBeUndefined()
    expect(omittedSettingsQuiz.settings.pointValues).toBe(false)
    expect(omittedSettingsQuiz.settings.scoredUnscoredResponses).toBe(false)
    expect(omittedSettingsQuiz.settings.correctAnswers).toBe(false)
    expect(omittedSettingsQuiz.settings.shuffleQuestions).toBe(false)
    expect(omittedSettingsQuiz.settings.quizView).toBe('scroll')

    const acceptedInputs = ['Stepper', 'stepper', 'Scroll', 'scroll']
    acceptedInputs.forEach((quizView) => {
      const quiz = createQuiz({ settings: { quizView } })
      expect(quiz.validateSync()).toBeUndefined()
      expect(quiz.settings.quizView).toBe(quizView.toLowerCase())
    })

    const unsupportedQuiz = createQuiz({ settings: { quizView: 'grid' } })
    expect(unsupportedQuiz.validateSync().errors['settings.quizView']).toBeDefined()
  })

  it('should reject invalid values for every boolean setting', () => {
    const booleanFields = ['pointValues', 'scoredUnscoredResponses', 'correctAnswers', 'shuffleQuestions']
    const invalidValues = ['invalid', 1, null]

    booleanFields.forEach((field) => {
      invalidValues.forEach((invalidValue) => {
        const quiz = createQuiz({ settings: { [field]: invalidValue } })
        const error = quiz.validateSync()

        expect(error.errors[`settings.${field}`]).toBeDefined()
      })
    })
  })
})

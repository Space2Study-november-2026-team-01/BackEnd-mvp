const { Schema, model } = require('mongoose')

const {
  enums: { QUIZ_VIEW_ENUM, RESOURCES_TYPES_ENUM }
} = require('~/consts/validation')
const { QUIZ, QUESTION, USER, RESOURCES_CATEGORY } = require('~/consts/models')
const {
  FIELD_CANNOT_BE_EMPTY,
  FIELD_CANNOT_BE_LONGER,
  FIELD_CANNOT_BE_SHORTER,
  FIELD_MUST_BE_SELECTED,
  ENUM_CAN_BE_ONE_OF,
  FIELD_IS_NOT_OF_PROPER_TYPE
} = require('~/consts/errors')

const quizViewValues = QUIZ_VIEW_ENUM.map((view) => view.toLowerCase())
const strictBooleanSetting = (field) => ({
  type: Boolean,
  default: false,
  set: (value) => {
    if (typeof value !== 'boolean') {
      throw new Error(FIELD_IS_NOT_OF_PROPER_TYPE(field, 'boolean').message)
    }
    return value
  },
  validate: {
    validator: (value) => typeof value === 'boolean',
    message: FIELD_IS_NOT_OF_PROPER_TYPE(field, 'boolean').message
  }
})

const quizSettingsSchema = new Schema(
  {
    pointValues: strictBooleanSetting('pointValues'),
    scoredUnscoredResponses: strictBooleanSetting('scoredUnscoredResponses'),
    correctAnswers: strictBooleanSetting('correctAnswers'),
    shuffleQuestions: strictBooleanSetting('shuffleQuestions'),
    quizView: {
      type: String,
      enum: {
        values: quizViewValues,
        message: ENUM_CAN_BE_ONE_OF('quiz view', quizViewValues)
      },
      set: (value) => {
        if (typeof value !== 'string') return value

        const normalizedValue = value.toLowerCase()
        return quizViewValues.includes(normalizedValue) ? normalizedValue : value
      },
      default: 'scroll'
    }
  },
  { _id: false }
)

const quizSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, FIELD_CANNOT_BE_EMPTY('title')],
      minLength: [1, FIELD_CANNOT_BE_SHORTER('title', 1)],
      maxLength: [100, FIELD_CANNOT_BE_LONGER('title', 100)]
    },
    description: {
      type: String,
      maxLength: [150, FIELD_CANNOT_BE_LONGER('description', 150)]
    },
    items: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: QUESTION
        }
      ],
      required: [true, FIELD_CANNOT_BE_EMPTY('items')],
      // This is a model-level implementation decision: quizzes require at least one question.
      // The issue itself only requires items to be present.
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: FIELD_MUST_BE_SELECTED('items')
      }
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: USER,
      required: [true, FIELD_CANNOT_BE_EMPTY('author')]
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: RESOURCES_CATEGORY,
      default: null
    },
    resourceType: {
      type: String,
      enum: {
        values: RESOURCES_TYPES_ENUM,
        message: ENUM_CAN_BE_ONE_OF('resource type', RESOURCES_TYPES_ENUM)
      },
      default: RESOURCES_TYPES_ENUM.find((resourceType) => resourceType === 'quizzes')
    },
    settings: {
      type: quizSettingsSchema,
      default: () => ({})
    }
  },
  { timestamps: true, versionKey: false }
)

module.exports = model(QUIZ, quizSchema)

const mongoose = require('mongoose')

const validationMiddleware = require('~/middlewares/validation')
const { INVALID_ID, FIELD_IS_NOT_OF_PROPER_TYPE } = require('~/consts/errors')
const { createBadRequestError, createError } = require('~/utils/errorsHelper')

const allowedFields = new Set(['name', 'category'])

const subjectUpdateValidation = (req, res, next) => {
  const { body } = req

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createBadRequestError()
  }

  const fields = Object.keys(body)

  if (!fields.length || fields.some((field) => !allowedFields.has(field))) {
    throw createBadRequestError()
  }

  for (const field of fields) {
    if (typeof body[field] !== 'string') {
      throw createError(422, FIELD_IS_NOT_OF_PROPER_TYPE(field, 'string'))
    }
  }

  const schema = fields.reduce((result, field) => {
    result[field] = { type: 'string' }
    return result
  }, {})

  validationMiddleware(schema)(req, res, () => {
    if (Object.hasOwn(body, 'category') && !mongoose.Types.ObjectId.isValid(body.category)) {
      throw createError(400, INVALID_ID)
    }

    next()
  })
}

module.exports = subjectUpdateValidation

const mongoose = require('mongoose')
const { INVALID_ID } = require('~/consts/errors')
const { createError } = require('~/utils/errorsHelper')

const subjectCreateValidation = (req, _res, next) => {
  const { category } = req.body || {}

  if (category && !mongoose.Types.ObjectId.isValid(category)) {
    throw createError(400, INVALID_ID)
  }

  next()
}

module.exports = subjectCreateValidation

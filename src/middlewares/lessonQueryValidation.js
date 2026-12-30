const mongoose = require('mongoose')
const { BAD_REQUEST } = require('~/consts/errors')
const { createError } = require('~/utils/errorsHelper')

const allowedQueryKeys = new Set(['title', 'categories', 'sort', 'skip', 'limit'])
const sortableFields = new Set([
  '_id',
  'author',
  'category',
  'content',
  'createdAt',
  'description',
  'resourceType',
  'title',
  'updatedAt'
])

const badRequest = () => createError(400, BAD_REQUEST)

const parseSort = (sort) => {
  if (typeof sort !== 'string') {
    return sort
  }

  try {
    return JSON.parse(sort)
  } catch {
    throw badRequest()
  }
}

const validateInteger = (value, minimum) => {
  const parsedValue = Number(value)

  if (
    typeof value !== 'string' ||
    !/^\d+$/.test(value) ||
    !Number.isSafeInteger(parsedValue) ||
    parsedValue < minimum
  ) {
    throw badRequest()
  }
}

const lessonQueryValidation = (req, _res, next) => {
  const query = req.query

  if (Object.keys(query).some((key) => !allowedQueryKeys.has(key))) {
    throw badRequest()
  }

  if (query.title !== undefined && typeof query.title !== 'string') {
    throw badRequest()
  }

  if (query.skip !== undefined) {
    validateInteger(query.skip, 0)
  }

  if (query.limit !== undefined) {
    validateInteger(query.limit, 1)
  }

  if (query.categories !== undefined) {
    const categories = Array.isArray(query.categories) ? query.categories : [query.categories]

    if (
      categories.length === 0 ||
      categories.some((category) => category !== 'null' && !mongoose.Types.ObjectId.isValid(category))
    ) {
      throw badRequest()
    }
  }

  if (query.sort !== undefined) {
    const sort = parseSort(query.sort)
    const sortFields = sort && typeof sort === 'object' && !Array.isArray(sort) ? Object.keys(sort) : []

    if (
      !sort ||
      typeof sort !== 'object' ||
      Array.isArray(sort) ||
      sortFields.some((field) => !['order', 'orderBy'].includes(field)) ||
      (sort.order !== undefined && !['asc', 'desc'].includes(sort.order)) ||
      (sort.orderBy !== undefined && !sortableFields.has(sort.orderBy))
    ) {
      throw badRequest()
    }
  }

  next()
}

module.exports = lessonQueryValidation

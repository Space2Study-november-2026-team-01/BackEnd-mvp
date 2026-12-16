const Category = require('~/models/category')
const { createError } = require('~/utils/errorsHelper')
const { DOCUMENT_NOT_FOUND } = require('~/consts/errors')

const categoryService = {
  createCategory: async (data) => {
    return await Category.create(data)
  },

  getCategoryById: async (id) => {
    const category = await Category.findById(id).lean().exec()

    if (!category) {
      throw createError(404, DOCUMENT_NOT_FOUND(['Category']))
    }

    return category
  }
}

module.exports = categoryService

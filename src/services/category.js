const Category = require('~/models/category')

const categoryService = {
  createCategory: async (data) => {
    return await Category.create(data)
  }
}

module.exports = categoryService

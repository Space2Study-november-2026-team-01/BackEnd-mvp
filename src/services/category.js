const Category = require('~/models/category')

const categoryService = {
  createCategory: async (data) => {
    return await Category.create(data)
  },

  getCategoriesNames: async () => {
    return await Category.find().select('_id name').lean().exec()
  }
}

module.exports = categoryService

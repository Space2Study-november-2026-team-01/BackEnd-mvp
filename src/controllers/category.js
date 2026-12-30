const categoryService = require('~/services/category')
const { createBadRequestError } = require('~/utils/errorsHelper')

const createCategory = async (req, res) => {
  const data = req.body

  const newCategory = await categoryService.createCategory(data)

  res.status(201).json(newCategory)
}

const getCategories = async (_req, res) => {
  const categories = await categoryService.getCategories()

  res.status(200).json(categories)
}

const getCategoriesNames = async (req, res) => {
  if (Object.keys(req.query).length) {
    throw createBadRequestError()
  }

  const categoriesNames = await categoryService.getCategoriesNames()

  res.status(200).json(categoriesNames)
}

const getCategoryById = async (req, res) => {
  const { id } = req.params

  const category = await categoryService.getCategoryById(id)

  res.status(200).json(category)
}

module.exports = {
  createCategory,
  getCategories,
  getCategoriesNames,
  getCategoryById
}

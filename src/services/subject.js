const Subject = require('~/models/subject')
const { DOCUMENT_NOT_FOUND } = require('~/consts/errors')
const { createError } = require('~/utils/errorsHelper')

const subjectService = {
  getNamesByCategoryId: async (categoryId) => {
    const filter = categoryId ? { category: categoryId } : {}

    return await Subject.find(filter).select('_id name').lean().exec()
  },

  getSubjects: async () => {
    return await Subject.find().lean().exec()
  },

  getSubjectById: async (id) => {
    const subject = await Subject.findById(id).lean().exec()

    if (!subject) {
      throw createError(404, DOCUMENT_NOT_FOUND([Subject.modelName]))
    }

    return subject
  },

  createSubject: async (data) => {
    const { name, category } = data

    return await Subject.create({
      name,
      category
    })
  },

  deleteSubject: async (id) => {
    const subject = await Subject.findByIdAndDelete(id).exec()

    if (!subject) {
      throw createError(404, DOCUMENT_NOT_FOUND([Subject.modelName]))
    }
  }
}

module.exports = subjectService

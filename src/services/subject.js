const Subject = require('~/models/subject')
const { DOCUMENT_NOT_FOUND } = require('~/consts/errors')
const { createError } = require('~/utils/errorsHelper')

const subjectService = {
  getSubjects: async () => {
    return await Subject.find().exec()
  },

  deleteSubject: async (id) => {
    const subject = await Subject.findByIdAndDelete(id).exec()

    if (!subject) {
      throw createError(404, DOCUMENT_NOT_FOUND([Subject.modelName]))
    }
  },

  createSubject: async (data) => {
    const { name, category } = data

    return await Subject.create({
      name,
      category
    })
  },

  getSubjectById: async (id) => {
    const subject = await Subject.findById(id).exec()

    if (!subject) {
      throw createError(404, DOCUMENT_NOT_FOUND([Subject.modelName]))
    }

    return subject
  }
}

module.exports = subjectService

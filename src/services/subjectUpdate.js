const Subject = require('~/models/subject')
const { DOCUMENT_NOT_FOUND } = require('~/consts/errors')
const { createError } = require('~/utils/errorsHelper')

const subjectUpdateService = {
  updateSubject: async (id, updateData) => {
    const updatedSubject = await Subject.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true
    })
      .lean()
      .exec()

    if (!updatedSubject) {
      throw createError(404, DOCUMENT_NOT_FOUND([Subject.modelName]))
    }

    return updatedSubject
  }
}

module.exports = subjectUpdateService

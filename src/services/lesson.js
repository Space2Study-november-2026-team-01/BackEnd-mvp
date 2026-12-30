const Lesson = require('~/models/lesson')
const { DOCUMENT_NOT_FOUND } = require('~/consts/errors')
const { createError, createForbiddenError } = require('~/utils/errorsHelper')
const { roles } = require('~/consts/auth')

const lessonService = {
  deleteLesson: async (id, currentUserId, role) => {
    const lesson = await Lesson.findById(id).exec()

    if (!lesson) {
      throw createError(404, DOCUMENT_NOT_FOUND([Lesson.modelName]))
    }

    if (role !== roles.ADMIN && lesson.author.toString() !== currentUserId) {
      throw createForbiddenError()
    }

    await Lesson.findByIdAndDelete(id).exec()
  }
}

module.exports = lessonService

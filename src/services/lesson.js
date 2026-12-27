const mongoose = require('mongoose')

const Lesson = require('~/models/lesson')
const { DOCUMENT_NOT_FOUND, INVALID_ID } = require('~/consts/errors')
const { createError } = require('~/utils/errorsHelper')

const lessonService = {
  getLessonById: async (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw createError(400, INVALID_ID)
    }

    const lesson = await Lesson.findById(id).lean().exec()

    if (!lesson) {
      throw createError(404, DOCUMENT_NOT_FOUND([Lesson.modelName]))
    }

    return lesson
  }
}

module.exports = lessonService

const mongoose = require('mongoose')

const Lesson = require('~/models/lesson')
const ResourcesCategory = require('~/models/resourcesCategory')
const { INVALID_ID, DOCUMENT_NOT_FOUND } = require('~/consts/errors')
const { createError, createForbiddenError } = require('~/utils/errorsHelper')
const { roles } = require('~/consts/auth')

const lessonService = {
  getLessons: async (match, sort, skip = 0, limit = 10) => {
    const items = await Lesson.find(match)
      .collation({ locale: 'en', strength: 1 })
      .populate({ path: 'category', select: '_id name' })
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean()
      .exec()
    const count = await Lesson.countDocuments(match)

    return { count, items }
  },

  createLesson: async (author, role, data) => {
    const { title, description, content, category } = data

    if (category) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        throw createError(400, INVALID_ID)
      }

      const resourcesCategory = await ResourcesCategory.findById(category).exec()

      if (!resourcesCategory) {
        throw createError(404, DOCUMENT_NOT_FOUND([ResourcesCategory.modelName]))
      }

      if (role === roles.TUTOR && resourcesCategory.author.toString() !== author) {
        throw createForbiddenError()
      }
    }

    return await Lesson.create({
      title,
      description,
      content,
      author,
      category: category || null
    })
  },

  getLessonById: async (id) => {
    const lesson = await Lesson.findById(id).lean().exec()

    if (!lesson) {
      throw createError(404, DOCUMENT_NOT_FOUND([Lesson.modelName]))
    }

    return lesson
  },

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

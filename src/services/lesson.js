const Lesson = require('~/models/lesson')
const ResourcesCategory = require('~/models/resourcesCategory')
const { createForbiddenError, createNotFoundError } = require('~/utils/errorsHelper')
const { roles } = require('~/consts/auth')

const lessonService = {
  createLesson: async (author, role, data) => {
    const { category } = data

    if (category) {
      const resourcesCategory = await ResourcesCategory.findById(category).exec()

      if (!resourcesCategory) {
        throw createNotFoundError()
      }

      if (role === roles.TUTOR && resourcesCategory.author.toString() !== author) {
        throw createForbiddenError()
      }
    }

    return await Lesson.create({
      ...data,
      author,
      category: category || null
    })
  }
}

module.exports = lessonService

const Lesson = require('~/models/lesson')
const { createNotFoundError } = require('~/utils/errorsHelper')

const lessonService = {
  deleteLesson: async (id) => {
    const deletedLesson = await Lesson.findByIdAndDelete(id).exec()

    if (!deletedLesson) {
      throw createNotFoundError()
    }
  }
}

module.exports = lessonService

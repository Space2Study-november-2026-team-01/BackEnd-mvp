const lessonService = require('~/services/lesson')

const lessonController = {
  deleteLesson: async (req, res) => {
    const { id } = req.params

    await lessonService.deleteLesson(id)

    res.status(204).send()
  }
}

module.exports = lessonController

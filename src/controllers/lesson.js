const lessonService = require('~/services/lesson')

const lessonController = {
  deleteLesson: async (req, res) => {
    const { id } = req.params
    const { id: currentUserId, role } = req.user

    await lessonService.deleteLesson(id, currentUserId, role)

    res.status(204).send()
  }
}

module.exports = lessonController

const lessonService = require('~/services/lesson')

const lessonController = {
  createLesson: async (req, res) => {
    const { id: author, role } = req.user
    const data = req.body

    const newLesson = await lessonService.createLesson(author, role, data)

    res.status(201).send(newLesson)
  },

  getLessonById: async (req, res) => {
    const { id } = req.params
    const lesson = await lessonService.getLessonById(id)

    res.status(200).json(lesson)
  },

  deleteLesson: async (req, res) => {
    const { id } = req.params
    const { id: currentUserId, role } = req.user

    await lessonService.deleteLesson(id, currentUserId, role)

    res.status(204).send()
  }
}

module.exports = lessonController

const lessonService = require('~/services/lesson')

const lessonController = {
  createLesson: async (req, res) => {
    const { id: author, role } = req.user
    const data = req.body

    const newLesson = await lessonService.createLesson(author, role, data)

    res.status(201).send(newLesson)
  }
}

module.exports = lessonController

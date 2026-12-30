const lessonService = require('~/services/lesson')
const getCategoriesOptions = require('~/utils/getCategoriesOption')
const getMatchOptions = require('~/utils/getMatchOptions')
const getRegex = require('~/utils/getRegex')
const getSortOptions = require('~/utils/getSortOptions')
const escapeRegex = require('~/utils/escapeRegex')

const lessonController = {
  getLessons: async (req, res) => {
    const { id: author } = req.user
    const { title, sort, skip, limit, categories } = req.query
    const categoryOptions = getCategoriesOptions(categories)
    const titleFilter = title ? { ...getRegex(escapeRegex(title)), $options: 'i' } : undefined

    const match = getMatchOptions({
      author,
      title: titleFilter,
      category: categoryOptions?.length ? categoryOptions : undefined
    })

    const lessons = await lessonService.getLessons(
      match,
      getSortOptions(sort),
      skip === undefined ? 0 : Number.parseInt(skip, 10),
      limit === undefined ? 10 : Number.parseInt(limit, 10)
    )

    res.status(200).json(lessons)
  },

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

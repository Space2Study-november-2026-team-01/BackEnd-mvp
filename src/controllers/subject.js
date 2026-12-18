const subjectService = require('~/services/subject')

const deleteSubject = async (req, res) => {
  const { id } = req.params

  await subjectService.deleteSubject(id)

  res.status(204).end()
}

const createSubject = async (req, res) => {
  const subject = await subjectService.createSubject(req.body)

  res.status(201).json(subject)
}

module.exports = { deleteSubject, createSubject }

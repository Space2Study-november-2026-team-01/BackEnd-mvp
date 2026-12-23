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

const getSubjects = async (_req, res) => {
  const subjects = await subjectService.getSubjects()

  res.status(200).json(subjects)
}

const getSubjectById = async (req, res) => {
  const { id } = req.params

  const subject = await subjectService.getSubjectById(id)

  res.status(200).json(subject)
}

module.exports = { deleteSubject, createSubject, getSubjects, getSubjectById }

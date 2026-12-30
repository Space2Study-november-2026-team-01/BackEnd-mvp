const subjectService = require('~/services/subject')
const { createBadRequestError } = require('~/utils/errorsHelper')

const getNamesByCategoryId = async (req, res) => {
  if (Object.keys(req.query).length) {
    throw createBadRequestError()
  }

  const subjects = await subjectService.getNamesByCategoryId(req.params.id)

  res.status(200).json(subjects)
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

const createSubject = async (req, res) => {
  const subject = await subjectService.createSubject(req.body)

  res.status(201).json(subject)
}

const deleteSubject = async (req, res) => {
  const { id } = req.params

  await subjectService.deleteSubject(id)

  res.status(204).end()
}

module.exports = {
  getNamesByCategoryId,
  getSubjects,
  getSubjectById,
  createSubject,
  deleteSubject
}

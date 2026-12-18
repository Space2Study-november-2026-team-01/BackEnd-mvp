const subjectService = require('~/services/subject')
const { createBadRequestError } = require('~/utils/errorsHelper')

const getNamesByCategoryId = async (req, res) => {
  if (Object.keys(req.query).length) {
    throw createBadRequestError()
  }

  const subjects = await subjectService.getNamesByCategoryId(req.params.id)

  res.status(200).json(subjects)
}

module.exports = {
  getNamesByCategoryId
}

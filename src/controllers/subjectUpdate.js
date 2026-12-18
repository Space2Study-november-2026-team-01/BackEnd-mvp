const subjectUpdateService = require('~/services/subjectUpdate')

const updateSubject = async (req, res) => {
  const { id } = req.params
  const updatedSubject = await subjectUpdateService.updateSubject(id, req.body)

  res.status(200).json(updatedSubject)
}

module.exports = { updateSubject }

const userService = require('~/services/user')
const { uploadImage } = require('~/services/cloudinary')
const { createError, createForbiddenError } = require('~/utils/errorsHelper')
const createAggregateOptions = require('~/utils/users/createAggregateOptions')

const getUsers = async (req, res) => {
  const { skip, limit, sort, match } = createAggregateOptions(req.query)

  const users = await userService.getUsers({ skip, limit, sort, match })

  res.status(200).json(users)
}

const getUserById = async (req, res) => {
  const { id } = req.params
  const { role } = req.query

  const user = await userService.getUserById(id, role)

  res.status(200).json(user)
}

const updateUser = async (req, res) => {
  const { id } = req.params
  const { role } = req.user
  const updateData = req.body

  if (id !== req.user.id) throw createForbiddenError()

  await userService.updateUser(id, role, updateData)

  res.status(204).end()
}

const uploadPhoto = async (req, res) => {
  if (!req.file) {
    throw createError(400, {
      code: 'PHOTO_UPLOAD_FAILED',
      message: 'Photo file is missing'
    })
  }

  const allowed = ['image/jpeg', 'image/png']
  if (!allowed.includes(req.file.mimetype)) {
    throw createError(400, {
      code: 'PHOTO_UPLOAD_FAILED',
      message: 'Only PNG and JPEG photos can be saved'
    })
  }

  const photo = await uploadImage(req.file)

  res.status(200).json({ photo })
}

const updateStatus = async (req, res) => {
  const { id } = req.params
  const updateData = req.body

  await userService.updateStatus(id, updateData)

  res.status(204).end()
}

const deleteUser = async (req, res) => {
  const { id } = req.params

  await userService.deleteUser(id)

  res.status(204).end()
}

module.exports = {
  getUsers,
  getUserById,
  deleteUser,
  updateUser,
  uploadPhoto,
  updateStatus
}

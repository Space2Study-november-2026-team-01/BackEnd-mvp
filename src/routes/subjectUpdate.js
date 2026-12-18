const router = require('express').Router()

const Subject = require('~/models/subject')
const Category = require('~/models/category')
const subjectUpdateController = require('~/controllers/subjectUpdate')
const asyncWrapper = require('~/middlewares/asyncWrapper')
const isEntityValid = require('~/middlewares/entityValidation')
const idValidation = require('~/middlewares/idValidation')
const subjectUpdateValidation = require('~/middlewares/subjectUpdateValidation')
const { authMiddleware, restrictTo } = require('~/middlewares/auth')

const {
  roles: { ADMIN }
} = require('~/consts/auth')

router.param('id', idValidation)

router.patch(
  '/:id',
  authMiddleware,
  restrictTo(ADMIN),
  subjectUpdateValidation,
  isEntityValid({
    params: [{ model: Subject, idName: 'id' }],
    body: [{ model: Category, idName: 'category' }]
  }),
  asyncWrapper(subjectUpdateController.updateSubject)
)

module.exports = router

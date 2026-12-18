const express = require('express')
const subjectController = require('~/controllers/subject')
const Subject = require('~/models/subject')
const {
  roles: { ADMIN }
} = require('~/consts/auth')
const { authMiddleware, restrictTo } = require('~/middlewares/auth')
const idValidation = require('~/middlewares/idValidation')
const isEntityValid = require('~/middlewares/entityValidation')
const asyncWrapper = require('~/middlewares/asyncWrapper')
const Category = require('~/models/category')

const router = express.Router()

router.use(authMiddleware)
router.use(restrictTo(ADMIN))

router.post(
  '/',
  isEntityValid({ body: [{ model: Category, idName: 'category' }] }),
  asyncWrapper(subjectController.createSubject)
)

router.delete(
  '/:id',
  idValidation,
  isEntityValid({ params: [{ model: Subject, idName: 'id' }] }),
  asyncWrapper(subjectController.deleteSubject)
)

module.exports = router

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

router.get('/', asyncWrapper(subjectController.getSubjects))

router.post(
  '/',
  restrictTo(ADMIN),
  isEntityValid({ body: [{ model: Category, idName: 'category' }] }),
  asyncWrapper(subjectController.createSubject)
)

router.delete(
  '/:id',
  restrictTo(ADMIN),
  (req, res, next) => idValidation(req, res, next, req.params.id),
  isEntityValid({ params: [{ model: Subject, idName: 'id' }] }),
  asyncWrapper(subjectController.deleteSubject)
)

router.get(
  '/:id',
  (req, res, next) => idValidation(req, res, next, req.params.id),
  asyncWrapper(subjectController.getSubjectById)
)

module.exports = router

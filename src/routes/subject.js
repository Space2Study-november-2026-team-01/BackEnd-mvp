const router = require('express').Router()

const subjectController = require('~/controllers/subject')
const Subject = require('~/models/subject')
const Category = require('~/models/category')
const {
  roles: { ADMIN }
} = require('~/consts/auth')
const { authMiddleware, restrictTo } = require('~/middlewares/auth')
const idValidation = require('~/middlewares/idValidation')
const isEntityValid = require('~/middlewares/entityValidation')
const subjectCreateValidation = require('~/middlewares/subjectCreateValidation')
const asyncWrapper = require('~/middlewares/asyncWrapper')

router.use(authMiddleware)
router.param('id', idValidation)

router.get('/', asyncWrapper(subjectController.getSubjects))
router.post(
  '/',
  restrictTo(ADMIN),
  subjectCreateValidation,
  isEntityValid({ body: [{ model: Category, idName: 'category' }] }),
  asyncWrapper(subjectController.createSubject)
)
router.get('/:id', asyncWrapper(subjectController.getSubjectById))
router.delete(
  '/:id',
  restrictTo(ADMIN),
  isEntityValid({ params: [{ model: Subject, idName: 'id' }] }),
  asyncWrapper(subjectController.deleteSubject)
)

module.exports = router

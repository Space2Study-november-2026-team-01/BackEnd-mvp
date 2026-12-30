const router = require('express').Router()

const categoryController = require('~/controllers/category')
const subjectController = require('~/controllers/subject')
const asyncWrapper = require('~/middlewares/asyncWrapper')
const { authMiddleware, restrictTo } = require('~/middlewares/auth')
const idValidation = require('~/middlewares/idValidation')
const isEntityValid = require('~/middlewares/entityValidation')
const Category = require('~/models/category')

const {
  roles: { ADMIN, STUDENT, TUTOR }
} = require('~/consts/auth')

router.get('/names', authMiddleware, restrictTo(STUDENT, TUTOR), asyncWrapper(categoryController.getCategoriesNames))
router.get('/', authMiddleware, asyncWrapper(categoryController.getCategories))
router.post('/', authMiddleware, restrictTo(ADMIN), asyncWrapper(categoryController.createCategory))
router.param('id', idValidation)
router.get(
  '/:id?/subjects/names',
  authMiddleware,
  restrictTo(STUDENT, TUTOR),
  isEntityValid({ params: [{ model: Category, idName: 'id' }] }),
  asyncWrapper(subjectController.getNamesByCategoryId)
)
router.get('/:id', authMiddleware, asyncWrapper(categoryController.getCategoryById))

module.exports = router

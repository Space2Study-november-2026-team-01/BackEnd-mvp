const router = require('express').Router()

const categoryController = require('~/controllers/category')
const asyncWrapper = require('~/middlewares/asyncWrapper')
const { authMiddleware, restrictTo } = require('~/middlewares/auth')

const {
  roles: { ADMIN, STUDENT, TUTOR }
} = require('~/consts/auth')

router.get('/names', authMiddleware, restrictTo(STUDENT, TUTOR), asyncWrapper(categoryController.getCategoriesNames))
router.post('/', authMiddleware, restrictTo(ADMIN), asyncWrapper(categoryController.createCategory))

module.exports = router

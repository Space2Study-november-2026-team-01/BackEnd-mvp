const router = require('express').Router()

const categoryController = require('~/controllers/category')
const asyncWrapper = require('~/middlewares/asyncWrapper')
const { authMiddleware, restrictTo } = require('~/middlewares/auth')

const {
  roles: { ADMIN }
} = require('~/consts/auth')

router.get('/', authMiddleware, asyncWrapper(categoryController.getCategories))
router.post('/', authMiddleware, restrictTo(ADMIN), asyncWrapper(categoryController.createCategory))

module.exports = router

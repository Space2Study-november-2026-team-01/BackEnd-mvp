const router = require('express').Router()

const categoryController = require('~/controllers/category')
const asyncWrapper = require('~/middlewares/asyncWrapper')
const { authMiddleware, restrictTo } = require('~/middlewares/auth')
const idValidation = require('~/middlewares/idValidation')

const {
  roles: { ADMIN }
} = require('~/consts/auth')

router.use(authMiddleware)
router.param('id', idValidation)

router.post('/', restrictTo(ADMIN), asyncWrapper(categoryController.createCategory))
router.get('/:id', asyncWrapper(categoryController.getCategoryById))

module.exports = router

const router = require('express').Router()
const asyncWrapper = require('~/middlewares/asyncWrapper')
const { authMiddleware, restrictTo } = require('~/middlewares/auth')
const idValidation = require('~/middlewares/idValidation')
const lessonController = require('~/controllers/lesson')
const {
  roles: { TUTOR, ADMIN }
} = require('~/consts/auth')

router.use(authMiddleware)
router.use(restrictTo(TUTOR, ADMIN))

router.param('id', idValidation)

router.delete('/:id', asyncWrapper(lessonController.deleteLesson))

module.exports = router

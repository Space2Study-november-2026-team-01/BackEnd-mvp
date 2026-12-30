const router = require('express').Router()
const asyncWrapper = require('~/middlewares/asyncWrapper')
const { authMiddleware, restrictTo } = require('~/middlewares/auth')
const idValidation = require('~/middlewares/idValidation')
const lessonQueryValidation = require('~/middlewares/lessonQueryValidation')
const lessonController = require('~/controllers/lesson')
const {
  roles: { TUTOR, ADMIN }
} = require('~/consts/auth')

router.use(authMiddleware)
router.param('id', idValidation)

router.get('/', restrictTo(TUTOR), lessonQueryValidation, asyncWrapper(lessonController.getLessons))
router.post('/', restrictTo(TUTOR, ADMIN), asyncWrapper(lessonController.createLesson))
router.get('/:id', asyncWrapper(lessonController.getLessonById))
router.delete('/:id', restrictTo(TUTOR, ADMIN), asyncWrapper(lessonController.deleteLesson))

module.exports = router

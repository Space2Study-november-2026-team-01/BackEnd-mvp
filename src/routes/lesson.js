const router = require('express').Router()

const lessonController = require('~/controllers/lesson')
const asyncWrapper = require('~/middlewares/asyncWrapper')
const idValidation = require('~/middlewares/idValidation')
const { authMiddleware } = require('~/middlewares/auth')

router.use(authMiddleware)
router.param('id', idValidation)
router.get('/:id', asyncWrapper(lessonController.getLessonById))

module.exports = router

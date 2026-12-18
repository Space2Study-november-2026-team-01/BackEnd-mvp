/**
 * @swagger
 * components:
 *   schemas:
 *     QuizSettings:
 *       type: object
 *       properties:
 *         pointValues:
 *           type: boolean
 *           default: false
 *           example: false
 *         scoredUnscoredResponses:
 *           type: boolean
 *           default: false
 *           example: false
 *         correctAnswers:
 *           type: boolean
 *           default: false
 *           example: false
 *         shuffleQuestions:
 *           type: boolean
 *           default: false
 *           example: false
 *         quizView:
 *           type: string
 *           description: >
 *             Accepted inputs are Scroll, scroll, Stepper, and stepper.
 *             Values are normalized and stored as lowercase scroll or stepper.
 *           enum:
 *             - scroll
 *             - stepper
 *           default: scroll
 *           example: scroll
 *
 *     Quiz:
 *       type: object
 *       required:
 *         - title
 *         - items
 *         - author
 *       properties:
 *         _id:
 *           type: string
 *           description: Quiz MongoDB ObjectId.
 *           example: 65f123456789012345678901
 *         title:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *           example: Algebra basics
 *         description:
 *           type: string
 *           maxLength: 150
 *           nullable: true
 *           example: Questions covering basic algebra concepts.
 *         items:
 *           type: array
 *           minItems: 1
 *           items:
 *             type: string
 *             description: MongoDB ObjectId of a Question.
 *             example: 65f123456789012345678902
 *         author:
 *           type: string
 *           description: MongoDB ObjectId of the User who authored the quiz.
 *           example: 65f123456789012345678903
 *         category:
 *           type: string
 *           nullable: true
 *           default: null
 *           description: MongoDB ObjectId of the ResourcesCategory, or null when uncategorized.
 *           example: 65f123456789012345678904
 *         resourceType:
 *           type: string
 *           enum:
 *             - lessons
 *             - attachments
 *             - questions
 *             - quizzes
 *           default: quizzes
 *           example: quizzes
 *         settings:
 *           $ref: '#/components/schemas/QuizSettings'
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: '2026-01-15T10:30:00.000Z'
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           example: '2026-01-15T10:30:00.000Z'
 */

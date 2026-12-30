/**
 * @swagger
 * tags:
 *   name: Lessons
 *   description: API for retrieving lessons
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Lesson:
 *       type: object
 *       required:
 *         - title
 *         - description
 *         - content
 *         - author
 *       properties:
 *         _id:
 *           type: string
 *           description: Lesson MongoDB ObjectId.
 *           example: 65f123456789012345678901
 *         title:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *           example: Introduction to algebra
 *         description:
 *           type: string
 *           minLength: 1
 *           maxLength: 1000
 *           example: Learn the fundamentals of algebra and solve simple equations.
 *         content:
 *           type: string
 *           minLength: 50
 *           example: This lesson introduces variables, expressions, and basic algebraic equations.
 *         author:
 *           type: string
 *           description: MongoDB ObjectId of the User who authored the lesson.
 *           example: 65f123456789012345678902
 *         category:
 *           type: string
 *           nullable: true
 *           default: null
 *           description: MongoDB ObjectId of the ResourcesCategory, or null when uncategorized.
 *           example: 65f123456789012345678903
 *         resourceType:
 *           type: string
 *           enum:
 *             - lessons
 *             - attachments
 *             - questions
 *             - quizzes
 *           default: lessons
 *           example: lessons
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: '2026-01-15T10:30:00.000Z'
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           example: '2026-01-15T10:30:00.000Z'
 *     LessonWithCategory:
 *       allOf:
 *         - $ref: '#/components/schemas/Lesson'
 *         - type: object
 *           properties:
 *             category:
 *               type: object
 *               nullable: true
 *               description: Populated resource category, or null when uncategorized.
 *               properties:
 *                 _id:
 *                   type: string
 *                   example: 65f123456789012345678903
 *                 name:
 *                   type: string
 *                   example: Mathematics
 *     LessonsListResponse:
 *       type: object
 *       required:
 *         - count
 *         - items
 *       properties:
 *         count:
 *           type: integer
 *           example: 10
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/LessonWithCategory'
 */

/**
 * @swagger
 * /lessons:
 *   get:
 *     summary: Get lessons
 *     description: Retrieve lessons created by the authenticated tutor.
 *     tags: [Lessons]
 *     security:
 *       - accessToken: []
 *     parameters:
 *       - in: query
 *         name: title
 *         schema:
 *           type: string
 *         description: Search lessons by title (case-insensitive).
 *       - in: query
 *         name: categories
 *         style: form
 *         explode: true
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *         description: Filter by category IDs. Use the string "null" to find uncategorized lessons.
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *         example: '{"orderBy":"updatedAt","order":"desc"}'
 *         description: JSON string with an allowed orderBy field and asc/desc order. Defaults to updatedAt ascending.
 *       - in: query
 *         name: skip
 *         schema:
 *           type: integer
 *           minimum: 0
 *           default: 0
 *         description: Number of matching lessons to skip.
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 10
 *         description: Maximum number of lessons to return.
 *     responses:
 *       200:
 *         description: Lessons retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LessonsListResponse'
 *       400:
 *         description: Invalid query parameter.
 *       401:
 *         description: Unauthorized. Authentication is required.
 *       403:
 *         description: Forbidden. Only tutors can retrieve lessons.
 */

/**
 * @swagger
 * tags:
 *   name: Lessons
 *   description: API for managing lessons
 */

/**
 * @swagger
 * /lessons:
 *   post:
 *     summary: Create a new lesson
 *     description: Creates a lesson. Tutors can use only their own resources categories, while admins can use any existing category.
 *     tags: [Lessons]
 *     security:
 *       - accessToken: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - content
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *                 example: Introduction to algebra
 *               description:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 1000
 *                 example: Learn the fundamentals of algebra.
 *               content:
 *                 type: string
 *                 minLength: 50
 *                 example: This lesson introduces variables, expressions, and basic algebraic equations.
 *               category:
 *                 type: string
 *                 nullable: true
 *                 description: ResourcesCategory ObjectId. Optional.
 *                 example: 65f123456789012345678903
 *     responses:
 *       201:
 *         description: Lesson successfully created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Lesson'
 *       400:
 *         description: Invalid category ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Category not found
 *       409:
 *         description: Validation error
 */

/**
 * @swagger
 * /lessons/{id}:
 *   get:
 *     summary: Get a lesson by ID
 *     description: Retrieve the details of a lesson by its ID. Authentication is required.
 *     tags: [Lessons]
 *     security:
 *       - accessToken: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Lesson MongoDB ObjectId.
 *         example: 65f123456789012345678901
 *     responses:
 *       200:
 *         description: Lesson retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Lesson'
 *       400:
 *         description: The lesson ID is invalid.
 *       401:
 *         description: Unauthorized. Authentication is required.
 *       404:
 *         description: No lesson exists with the specified ID.
 *   delete:
 *     summary: Delete a lesson
 *     description: Delete a lesson by ID. Tutors can delete only their own lessons, while admins can delete any lesson.
 *     tags: [Lessons]
 *     security:
 *       - accessToken: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Lesson ID
 *         schema:
 *           type: string
 *           example: 65f123456789012345678901
 *     responses:
 *       204:
 *         description: Lesson deleted successfully.
 *       400:
 *         description: Invalid lesson ID.
 *       401:
 *         description: Unauthorized. Authentication is required.
 *       403:
 *         description: Forbidden. Only tutors and admins can delete lessons.
 *       404:
 *         description: Lesson not found.
 */

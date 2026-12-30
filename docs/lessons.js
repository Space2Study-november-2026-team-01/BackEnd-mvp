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

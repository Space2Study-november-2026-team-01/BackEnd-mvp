/**
 * @swagger
 * components:
 *   schemas:
 *     Subject:
 *       type: object
 *       description: A subject that belongs to a category.
 *       required:
 *         - name
 *         - category
 *       properties:
 *         _id:
 *           type: string
 *           description: Subject ID.
 *           example: 64f1c2a9e4b0a1b2c3d4e5f6
 *         name:
 *           type: string
 *           description: Unique name of the subject. Cannot be empty.
 *           example: Algebra
 *         category:
 *           type: string
 *           description: ID of the category the subject belongs to. Cannot be empty.
 *           example: 64f1c2a9e4b0a1b2c3d4e5f7
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: 2026-11-21T16:00:00.000Z
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           example: 2026-11-21T16:00:00.000Z
 *
 *     SubjectName:
 *       type: object
 *       required:
 *         - _id
 *         - name
 *       properties:
 *         _id:
 *           type: string
 *           description: Subject ID.
 *           example: 64f1c2a9e4b0a1b2c3d4e5f6
 *         name:
 *           type: string
 *           description: Subject name.
 *           example: Algebra
 */

/**
 * @swagger
 * /categories/{id}/subjects/names:
 *   get:
 *     summary: Get subject names by category
 *     operationId: getNamesByCategoryId
 *     description: Returns subject IDs and names for the selected category.
 *     tags: [Categories]
 *     security:
 *       - accessToken: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[a-fA-F0-9]{24}$'
 *         description: MongoDB ObjectId of the category.
 *     responses:
 *       200:
 *         description: Subject names retrieved successfully. An empty array is returned when the category has no subjects.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/SubjectName'
 *       400:
 *         description: Invalid category ID or unsupported query parameter.
 *       401:
 *         description: Unauthorized. Authentication is required.
 *       403:
 *         description: Forbidden. Only students and tutors can retrieve subject names.
 *       404:
 *         description: Category with the specified ID was not found.
 *
 * /categories/subjects/names:
 *   get:
 *     summary: Get all subject names
 *     operationId: getAllSubjectNames
 *     description: Returns IDs and names for all subjects when no category ID is provided.
 *     tags: [Categories]
 *     security:
 *       - accessToken: []
 *     responses:
 *       200:
 *         description: Subject names retrieved successfully. An empty array is returned when no subjects exist.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/SubjectName'
 *       400:
 *         description: Unsupported query parameter.
 *       401:
 *         description: Unauthorized. Authentication is required.
 *       403:
 *         description: Forbidden. Only students and tutors can retrieve subject names.
 */

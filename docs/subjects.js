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

/**
 * @swagger
 * tags:
 *   name: Subjects
 *   description: API for managing subjects
 */

/**
 * @swagger
 * /subjects:
 *   get:
 *     summary: Get all subjects
 *     description: Retrieve all available subjects. Available to all authenticated users.
 *     tags: [Subjects]
 *     security:
 *       - accessToken: []
 *     responses:
 *       200:
 *         description: List of subjects retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Subject'
 *       401:
 *         description: Unauthorized. Authentication is required.
 */

/**
 * @swagger
 * /subjects/{id}:
 *   get:
 *     summary: Get a subject by ID
 *     description: Retrieve a subject by its unique ID. Available to all authenticated users.
 *     tags: [Subjects]
 *     security:
 *       - accessToken: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Subject ID.
 *     responses:
 *       200:
 *         description: Subject retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Subject'
 *       400:
 *         description: Invalid subject ID.
 *       401:
 *         description: Unauthorized. Authentication is required.
 *       404:
 *         description: Subject not found.
 */

/**
 * @swagger
 * /subjects/{id}:
 *   delete:
 *     summary: Delete a subject
 *     description: Delete a subject by its ID. Only administrators can perform this action.
 *     tags: [Subjects]
 *     security:
 *       - accessToken: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Subject ID.
 *     responses:
 *       204:
 *         description: Subject deleted successfully.
 *       400:
 *         description: Invalid subject ID.
 *       401:
 *         description: Unauthorized. Authentication is required.
 *       403:
 *         description: Forbidden. Only administrators can delete subjects.
 *       404:
 *         description: Subject not found.
 */

/**
 * @swagger
 * /subjects:
 *   post:
 *     summary: Create a subject
 *     description: Create a new subject. Only administrators can perform this action.
 *     tags: [Subjects]
 *     security:
 *       - accessToken: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - category
 *             properties:
 *               name:
 *                 type: string
 *                 description: Unique name of the subject.
 *                 example: Algebra
 *               category:
 *                 type: string
 *                 description: ID of the category the subject belongs to.
 *                 example: 64f1c2a9e4b0a1b2c3d4e5f7
 *     responses:
 *       201:
 *         description: Subject created successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Subject'
 *       400:
 *         description: Invalid subject data.
 *       401:
 *         description: Unauthorized. Authentication is required.
 *       403:
 *         description: Forbidden. Only administrators can create subjects.
 *       404:
 *         description: Category not found.
 *       409:
 *         description: Subject with this name already exists.
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     CategoryAppearance:
 *       type: object
 *       description: Visual appearance of a category.
 *       required:
 *         - icon
 *         - color
 *       properties:
 *         icon:
 *           type: string
 *           description: Path to the category icon.
 *           default: mocked-path-to-icon
 *           example: path/to/icon.svg
 *         color:
 *           type: string
 *           description: Color of the category icon.
 *           default: '#66C42C'
 *           example: '#66C42C'
 *
 *     Category:
 *       type: object
 *       description: Category model. The name is required, trimmed, and unique regardless of case.
 *       required:
 *         - name
 *       properties:
 *         _id:
 *           type: string
 *           example: 65f123456789012345678901
 *         name:
 *           type: string
 *           description: Unique category name. Leading/trailing whitespace is trimmed and uniqueness is case-insensitive.
 *           example: Mathematics
 *         appearance:
 *           $ref: '#/components/schemas/CategoryAppearance'
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * tags:
 *   name: Categories
 *   description: API for managing categories
 */

/**
 * @swagger
 * /categories:
 *   get:
 *     summary: Get all categories
 *     description: Retrieve all categories. Available to all authenticated users.
 *     tags: [Categories]
 *     security:
 *       - accessToken: []
 *     responses:
 *       200:
 *         description: Categories retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Category'
 *       401:
 *         description: Unauthorized. Authentication is required.
 *
 *   post:
 *     summary: Create a category
 *     description: Create a category. Only authenticated admins can create categories.
 *     tags: [Categories]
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
 *             properties:
 *               name:
 *                 type: string
 *                 example: Mathematics
 *               appearance:
 *                 $ref: '#/components/schemas/CategoryAppearance'
 *     responses:
 *       201:
 *         description: Category created successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Category'
 *       401:
 *         description: Unauthorized. Authentication is required.
 *       403:
 *         description: Forbidden. Only admins can create categories.
 *       409:
 *         description: Category validation failed or category name already exists.
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     CategoryName:
 *       type: object
 *       required:
 *         - _id
 *         - name
 *       properties:
 *         _id:
 *           type: string
 *           example: 65f123456789012345678901
 *         name:
 *           type: string
 *           example: Mathematics
 */

/**
 * @swagger
 * /categories/names:
 *   get:
 *     summary: Get category names
 *     description: Retrieve category IDs and names. Accessible to authenticated students and tutors.
 *     tags: [Categories]
 *     security:
 *       - accessToken: []
 *     responses:
 *       200:
 *         description: Category names retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/CategoryName'
 *       400:
 *         description: Unsupported query parameters were provided.
 *       401:
 *         description: Unauthorized. Authentication is required.
 *       403:
 *         description: Forbidden. Only students and tutors can retrieve category names.
 */

/**
 * @swagger
 * /categories/{id}:
 *   get:
 *     summary: Get a category by ID
 *     description: Any authenticated user can retrieve a category.
 *     tags: [Categories]
 *     security:
 *       - accessToken: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Category ID
 *         example: 65f123456789012345678901
 *     responses:
 *       200:
 *         description: Category retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Category'
 *       400:
 *         description: Invalid category ID.
 *       401:
 *         description: Unauthorized. Authentication is required.
 *       404:
 *         description: Category not found.
 */

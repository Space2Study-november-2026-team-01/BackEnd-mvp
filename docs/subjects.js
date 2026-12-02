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
 */

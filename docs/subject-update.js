/**
 * @swagger
 * /subjects/{id}:
 *   patch:
 *     summary: Update a subject
 *     description: Update the name or category of a subject. Only administrators can perform this action.
 *     tags: [Subjects]
 *     security:
 *       - accessToken: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[a-fA-F0-9]{24}$'
 *         description: MongoDB ObjectId of the subject.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             additionalProperties: false
 *             properties:
 *               name:
 *                 type: string
 *                 description: Unique subject name.
 *                 example: Algebra
 *               category:
 *                 type: string
 *                 pattern: '^[a-fA-F0-9]{24}$'
 *                 description: MongoDB ObjectId of an existing category.
 *                 example: 64f1c2a9e4b0a1b2c3d4e5f7
 *     responses:
 *       200:
 *         description: Subject updated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Subject'
 *       400:
 *         description: Invalid subject or category ID, empty body, or unsupported update field.
 *       401:
 *         description: Unauthorized. Authentication is required.
 *       403:
 *         description: Forbidden. Only administrators can update subjects.
 *       404:
 *         description: Subject or category was not found.
 *       409:
 *         description: Subject name is already in use or the update violates model validation.
 */

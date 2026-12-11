/**
 * @swagger
 * tags:
 *   name: Locations
 *   description: Location data for user onboarding
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Country:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 101
 *         name:
 *           type: string
 *           example: India
 *         iso2:
 *           type: string
 *           example: IN
 *         iso3:
 *           type: string
 *           example: IND
 *         phonecode:
 *           type: string
 *           example: '91'
 */

/**
 * @swagger
 * /locations/countries:
 *   get:
 *     summary: Get countries
 *     description: Retrieve the country list used by the authenticated onboarding stepper.
 *     tags: [Locations]
 *     security:
 *       - accessToken: []
 *     responses:
 *       200:
 *         description: Countries successfully retrieved.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Country'
 *       401:
 *         description: Unauthorized.
 *       500:
 *         description: CountryStateCity API key is not configured.
 *       502:
 *         description: The location provider is unavailable or returned an invalid response.
 *       504:
 *         description: The location provider request timed out.
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     City:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 12345
 *         name:
 *           type: string
 *           example: Kyiv
 */

/**
 * @swagger
 * /locations/countries/{countryCode}/cities:
 *   get:
 *     summary: Get cities of a country
 *     description: Retrieve the cities of the selected country for the authenticated onboarding stepper.
 *     tags: [Locations]
 *     security:
 *       - accessToken: []
 *     parameters:
 *       - in: path
 *         name: countryCode
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[A-Za-z]{2}$'
 *         description: Two-letter ISO country code (iso2) from the countries list.
 *         example: UA
 *     responses:
 *       200:
 *         description: Cities successfully retrieved.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/City'
 *       400:
 *         description: Country code must consist of two letters.
 *       401:
 *         description: Unauthorized.
 *       500:
 *         description: CountryStateCity API key is not configured.
 *       502:
 *         description: The location provider is unavailable or returned an invalid response.
 *       504:
 *         description: The location provider request timed out.
 */

/**
 * @swagger
 * /locations/cities:
 *   get:
 *     summary: Get cities by a country code query
 *     description: Same city list as /locations/countries/{countryCode}/cities. The country code is passed as a query parameter.
 *     tags: [Locations]
 *     security:
 *       - accessToken: []
 *     parameters:
 *       - in: query
 *         name: countryCode
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[A-Za-z]{2}$'
 *         description: Two-letter ISO country code (iso2) from the countries list.
 *         example: UA
 *     responses:
 *       200:
 *         description: Cities successfully retrieved.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/City'
 *       400:
 *         description: Country code must consist of two letters.
 *       401:
 *         description: Unauthorized.
 *       500:
 *         description: CountryStateCity API key is not configured.
 *       502:
 *         description: The location provider is unavailable or returned an invalid response.
 *       504:
 *         description: The location provider request timed out.
 */

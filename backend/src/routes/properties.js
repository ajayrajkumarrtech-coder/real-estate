const express = require('express');
const path = require('path');
const multer = require('multer');
const { body, param, query } = require('express-validator');
const propertyController = require('../controllers/propertyController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

const upload = multer({
  dest: path.join(__dirname, '..', '..', 'uploads'),
  limits: { files: 6, fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      const error = new Error('Only image uploads are allowed');
      error.status = 400;
      return cb(error);
    }
    return cb(null, true);
  },
});
const router = express.Router();

/**
 * @swagger
 * /api/properties:
 *   get:
 *     summary: List properties with search, filters, sorting, and pagination
 *     tags: [Properties]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Full-text style search across title, description, and city
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *         description: City or location filter
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *       - in: query
 *         name: bedrooms
 *         schema:
 *           type: integer
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [newest, price_asc, price_desc]
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *       - in: query
 *         name: cursor
 *         schema:
 *           type: string
 *         description: Cursor returned by the previous response. Preferred for large result sets.
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Offset pagination fallback for simple clients.
 *     responses:
 *       200:
 *         description: Paginated property list
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PropertyListResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */
router.get(
  '/',
  [
    query('search').optional().trim().isLength({ max: 120 }),
    query('city').optional().trim().isLength({ max: 120 }),
    query('type').optional().trim().isLength({ max: 80 }),
    query('minPrice').optional().isFloat({ min: 0 }),
    query('maxPrice').optional().isFloat({ min: 0 }),
    query('bedrooms').optional().isInt({ min: 0 }),
    query('sort').optional().isIn(['newest', 'price_asc', 'price_desc']),
    query('cursor').optional().isString(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ],
  validate,
  propertyController.listProperties
);

/**
 * @swagger
 * /api/properties/{id}:
 *   get:
 *     summary: Get a property by ID
 *     tags: [Properties]
 *     parameters:
 *       - $ref: '#/components/parameters/PropertyId'
 *     responses:
 *       200:
 *         description: Property details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Property'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id', [param('id').isInt({ min: 1 })], validate, propertyController.getProperty);

/**
 * @swagger
 * /api/properties/{id}/similar:
 *   get:
 *     summary: Get similar property recommendations
 *     tags: [Properties]
 *     parameters:
 *       - $ref: '#/components/parameters/PropertyId'
 *     responses:
 *       200:
 *         description: Similar properties ranked by city, type, bedrooms, and price proximity
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Property'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id/similar', [param('id').isInt({ min: 1 })], validate, propertyController.getSimilarProperties);

/**
 * @swagger
 * /api/properties:
 *   post:
 *     summary: Create a property listing
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/PropertyCreateRequest'
 *     responses:
 *       201:
 *         description: Property created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Property'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.post(
  '/',
  auth,
  upload.array('images', 6),
  [
    body('title').trim().notEmpty(),
    body('description').trim().notEmpty(),
    body('city').trim().notEmpty(),
    body('price').isFloat({ min: 0 }),
    body('type').trim().notEmpty(),
    body('bedrooms').isInt({ min: 0 }),
  ],
  validate,
  propertyController.createProperty
);

/**
 * @swagger
 * /api/properties/{id}:
 *   put:
 *     summary: Update one of the authenticated user's property listings
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PropertyId'
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/PropertyUpdateRequest'
 *     responses:
 *       200:
 *         description: Property updated
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.put(
  '/:id',
  auth,
  upload.array('images', 6),
  [
    param('id').isInt({ min: 1 }),
    body('title').optional().trim().notEmpty(),
    body('description').optional().trim().notEmpty(),
    body('city').optional().trim().notEmpty(),
    body('type').optional().trim().notEmpty(),
    body('price').optional().isFloat({ min: 0 }),
    body('bedrooms').optional().isInt({ min: 0 }),
  ],
  validate,
  propertyController.updateProperty
);

/**
 * @swagger
 * /api/properties/{id}:
 *   delete:
 *     summary: Delete one of the authenticated user's property listings
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PropertyId'
 *     responses:
 *       200:
 *         description: Property deleted
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.delete('/:id', auth, [param('id').isInt({ min: 1 })], validate, propertyController.deleteProperty);

module.exports = router;

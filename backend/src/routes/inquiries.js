const express = require('express');
const { body, query } = require('express-validator');
const inquiryController = require('../controllers/inquiryController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { inquiryLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

/**
 * @swagger
 * /api/inquiries:
 *   post:
 *     summary: Contact a property owner
 *     tags: [Inquiries]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/InquiryCreateRequest'
 *     responses:
 *       201:
 *         description: Inquiry created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Inquiry'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       409:
 *         description: User has already inquired about this property
 *       429:
 *         description: Inquiry rate limit exceeded
 */
router.post(
  '/',
  auth,
  [
    body('propertyId').isInt().withMessage('Property ID is required'),
    body('message')
      .trim()
      .isLength({ min: 10, max: 1000 })
      .withMessage('Message must be between 10 and 1000 characters'),
  ],
  validate,
  inquiryLimiter,
  inquiryController.createInquiry
);

/**
 * @swagger
 * /api/inquiries/my:
 *   get:
 *     summary: List inquiries sent by the authenticated user
 *     tags: [Inquiries]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User inquiry list
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Inquiry'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/my', auth, inquiryController.listUserInquiries);

/**
 * @swagger
 * /api/inquiries/received:
 *   get:
 *     summary: List inquiries received on properties owned by the authenticated user
 *     tags: [Inquiries]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: propertyId
 *         schema:
 *           type: integer
 *         description: Optional property filter for a single owner listing
 *     responses:
 *       200:
 *         description: Received inquiry list
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/ReceivedInquiry'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get(
  '/received',
  auth,
  [query('propertyId').optional().isInt({ min: 1 })],
  validate,
  inquiryController.listReceivedInquiries
);

module.exports = router;

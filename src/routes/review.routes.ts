// src/routes/review.routes.ts
import { Router } from 'express';
import { ReviewController } from '../controllers/review.controller';
import {
  createReviewValidator,
  getReviewsValidator,
  idParamValidator,
  moderateValidator,
} from '../validation/review.validator';
import { asyncHandler } from '../utils/asyncHandler';
import { authenticateJWT } from '../middlewares/authMiddleware';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Reviews
 *   description: Manage student reviews for courses
 */

/**
 * @swagger
 * /reviews:
 *   post:
 *     summary: Add a review for a course
 *     tags: [Reviews]
 *     description: Students can submit a review for a course they've completed.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [courseId, studentId, enrollmentId, rating]
 *             properties:
 *               courseId:
 *                 type: string
 *                 description: ID of the course being reviewed
 *               studentId:
 *                 type: string
 *                 description: ID of the student submitting the review
 *               enrollmentId:
 *                 type: string
 *                 description: The student's enrollment record ID
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *               title:
 *                 type: string
 *               comment:
 *                 type: string
 *     responses:
 *       201:
 *         description: Review added successfully
 *       400:
 *         description: Validation error
 */
router.post('/', createReviewValidator, asyncHandler(ReviewController.addReview));

/**
 * @swagger
 * /reviews/{courseId}:
 *   get:
 *     summary: Get reviews for a specific course
 *     tags: [Reviews]
 *     description: Fetch all reviews for a course, with optional pagination and moderation status filter.
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema:
 *           type: string
 *         description: Course ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, approved, rejected]
 *     responses:
 *       200:
 *         description: List of course reviews
 */
router.get('/:courseId', getReviewsValidator, asyncHandler(ReviewController.getReviews));

/**
 * @swagger
 * /reviews/id/{reviewId}:
 *   get:
 *     summary: Get a specific review by ID
 *     tags: [Reviews]
 *     parameters:
 *       - in: path
 *         name: reviewId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Review found
 *       404:
 *         description: Review not found
 */
router.get('/id/:reviewId', idParamValidator, asyncHandler(ReviewController.getById));

/**
 * @swagger
 * /reviews/id/{reviewId}/moderate:
 *   patch:
 *     summary: Moderate a review (approve/reject)
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     description: Admin or Instructor can approve or reject a review.
 *     parameters:
 *       - in: path
 *         name: reviewId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [approved, rejected]
 *               moderationReason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Review moderated successfully
 *       403:
 *         description: Unauthorized access
 */
router.patch(
  '/id/:reviewId/moderate',
  authenticateJWT(['admin', 'instructor']),
  moderateValidator,
  asyncHandler(ReviewController.moderate),
);

/**
 * @swagger
 * /reviews/id/{reviewId}:
 *   delete:
 *     summary: Delete a review
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     description: Admin or the student who created the review can delete it.
 *     parameters:
 *       - in: path
 *         name: reviewId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Review deleted successfully
 *       403:
 *         description: Unauthorized action
 */
router.delete(
  '/id/:reviewId',
  authenticateJWT(['admin']),
  idParamValidator,
  asyncHandler(ReviewController.remove),
);

export default router;

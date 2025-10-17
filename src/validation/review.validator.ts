// src/validators/review.validator.ts
import { body, param, query } from 'express-validator';

export const createReviewValidator = [
  body('courseId').isMongoId().withMessage('Invalid courseId'),
  body('studentId').isMongoId().withMessage('Invalid studentId'),
  body('enrollmentId').isMongoId().withMessage('Invalid enrollmentId'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('rating must be between 1 and 5'),
  body('title').optional().isString().isLength({ max: 120 }),
  body('comment').optional().isString().isLength({ max: 2000 }),
];

export const getReviewsValidator = [
  param('courseId').isMongoId().withMessage('Invalid courseId'),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('status').optional().isIn(['pending', 'approved', 'rejected']),
];

export const idParamValidator = [param('reviewId').isMongoId().withMessage('Invalid reviewId')];

export const moderateValidator = [
  param('reviewId').isMongoId().withMessage('Invalid reviewId'),
  body('status').isIn(['approved', 'rejected']).withMessage('status must be approved or rejected'),
  body('moderationReason').optional().isString().isLength({ max: 1000 }),
];

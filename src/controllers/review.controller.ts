// src/controllers/review.controller.ts
import { Request, Response, NextFunction } from 'express';
import { ReviewService } from '../services/review.service';
import { validationResult } from 'express-validator';

export class ReviewController {
  static async addReview(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { courseId, studentId, enrollmentId, rating, title, comment } = req.body;
      const review = await ReviewService.add({
        courseId,
        studentId,
        enrollmentId,
        rating,
        title,
        comment,
      });
      // Do not expose moderation fields unnecessarily
      res.status(201).json({ message: 'Review submitted', review });
    } catch (err) {
      next(err);
    }
  }

  static async getReviews(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const courseId = req.params.courseId;
      const page = Number(req.query.page || 1);
      const limit = Number(req.query.limit || 20);
      const status = req.query.status as string as 'pending' | 'approved' | 'rejected' | undefined;

      const result = await ReviewService.getByCourse(courseId, page, limit, status);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const reviewId = req.params.reviewId;
      const review = await ReviewService.getById(reviewId);
      if (!review) return res.status(404).json({ error: 'Review not found' });
      res.json(review);
    } catch (err) {
      next(err);
    }
  }

  static async moderate(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const reviewId = req.params.reviewId;
      // Assume req.user.id is available from auth middleware
      const moderatorId = (req as any).user?.id;
      if (!moderatorId) return res.status(401).json({ error: 'Unauthorized' });

      const payload = req.body;
      const updated = await ReviewService.moderate(reviewId, moderatorId, payload);
      res.json({ message: 'Review moderated', review: updated });
    } catch (err) {
      next(err);
    }
  }

  static async remove(req: Request, res: Response, next: NextFunction) {
    try {
      const reviewId = req.params.reviewId;
      const deleted = await ReviewService.remove(reviewId);
      if (!deleted) return res.status(404).json({ error: 'Review not found' });
      res.json({ message: 'Review deleted' });
    } catch (err) {
      next(err);
    }
  }
}

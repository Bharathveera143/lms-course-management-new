// src/services/review.service.ts
import mongoose from "mongoose";
import { ReviewModel,IReview } from "../models/review.Model";
import { CreateReviewDTO,ModerateReviewDTO } from "../dtos/review.dto";

// Optional: if Course model exists and has averageRating/count fields
let CourseModel: any;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  CourseModel = require("../models/course.Model").CourseModel;
} catch (err) {
  CourseModel = null;
}

export class ReviewService {
  static async add(dto: CreateReviewDTO): Promise<IReview> {
    // ensure enrollment/course/student types
    const { courseId, studentId, enrollmentId, rating, title, comment } = dto;

    // Prevent duplicate review per enrollment (application level)
    const exists = await ReviewModel.findOne({ enrollment: enrollmentId });
    if (exists) throw new Error("A review for this enrollment already exists");

    const doc = await ReviewModel.create({
      course: new mongoose.Types.ObjectId(courseId),
      student: new mongoose.Types.ObjectId(studentId),
      enrollment: new mongoose.Types.ObjectId(enrollmentId),
      rating,
      title,
      comment,
      status: "pending",
    });

    // update course aggregates (if CourseModel present)
    try {
      if (CourseModel) await ReviewService.recalculateCourseRating(courseId);
    } catch (e) {
      // swallow so review creation doesn't fail
      console.warn("Failed to update course rating:", e);
    }

    return doc;
  }

  static async getByCourse(
    courseId: string,
    page = 1,
    limit = 20,
    status?: "pending" | "approved" | "rejected"
  ) {
    const skip = (page - 1) * limit;
    const filter: any = { course: new mongoose.Types.ObjectId(courseId) };
    if (status) filter.status = status;

    const [items, total] = await Promise.all([
      ReviewModel.find(filter)
        .populate("student", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      ReviewModel.countDocuments(filter),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  static async getById(reviewId: string) {
    return ReviewModel.findById(reviewId).populate("student", "name email");
  }

  static async moderate(reviewId: string, moderatorId: string, payload: ModerateReviewDTO) {
    const review = await ReviewModel.findById(reviewId);
    if (!review) throw new Error("Review not found");

    review.status = payload.status;
    review.moderatedBy = new mongoose.Types.ObjectId(moderatorId);
    review.moderatedAt = new Date();
    review.moderationReason = payload.moderationReason;
    await review.save();

    // Update course aggregates on moderation change
    try {
      if (CourseModel) await ReviewService.recalculateCourseRating(String(review.course));
    } catch (e) {
      console.warn("Failed to update course rating:", e);
    }

    return review;
  }

  static async remove(reviewId: string) {
    const deleted = await ReviewModel.findByIdAndDelete(reviewId);
    if (deleted && CourseModel) {
      try {
        await ReviewService.recalculateCourseRating(String(deleted.course));
      } catch (e) {
        console.warn("Failed to update course rating:", e);
      }
    }
    return deleted;
  }

  // optional: recalc average rating & count for course
  static async recalculateCourseRating(courseId: string) {
    if (!CourseModel) return;
    const agg = await ReviewModel.aggregate([
      { $match: { course: new mongoose.Types.ObjectId(courseId), status: "approved" } },
      {
        $group: {
          _id: "$course",
          avgRating: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);

    const data = agg[0] || { avgRating: 0, count: 0 };
    await CourseModel.findByIdAndUpdate(courseId, {
      $set: {
        averageRating: data.avgRating || 0,
        reviewCount: data.count || 0,
      },
    });
  }
}

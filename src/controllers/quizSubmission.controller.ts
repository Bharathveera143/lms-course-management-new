import { Request, Response } from 'express';
import { QuizSubmissionService } from '../services/quizSubmission.service';

export class QuizSubmissionController {
  static async startAttempt(req: Request, res: Response) {
    try {
      const { quizId, courseId, enrollmentId } = req.body;
      const studentId = req.user?._id;
      const submission = await QuizSubmissionService.startAttempt(
        quizId,
        studentId,
        courseId,
        enrollmentId,
      );
      res.json(submission);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async submit(req: Request, res: Response) {
    try {
      const { quizId, courseId, enrollmentId, answers } = req.body;
      const studentId = req.user?._id;
      const submission = await QuizSubmissionService.submit(
        quizId,
        studentId,
        courseId,
        enrollmentId,
        answers,
      );
      res.json(submission);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async grade(req: Request, res: Response) {
    try {
      const submissionId = req.params.id;
      const { marksForAnswers } = req.body;
      const submission = await QuizSubmissionService.grade(submissionId, marksForAnswers);
      res.json(submission);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async getById(req: Request, res: Response) {
    try {
      const submission = await QuizSubmissionService.getById(req.params.id);
      if (!submission) return res.status(404).json({ message: 'Submission not found' });
      res.json(submission);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async listByQuiz(req: Request, res: Response) {
    try {
      const { page, limit } = req.query;
      const data = await QuizSubmissionService.listByQuiz(
        req.params.quizId,
        Number(page) || 1,
        Number(limit) || 20,
      );
      res.json(data);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
}

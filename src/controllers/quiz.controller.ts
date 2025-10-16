import { Request, Response } from "express";
import { QuizService } from "../services/quiz.service";

export class QuizController {
  static async createQuiz(req: Request, res: Response) {
    try {
      const quiz = await QuizService.create(req.body.courseId, req.body);
      res.status(201).json(quiz);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async updateQuiz(req: Request, res: Response) {
    try {
      const quiz = await QuizService.update(req.params.id, req.body);
      if (!quiz) return res.status(404).json({ message: "Quiz not found" });
      res.json(quiz);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async getQuizById(req: Request, res: Response) {
    try {
      const quiz = await QuizService.getById(req.params.id);
      if (!quiz) return res.status(404).json({ message: "Quiz not found" });
      res.json(quiz);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async getQuizzesByCourse(req: Request, res: Response) {
    try {
      const quizzes = await QuizService.getByCourse(req.params.courseId);
      res.json(quizzes);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
}

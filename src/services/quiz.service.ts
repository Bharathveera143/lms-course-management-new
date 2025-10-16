import { QuizModel, IQuiz } from "../models/quiz.Model";
import { Types } from "mongoose";

type CreateQuizDTO = {
  title: string;
  description?: string;
  questions: any[];
  passingMarks?: number;
  timeLimitMinutes?: number;
  published?: boolean;
};

export class QuizService {
  static async create(courseId: string, dto: CreateQuizDTO): Promise<IQuiz> {
    return QuizModel.create({ ...dto, course: new Types.ObjectId(courseId) });
  }

  static async update(quizId: string, data: Partial<CreateQuizDTO>): Promise<IQuiz | null> {
    return QuizModel.findByIdAndUpdate(quizId, data, { new: true });
  }

  static async getById(quizId: string): Promise<IQuiz | null> {
    return QuizModel.findById(quizId);
  }

  static async getByCourse(courseId: string): Promise<IQuiz[]> {
    return QuizModel.find({ course: courseId }).sort({ createdAt: -1 });
  }
}

import { QuizSubmissionModel, IQuizSubmission, IAnswer } from '../models/quizSubmission.Model';
import { QuizModel } from '../models/quiz.Model';
import { Types } from 'mongoose';

export class QuizSubmissionService {
  // Start a quiz attempt
  static async startAttempt(
    quizId: string,
    studentId: string,
    courseId: string,
    enrollmentId: string,
  ): Promise<IQuizSubmission> {
    const existing = await QuizSubmissionModel.findOne({
      quiz: quizId,
      student: studentId,
      finishedAt: { $exists: false },
    });
    if (existing) return existing;

    return QuizSubmissionModel.create({
      quiz: quizId,
      course: courseId,
      enrollment: enrollmentId,
      student: studentId,
      startedAt: new Date(),
      answers: [],
      graded: false,
    });
  }

  // Submit quiz answers
  static async submit(
    quizId: string,
    studentId: string,
    courseId: string,
    enrollmentId: string,
    answers: IAnswer[],
    finishTime?: Date,
  ): Promise<IQuizSubmission> {
    const quiz = await QuizModel.findById(quizId);
    if (!quiz) throw new Error('Quiz not found');

    const submission = await QuizSubmissionModel.findOne({
      quiz: quizId,
      student: studentId,
      finishedAt: { $exists: false },
    });
    if (!submission) throw new Error('No active submission found');

    let totalMarks = 0;
    const qMap = new Map<string, any>();
    quiz.questions.forEach((q) => qMap.set(q._id!.toString(), q));

    const processedAnswers = answers.map((a) => {
      const q = qMap.get(a.questionId.toString());
      let marksObtained: number | undefined = undefined;
      if (q?.kind === 'mcq') {
        const correct = (q.correctOptionIndexes || []).sort();
        const selected = (a.selectedOptionIndexes || []).sort();
        marksObtained =
          JSON.stringify(correct) === JSON.stringify(selected) ? (q.maxMarks ?? 1) : 0;
      } else {
        marksObtained = a.marksObtained ?? undefined;
      }
      if (typeof marksObtained === 'number') totalMarks += marksObtained;
      return { ...a, marksObtained };
    });

    const passed = totalMarks >= (quiz.passingMarks ?? 0);

    submission.answers = processedAnswers;
    submission.totalMarks = totalMarks;
    submission.passed = passed;
    submission.graded = !quiz.questions.some((q) => q.kind !== 'mcq');
    submission.finishedAt = finishTime ?? new Date();

    await submission.save();
    return submission;
  }

  // Manual grading
  static async grade(
    submissionId: string,
    marksForAnswers: { questionId: string; marksObtained: number; feedback?: string }[],
  ): Promise<IQuizSubmission> {
    const submission = await QuizSubmissionModel.findById(submissionId);
    if (!submission) throw new Error('Submission not found');

    const ansMap = new Map(submission.answers.map((a) => [a.questionId.toString(), a]));
    marksForAnswers.forEach((m) => {
      const a = ansMap.get(m.questionId);
      if (a) {
        a.marksObtained = m.marksObtained;
        a.feedback = m.feedback;
      } else {
        submission.answers.push({
          questionId: new Types.ObjectId(m.questionId),
          marksObtained: m.marksObtained,
          feedback: m.feedback,
        });
      }
    });

    let total = 0;
    submission.answers.forEach((a) => {
      if (typeof a.marksObtained === 'number') total += a.marksObtained;
    });

    const quiz = await QuizModel.findById(submission.quiz);
    submission.totalMarks = total;
    submission.passed = total >= (quiz?.passingMarks ?? 0);
    submission.graded = true;

    await submission.save();
    return submission;
  }

  static async getById(submissionId: string): Promise<IQuizSubmission | null> {
    return QuizSubmissionModel.findById(submissionId);
  }

  static async listByQuiz(quizId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      QuizSubmissionModel.find({ quiz: quizId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
      QuizSubmissionModel.countDocuments({ quiz: quizId }),
    ]);
    return { items, total, page, limit };
  }
}

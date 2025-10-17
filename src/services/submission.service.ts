import { SubmissionModel } from '../models/assignmentSubmission.Model';
import { TestModel } from '../models/test.Model';

export class SubmissionService {
  static async submitAssignment(
    studentId: string,
    courseId: string,
    assignmentId: string,
    answer: string,
  ) {
    return await SubmissionModel.create({
      student: studentId,
      course: courseId,
      assignment: assignmentId,
      answer,
      status: 'pending',
    });
  }

  static async submitTest(studentId: string, courseId: string, testId: string, answer: string) {
    const test = await TestModel.findById(testId);
    if (!test) throw new Error('Test not found');

    const obtainedMarks = test.correctAnswer === answer ? test.marks : 0;

    return await SubmissionModel.create({
      student: studentId,
      course: courseId,
      test: testId,
      answer,
      obtainedMarks,
      status: 'evaluated',
    });
  }

  static async evaluateSubmission(submissionId: string, marks: number, feedback?: string) {
    return await SubmissionModel.findByIdAndUpdate(
      submissionId,
      { obtainedMarks: marks, feedback, status: 'evaluated' },
      { new: true },
    );
  }
}

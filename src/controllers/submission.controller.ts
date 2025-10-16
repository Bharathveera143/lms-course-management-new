import { Request, Response } from "express";
import { SubmissionService } from "../services/submission.service";

export class SubmissionController {

  static async submitAssignment(req: Request, res: Response) {
    try {
      const { studentId, courseId, assignmentId } = req.params;
      const { answer } = req.body;

      const submission = await SubmissionService.submitAssignment(
        studentId,
        courseId,
        assignmentId,
        answer
      );

      res.status(201).json(submission);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }


  static async submitTest(req: Request, res: Response) {
    try {
      const { studentId, courseId, testId } = req.params;
      const { answer } = req.body;

      const submission = await SubmissionService.submitTest(
        studentId,
        courseId,
        testId,
        answer
      );

      res.status(201).json(submission);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }


  static async evaluate(req: Request, res: Response) {
    try {
      const { submissionId } = req.params;
      const { marks, feedback } = req.body;

      if (typeof marks !== "number") {
        return res.status(400).json({ error: "Marks must be a number" });
      }

      const updated = await SubmissionService.evaluateSubmission(submissionId, marks, feedback);

      if (!updated) {
        return res.status(404).json({ error: "Submission not found" });
      }

      res.status(200).json({
        message: "Submission evaluated successfully",
        data: updated,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

}

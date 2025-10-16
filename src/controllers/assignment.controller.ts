import { Request, Response } from "express";
import { AssignmentService } from "../services/assignment.service";

export class AssignmentController {
  static async createAssignment(req: Request, res: Response) {
    try {
      const { courseId } = req.params;   
      const data = req.body;             

      const assignment = await AssignmentService.create(courseId, data); 
      res.status(201).json(assignment);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async getAssignments(req: Request, res: Response) {
    try {
      const { courseId } = req.params;
      const assignments = await AssignmentService.getByCourse(courseId);
      res.json(assignments);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}

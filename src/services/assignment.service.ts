import { AssignmentModel } from "../models/assignment.Model";
export class AssignmentService {
    static async create(courseId: string, data: { title: string; description?: string; maxMarks: number }) {
        return await AssignmentModel.create({ ...data, course: courseId });
    }

    static async getByCourse(courseId: string) {
        return await AssignmentModel.find({ course: courseId });
    }
}

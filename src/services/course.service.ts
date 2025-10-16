import mongoose, { FilterQuery, Types } from "mongoose";
import { CourseModel, ICourse } from "../models/course.Model";
import { courseDTO } from "../dtos/coursedto";
import { UserModel } from "../models/user.Model";
import { fixEnrolledCourses } from "../utils/fixEnrolledCourses";
import { EnrollmentModel } from "../models/enrollment.Model";
import { CertificateService } from "./certificate.service";

export class CourseService {
    static async addCourse(data: courseDTO, instructorId?: string) {
        return await CourseModel.create({ ...data, instructor: instructorId });
    }

    static async getCourses(filter: FilterQuery<ICourse> = {}, skip = 0, limit = 10) {
        const total = await CourseModel.countDocuments(filter);
        const courses = await CourseModel.find(filter)
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 })
            .populate("instructor", "name email");
        return { total, courses };
    }

    static async getCourseById(id: string) {
        return await CourseModel.findById(id).populate("instructor", "name email");
    }

    static async updateCourse(id: string, data: Partial<ICourse>) {
        return await CourseModel.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    }

    static async patchCourse(courseId: string, updateData: any) {
        const course = await CourseModel.findById(courseId);
        if (!course) throw new Error("Course not found");

        for (const key in updateData) {
            course.set(key, updateData[key]);
        }

        await course.save();
        return course;
    }

    static async deleteCourse(id: string) {
        return await CourseModel.findByIdAndDelete(id);
    }

    static async enrollCourse(studentId: string, courseId: string) {
        // 1️⃣ Validate student
        const student = await UserModel.findById(studentId);
        if (!student) throw new Error("Student not found");

        // 2️⃣ Prevent duplicate enrollment
        const alreadyEnrolled = student.enrolledCourses.some(
            (ec) => ec.course.toString() === courseId
        );
        if (alreadyEnrolled) throw new Error("Already enrolled");

        // 3️⃣ Create an enrollment record in Enrollment collection
        await EnrollmentModel.create({
            student: new mongoose.Types.ObjectId(studentId),
            course: new mongoose.Types.ObjectId(courseId),
            completed: false,
        });

        // 4️⃣ Also update user's embedded enrolledCourses array
        student.enrolledCourses.push({
            _id: new mongoose.Types.ObjectId(),
            course: new mongoose.Types.ObjectId(courseId),
            completed: false,
        });

        await student.save();

        // 5️⃣ Return confirmation
        return { message: "Course enrolled successfully" };
    }

    static async getStudentCourses(studentId: string) {
        const student = await UserModel.findById(studentId)
            .populate("enrolledCourses.course", "title description instructor");

        if (!student) throw new Error("Student not found");
        return student.enrolledCourses;
    }

    static async changeCourseStatus(
        courseId: string,
        status: "draft" | "published",
        userId: string,
        userRole: "admin" | "instructor"
    ) {
        try {
            if (!mongoose.Types.ObjectId.isValid(courseId)) {
                return { success: false, message: "Invalid courseId" };
            }

            const query: any = { _id: new mongoose.Types.ObjectId(courseId) };

            // Only instructor can update their own course
            if (userRole === "instructor") {
                query.instructor = new mongoose.Types.ObjectId(userId);
            }

            const updated = await CourseModel.findOneAndUpdate(
                query,
                { status },
                { new: true }
            );

            if (!updated) {
                return { success: false, message: "Course not found or permission denied" };
            }

            return { success: true, data: updated };
        } catch (err: any) {
            return { success: false, message: err.message };
        }
    }
    static async completeCourse(studentId: string, courseId: string) {
        // ✅ Validate input
        if (!studentId || !courseId) throw new Error("studentId and courseId are required");

        if (!mongoose.Types.ObjectId.isValid(studentId))
            throw new Error("Invalid studentId format");
        if (!mongoose.Types.ObjectId.isValid(courseId))
            throw new Error("Invalid courseId format");

        const student = await UserModel.findById(studentId);
        if (!student) throw new Error("Student not found");

        const enrolledCourse = student.enrolledCourses.find(
            (ec) => ec.course.toString() === courseId.toString()
        );
        if (!enrolledCourse) throw new Error("Not enrolled in this course");
        if (enrolledCourse.completed) throw new Error("Course already completed");

        // ✅ Mark as completed
        enrolledCourse.completed = true;
        await student.save();

        // ✅ Auto-generate certificate
        const certificate = await CertificateService.generate(studentId, courseId);

        return {
            message: "✅ Course completed & certificate generated!",
            certificate,
        };
    }
}

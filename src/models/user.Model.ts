import mongoose, { Schema, Document, Types } from 'mongoose';
import { ICourse } from './course.Model';

export interface IEnrolledCourse {
  _id?: Types.ObjectId;
  course: Types.ObjectId | ICourse;
  completed: boolean;
}

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'instructor' | 'student';
  enrolledCourses: IEnrolledCourse[];
  createdAt: Date;
  updatedAt: Date;
}

const EnrolledCourseSchema = new Schema<IEnrolledCourse>(
  {
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    completed: { type: Boolean, default: false },
  },
  { _id: true },
);

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'instructor', 'student'], required: true },
    enrolledCourses: { type: [EnrolledCourseSchema], default: [] },
  },
  { timestamps: true },
);

export const UserModel = mongoose.model<IUser>('User', UserSchema);

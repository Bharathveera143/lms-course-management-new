import { Schema, model, Types, Document } from 'mongoose';

export interface IAssignment extends Document {
  course: Types.ObjectId;
  title: string;
  description?: string;
  dueDate?: Date;
  maxMarks?: number;
  createdAt: Date;
  updatedAt: Date;
}

const AssignmentSchema = new Schema<IAssignment>(
  {
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    title: { type: String, required: true },
    description: String,
    dueDate: Date,
    maxMarks: { type: Number, default: 100 },
  },
  { timestamps: true },
);

export const AssignmentModel = model<IAssignment>('Assignment', AssignmentSchema);

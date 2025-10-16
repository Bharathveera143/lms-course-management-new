import { Schema, model, Types, Document } from "mongoose";

export interface ISubmission extends Document {
  assignment: Types.ObjectId;
  student: Types.ObjectId;
  course: Types.ObjectId;
  test?: Types.ObjectId;
  answer: string;
  obtainedMarks?: number;
  feedback?: string;
  status: "pending" | "evaluated";
  submittedAt: Date;
}

const SubmissionSchema = new Schema<ISubmission>(
  {
    assignment: { type: Schema.Types.ObjectId, ref: "Assignment" },
    test: { type: Schema.Types.ObjectId, ref: "Test" },
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    student: { type: Schema.Types.ObjectId, ref: "User", required: true },
    answer: { type: String, required: true },
    obtainedMarks: { type: Number, default: 0 },
    feedback: { type: String },
    status: {
      type: String,
      enum: ["pending", "evaluated"],
      default: "pending",
    },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const SubmissionModel = model<ISubmission>(
  "Submission",
  SubmissionSchema
);

import { Schema, model, Document, Types } from 'mongoose';

export interface IAnswer {
  questionId: Types.ObjectId;
  selectedOptionIndexes?: number[]; // for MCQ
  textAnswer?: string;
  attachments?: { name: string; url: string }[];
  marksObtained?: number; // set after grading
  feedback?: string;
}

export interface IQuizSubmission extends Document {
  quiz: Types.ObjectId;
  course: Types.ObjectId;
  enrollment: Types.ObjectId;
  student: Types.ObjectId;
  answers: IAnswer[];
  totalMarks?: number;
  passed?: boolean;
  graded: boolean;
  startedAt?: Date;
  finishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AnswerSchema = new Schema<IAnswer>(
  {
    questionId: { type: Schema.Types.ObjectId, required: true },
    selectedOptionIndexes: [{ type: Number }],
    textAnswer: String,
    attachments: [{ name: String, url: String }],
    marksObtained: Number,
    feedback: String,
  },
  { _id: false },
);

const QuizSubmissionSchema = new Schema<IQuizSubmission>(
  {
    quiz: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true, index: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    enrollment: { type: Schema.Types.ObjectId, ref: 'Enrollment', required: true, index: true },
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    answers: { type: [AnswerSchema], default: [] },
    totalMarks: Number,
    passed: Boolean,
    graded: { type: Boolean, default: false },
    startedAt: Date,
    finishedAt: Date,
  },
  { timestamps: true },
);

export const QuizSubmissionModel = model<IQuizSubmission>('QuizSubmission', QuizSubmissionSchema);

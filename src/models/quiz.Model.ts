import { Schema, model, Document, Types } from 'mongoose';

export type QuestionKind = 'mcq' | 'coding' | 'subjective';

export interface IQuestion {
  _id?: Types.ObjectId;
  text: string;
  kind: QuestionKind;
  options?: string[]; // for MCQ
  correctOptionIndexes?: number[]; // for MCQ
  maxMarks?: number; // weight for the question
  metadata?: any;
}

export interface IQuiz extends Document {
  course: Types.ObjectId;
  title: string;
  description?: string;
  questions: IQuestion[];
  passingMarks: number; // absolute marks (not percent) or you can store percent depending on use
  timeLimitMinutes?: number; // total time allowed
  published?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema<IQuestion>(
  {
    text: { type: String, required: true },
    kind: { type: String, enum: ['mcq', 'coding', 'subjective'], required: true },
    options: [{ type: String }],
    correctOptionIndexes: [{ type: Number }],
    maxMarks: { type: Number, default: 1 },
    metadata: { type: Schema.Types.Mixed },
  },
  { _id: true },
);

const QuizSchema = new Schema<IQuiz>(
  {
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    title: { type: String, required: true },
    description: String,
    questions: { type: [QuestionSchema], default: [] },
    passingMarks: { type: Number, default: 0 },
    timeLimitMinutes: { type: Number },
    published: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const QuizModel = model<IQuiz>('Quiz', QuizSchema);

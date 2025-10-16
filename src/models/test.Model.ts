// src/models/test.model.ts
import mongoose, { Document, Schema, Types } from "mongoose";

export interface ITest extends Document {
  _id: Types.ObjectId;
  course: Types.ObjectId;
  question: string;
  options: string[];            // option texts
  correctAnswer: string;       // the correct option text (store, but don't expose by default)
  marks: number;
  createdAt: Date;
  updatedAt: Date;
}

const TestSchema = new Schema<ITest>(
  {
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    question: { type: String, required: true, trim: true },
    options: {
      type: [{ type: String, trim: true }],
      validate: {
        validator: (v: string[]) => Array.isArray(v) && v.length >= 2,
        message: "options must be an array with at least 2 items",
      },
      required: true,
    },
    correctAnswer: { type: String, required: true, trim: true },
    marks: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

// ensure correctAnswer is one of options
TestSchema.pre<ITest>("save", function (next) {
  if (!this.options.includes(this.correctAnswer)) {
    return next(new Error("correctAnswer must be one of the options"));
  }
  next();
});

export const TestModel = mongoose.model<ITest>("Test", TestSchema, "tests");

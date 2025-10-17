import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IContent {
  type: 'video' | 'pdf' | 'image' | 'link';
  url: string;
  duration?: number;
}

export interface ILecture {
  title: string;
  description?: string;
  content: IContent;
}

export interface ISection {
  title: string;
  lectures: ILecture[];
}

export interface IInstructorRef {
  _id: Types.ObjectId;
  name?: string;
  email?: string;
}

export interface ICourse extends Document {
  _id: Types.ObjectId;
  instructor: Types.ObjectId | IInstructorRef;
  title: string;
  description: string;
  category: string;
  price: number;
  thumbnail: string;
  sections: ISection[];
  status: 'draft' | 'published';
}

const ContentSchema = new Schema<IContent>(
  {
    type: { type: String, enum: ['video', 'pdf', 'image', 'link'], required: true },
    url: { type: String, required: true },
    duration: Number,
  },
  { _id: false },
);

const LectureSchema = new Schema<ILecture>(
  {
    title: { type: String, required: true },
    description: String,
    content: { type: ContentSchema, required: true },
  },
  { _id: true },
);

const SectionSchema = new Schema<ISection>(
  {
    title: { type: String, required: true },
    lectures: [LectureSchema],
  },
  { _id: true },
);

const CourseSchema = new Schema<ICourse>(
  {
    instructor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    thumbnail: { type: String, required: true },
    sections: [SectionSchema],
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  },
  { timestamps: true },
);

export const CourseModel = mongoose.model<ICourse>('Course', CourseSchema);

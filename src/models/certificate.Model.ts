import { Schema, model, Types, Document } from "mongoose";

export interface ICertificate extends Document {
  student: Types.ObjectId;
  course: Types.ObjectId;
  enrollment?: Types.ObjectId;
  issueDate: Date;
  uniqueCode: string;
  filePath: string;       
  fileUrl: string;          
  revoked?: boolean;
  verified?: boolean;
  qrCodePath?: string;
  viewedCount?: number;
  createdAt: Date;
  updatedAt: Date;
}

const CertificateSchema = new Schema<ICertificate>(
  {
    student: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    enrollment: { type: Schema.Types.ObjectId, ref: "Enrollment" },
    issueDate: { type: Date, default: Date.now },
    uniqueCode: { type: String, required: true, unique: true, index: true },
    filePath: { type: String, required: true },
    fileUrl: { type: String, required: true },
    revoked: { type: Boolean, default: false },
    verified: { type: Boolean, default: true },
    qrCodePath: { type: String },
    viewedCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const CertificateModel = model<ICertificate>("Certificate", CertificateSchema);

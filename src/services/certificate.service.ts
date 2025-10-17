import { CertificateModel } from '../models/certificate.Model';
import { UserModel } from '../models/user.Model';
import { CourseModel } from '../models/course.Model';
import crypto from 'crypto';
import { generatePremiumGoldBlueCertificate } from '../utils/pdfGenerator';
import { generateQRCode } from '../utils/qrGenerator';
import { Types } from 'mongoose';

export class CertificateService {
  // Generate new certificate
  static async generate(studentId: string, courseId: string, enrollmentId?: string) {
    const student = await UserModel.findById(studentId);
    if (!student) throw new Error('Student not found');

    const course = await CourseModel.findById(courseId).populate('instructor');
    if (!course) throw new Error('Course not found');

    // Unique code
    let uniqueCode = crypto.randomBytes(4).toString('hex').toUpperCase();
    const exists = await CertificateModel.findOne({ uniqueCode });
    if (exists) uniqueCode = crypto.randomBytes(4).toString('hex').toUpperCase();

    // QR Code
    const qrCodePath = await generateQRCode(
      `http://localhost:3000/certificates/verify/${uniqueCode}`,
    );

    // Instructor name
    const instructorName = (course as any).instructor?.name || 'Instructor';

    // PDF generation
    const pdfPath = await generatePremiumGoldBlueCertificate(
      student.name,
      course.title,
      uniqueCode,
      instructorName,
      qrCodePath,
    );

    const fileUrl = `/uploads/certificates/${uniqueCode}.pdf`;

    const cert = await CertificateModel.create({
      student: student._id,
      course: course._id,
      enrollment: enrollmentId ? new Types.ObjectId(enrollmentId) : undefined,
      uniqueCode,
      filePath: pdfPath,
      fileUrl,
      qrCodePath,
      revoked: false,
      verified: true,
      viewedCount: 0,
      issueDate: new Date(),
    });

    return cert;
  }

  // List certificates by student
  static async listByStudent(studentId: string) {
    return CertificateModel.find({ student: studentId })
      .populate('student course')
      .sort({ issueDate: -1 });
  }

  // Get certificate by ID
  static async getById(id: string) {
    const cert = await CertificateModel.findById(id).populate('student course');
    if (!cert) throw new Error('Certificate not found');
    return cert;
  }

  // Revoke certificate by unique code
  static async revoke(uniqueCode: string) {
    const cert = await CertificateModel.findOne({ uniqueCode });
    if (!cert) throw new Error('Certificate not found');
    cert.revoked = true;
    cert.verified = false;
    await cert.save();
    return cert;
  }

  // Regenerate certificate
  static async regenerate(id: string) {
    const cert = await CertificateModel.findById(id);
    if (!cert) throw new Error('Certificate not found');

    const uniqueCode = crypto.randomBytes(4).toString('hex').toUpperCase();
    const qrCodePath = await generateQRCode(
      `http://localhost:5000/certificates/verify/${uniqueCode}`,
    );

    const student = await UserModel.findById(cert.student);
    const course = await CourseModel.findById(cert.course).populate('instructor');
    if (!student || !course) throw new Error('Student or course not found');

    const instructorName = (course as any).instructor?.name || 'Instructor';
    const pdfPath = await generatePremiumGoldBlueCertificate(
      student.name,
      course.title,
      uniqueCode,
      instructorName,
      qrCodePath,
    );

    cert.uniqueCode = uniqueCode;
    cert.filePath = pdfPath;
    cert.fileUrl = `/uploads/certificates/${uniqueCode}.pdf`;
    cert.qrCodePath = qrCodePath;
    cert.revoked = false;
    cert.verified = true;
    cert.issueDate = new Date();
    await cert.save();

    return cert;
  }

  // Verification page
  static async verify(uniqueCode: string) {
    const cert = await CertificateModel.findOne({ uniqueCode }).populate('student course');
    if (!cert) throw new Error('Certificate not found');

    cert.viewedCount = (cert.viewedCount || 0) + 1;
    await cert.save();

    return {
      studentName: (cert.student as any).name,
      courseTitle: (cert.course as any).title,
      issueDate: cert.issueDate,
      status: cert.revoked ? 'Revoked' : 'Verified',
      viewedCount: cert.viewedCount,
    };
  }

  //Download certificate

  static async download(id: string) {
    const cert = await CertificateModel.findById(id);
    if (!cert) throw new Error('Certificate not found');
    if (!cert.filePath) throw new Error('Certificate file not available');

    return {
      filePath: cert.filePath,
      fileName: `${cert.uniqueCode}.pdf`,
    };
  }
}

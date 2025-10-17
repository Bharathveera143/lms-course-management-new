import { Router } from 'express';
import { CertificateController } from '../controllers/certificate.controller';
import { authenticateJWT } from '../middlewares/authMiddleware';
import { CourseController } from '../controllers/course.controller';

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Certificates
 *     description: Manage course completion certificates (generate, list, get, revoke, regenerate, verify)
 *
 * components:
 *   schemas:
 *     Certificate:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: 64f3c4a2e1234567890abcdef
 *         student:
 *           type: string
 *           example: 64f3c3f5e1234567890abcde
 *         course:
 *           type: string
 *           example: 64f3c3d1e1234567890abcd0
 *         enrollment:
 *           type: string
 *           nullable: true
 *         issueDate:
 *           type: string
 *           format: date-time
 *           example: 2025-10-13T06:50:01.000Z
 *         uniqueCode:
 *           type: string
 *           example: AB12CD34
 *         filePath:
 *           type: string
 *           example: /uploads/certificates/AB12CD34.pdf
 *         fileUrl:
 *           type: string
 *           example: /uploads/certificates/AB12CD34.pdf
 *         revoked:
 *           type: boolean
 *           example: false
 *         verified:
 *           type: boolean
 *           example: true
 *         qrCodePath:
 *           type: string
 *           example: /uploads/qrcodes/AB12CD34.png
 *         viewedCount:
 *           type: integer
 *           example: 0
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /certificates:
 *   post:
 *     summary: Generate a new certificate for a student
 *     tags: [Certificates]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               studentId:
 *                 type: string
 *                 description: MongoDB ObjectId of the student
 *               courseId:
 *                 type: string
 *                 description: MongoDB ObjectId of the course
 *               enrollmentId:
 *                 type: string
 *                 description: Optional enrollment reference
 *             required:
 *               - studentId
 *               - courseId
 *             example:
 *               studentId: 64f3c3f5e1234567890abcde
 *               courseId: 64f3c3d1e1234567890abcd0
 *     responses:
 *       201:
 *         description: Certificate generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Certificate'
 *       400:
 *         description: Invalid request or error generating certificate
 *       401:
 *         description: Unauthorized
 */
router.post('/', authenticateJWT(['admin', 'instructor']), CertificateController.generate);

/**
 * @swagger
 * /certificates/student/{studentId}:
 *   get:
 *     summary: List all certificates of a student
 *     tags: [Certificates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: studentId
 *         in: path
 *         required: true
 *         description: MongoDB ObjectId of the student
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Array of certificates
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Certificate'
 *       400:
 *         description: Invalid studentId
 *       401:
 *         description: Unauthorized
 */
router.get(
  '/student/:studentId',
  authenticateJWT(['admin', 'instructor', 'student']),
  CertificateController.listByStudent,
);

/**
 * @swagger
 * /certificates/{id}:
 *   get:
 *     summary: Get a certificate by ID
 *     tags: [Certificates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Certificate MongoDB ObjectId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Certificate details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Certificate'
 *       404:
 *         description: Certificate not found
 *       401:
 *         description: Unauthorized
 */
router.get(
  '/:id',
  authenticateJWT(['admin', 'instructor', 'student']),
  CertificateController.getById,
);

/**
 * @swagger
 * /certificates/revoke/{code}:
 *   patch:
 *     summary: Revoke a certificate using its unique code
 *     tags: [Certificates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: code
 *         in: path
 *         required: true
 *         description: Unique certificate code (displayed on PDF/QR)
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Certificate revoked successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Certificate'
 *       400:
 *         description: Error revoking certificate
 *       401:
 *         description: Unauthorized
 */
router.patch(
  '/revoke/:code',
  authenticateJWT(['admin', 'instructor']),
  CertificateController.revoke,
);

/**
 * @swagger
 * /certificates/{id}/regenerate:
 *   post:
 *     summary: Regenerate a certificate (new PDF & QR code)
 *     tags: [Certificates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Certificate MongoDB ObjectId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Certificate regenerated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Certificate'
 *       400:
 *         description: Error regenerating certificate
 *       401:
 *         description: Unauthorized
 */
router.post(
  '/:id/regenerate',
  authenticateJWT(['admin', 'instructor']),
  CertificateController.regenerate,
);

/**
 * @swagger
 * /certificates/verify/{code}:
 *   get:
 *     summary: Public page to verify a certificate using its unique code
 *     tags: [Certificates]
 *     parameters:
 *       - name: code
 *         in: path
 *         required: true
 *         description: Unique certificate code
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Certificate verification info
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Certificate'
 *       404:
 *         description: Certificate not found
 */
router.get('/verify/:code', CertificateController.verifyPage);

/**
 * @swagger
 * tags:
 *   - name: Certificates
 *     description: Manage course completion certificates (generate, list, get, revoke, regenerate, verify, download)
 */

/**
 * @swagger
 * /certificates/download/{id}:
 *   get:
 *     summary: Download a certificate PDF by its ID
 *     tags: [Certificates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Certificate MongoDB ObjectId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Certificate PDF download
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       401:
 *         description: Unauthorized (JWT missing or invalid)
 *       404:
 *         description: Certificate not found
 */
router.get(
  '/download/:id',
  authenticateJWT(['admin', 'instructor', 'student']),
  CertificateController.download,
);

/**
 * @swagger
 * /certificates/complete:
 *   patch:
 *     summary: "Mark a course as completed (student)"
 *     description: "Marks the enrolled course as completed for the logged-in student."
 *     tags:
 *       - Certificates
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       description: "Course ID to mark as completed"
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - courseId
 *             properties:
 *               courseId:
 *                 type: string
 *                 example: 64f1a2e9a2b4c123456789ab
 *     responses:
 *       200:
 *         description: "Course marked as completed successfully"
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Course marked as completed
 *       400:
 *         description: "Bad request (course not found, already completed, or invalid ID)"
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Student not enrolled in this course
 */
router.patch('/complete', authenticateJWT(['student']), CourseController.completeCourse);

export default router;

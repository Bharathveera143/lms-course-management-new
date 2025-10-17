import { Router } from 'express';
import { CourseController } from '../controllers/course.controller';
import { authenticateJWT } from '../middlewares/authMiddleware';
import { CertificateController } from '../controllers/certificate.controller';
import multer, { FileFilterCallback } from 'multer';

const router = Router();

// ------------------ Multer Setup ------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});

const upload = multer({ storage });

// ------------------ ROUTE ------------------

/**
 * @swagger
 * tags:
 *   name: Courses
 *   description: "Course management"
 */

/**
 * @swagger
 * /courses/publish:
 *   patch:
 *     summary: Publish a course
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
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
 *                 example: 6700abc1234567890def1234
 *     responses:
 *       200:
 *         description: Course published successfully
 *       400:
 *         description: Invalid input
 *       404:
 *         description: Course not found or permission denied
 */
router.patch('/publish', authenticateJWT(['admin', 'instructor']), CourseController.publishCourse);

/**
 * @swagger
 * /courses/draft:
 *   patch:
 *     summary: Move a course to draft
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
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
 *                 example: 6700abc1234567890def1234
 *     responses:
 *       200:
 *         description: Course moved to draft successfully
 *       400:
 *         description: Invalid input
 *       404:
 *         description: Course not found or permission denied
 */
router.patch('/draft', authenticateJWT(['admin', 'instructor']), CourseController.draftCourse);

/**
 * @swagger
 * /courses:
 *   post:
 *     summary: "Create a new course with uploaded files and optional manual lectures"
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - category
 *               - price
 *               - instructorId
 *             properties:
 *               title:
 *                 type: string
 *                 description: "Course title"
 *               description:
 *                 type: string
 *                 description: "Short description of the course"
 *               category:
 *                 type: string
 *                 enum:
 *                   - Beginner
 *                   - Intermediate
 *                   - Advanced
 *                 description: "Course difficulty level"
 *               price:
 *                 type: number
 *                 description: "Course price"
 *               language:
 *                 type: string
 *                 description: "Course language (optional, default: English)"
 *               instructorId:
 *                 type: string
 *                 description: "ID of the instructor creating the course"
 *               lectures:
 *                 type: string
 *                 description: "Optional JSON string of manual lectures. Each lecture object must include a `title` and can optionally include `description`, `videoUrl`, `pdfUrl`, or `imageUrl`."
 *                 example: '[{"title":"Intro Lecture","videoUrl":"https://example.com/video1"},{"title":"PDF Lecture","pdfUrl":"https://example.com/file.pdf"}]'
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *                 description: "Course thumbnail image"
 *               videos:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "Upload one or more course videos. The filename will be used as the lecture title."
 *               pdfs:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "Upload one or more PDFs. The filename will be used as the lecture title."
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "Upload one or more images. The filename will be used as the lecture title."
 *     responses:
 *       201:
 *         description: "Course created successfully"
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 course:
 *                   type: object
 *                   description: "The created course object"
 *       400:
 *         description: "Missing required fields or invalid input"
 *       500:
 *         description: "Server error"
 */

router.post(
  '/',
  authenticateJWT(['admin', 'instructor']),
  upload.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'videos' },
    { name: 'pdfs' },
    { name: 'images' },
  ]),
  CourseController.createCourseWithFiles,
);

/**
 * @swagger
 * /courses:
 *   get:
 *     summary: Get all courses (with optional filters and pagination)
 *     tags: [Courses]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: tag
 *         schema:
 *           type: string
 *       - in: query
 *         name: level
 *         schema:
 *           type: string
 *           enum: [beginner, intermediate, advanced]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of courses
 */
router.get('/', authenticateJWT(), CourseController.getCourses);

/**
 * @swagger
 * /courses/{id}:
 *   get:
 *     summary: Get a course by ID
 *     tags: [Courses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Course ID
 *     responses:
 *       200:
 *         description: Course object
 *       404:
 *         description: Course not found
 */
router.get('/:id', CourseController.getCourseById);

/**
 * @swagger
 * /courses/{id}:
 *   put:
 *     summary: "Fully update a course by ID"
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: "ID of the course to update"
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - category
 *               - price
 *               - instructorId
 *             properties:
 *               title:
 *                 type: string
 *                 description: "Course title"
 *               description:
 *                 type: string
 *                 description: "Short description of the course"
 *               category:
 *                 type: string
 *                 enum:
 *                   - Beginner
 *                   - Intermediate
 *                   - Advanced
 *                 description: "Course difficulty level"
 *               price:
 *                 type: number
 *                 description: "Course price"
 *               language:
 *                 type: string
 *                 description: "Course language (default: English)"
 *               instructorId:
 *                 type: string
 *                 description: "ID of the instructor"
 *               lectures:
 *                 type: string
 *                 description: "JSON string of lectures"
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *                 description: "Course thumbnail"
 *               videos:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "Videos (filename used as lecture title)"
 *               pdfs:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "PDFs (filename used as lecture title)"
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "Images (filename used as lecture title)"
 *     responses:
 *       200:
 *         description: "Course fully updated successfully"
 *       400:
 *         description: "Validation error"
 *       404:
 *         description: "Course not found"
 *       500:
 *         description: "Server error"
 */
router.put(
  '/:id',
  authenticateJWT(['admin', 'instructor']),
  upload.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'videos' },
    { name: 'pdfs' },
    { name: 'images' },
  ]),
  CourseController.updateCourse,
);

/**
 * @swagger
 * /courses/{id}:
 *   patch:
 *     summary: "Partially update a course by ID"
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: "ID of the course to partially update"
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 description: "Course title"
 *               description:
 *                 type: string
 *                 description: "Course description"
 *               category:
 *                 type: string
 *                 enum:
 *                   - Beginner
 *                   - Intermediate
 *                   - Advanced
 *                 description: "Course difficulty level"
 *               price:
 *                 type: number
 *                 description: "Course price"
 *               language:
 *                 type: string
 *                 description: "Course language"
 *               lectures:
 *                 type: string
 *                 description: "JSON string of lectures"
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *                 description: "Course thumbnail"
 *               videos:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "Videos (filename used as lecture title)"
 *               pdfs:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "PDFs (filename used as lecture title)"
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "Images (filename used as lecture title)"
 *     responses:
 *       200:
 *         description: "Course partially updated successfully"
 *       400:
 *         description: "Validation error"
 *       404:
 *         description: "Course not found"
 *       500:
 *         description: "Server error"
 */
router.patch(
  '/:id',
  authenticateJWT(['admin', 'instructor']),
  upload.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'videos' },
    { name: 'pdfs' },
    { name: 'images' },
  ]),
  CourseController.patchCourse,
);

/**
 * @swagger
 * /courses/{id}:
 *   delete:
 *     summary: Delete a course by ID
 *     tags: [Courses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Course deleted
 *       404:
 *         description: Course not found
 */
router.delete('/:id', authenticateJWT(['admin', 'instructor']), CourseController.deleteCourse);

/**
 * @swagger
 * /courses/enroll:
 *   post:
 *     summary: Enroll a student in a course
 *     tags: [Courses]
 *     description: Allows a student to enroll in a specific course. Also creates an enrollment record and updates the student's enrolledCourses list.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - studentId
 *               - courseId
 *             properties:
 *               studentId:
 *                 type: string
 *                 description: ID of the student enrolling in the course
 *                 example: "68edf64580f4c16d5c3db386"
 *               courseId:
 *                 type: string
 *                 description: ID of the course to enroll in
 *                 example: "68ee237ee4fd77d5c6cbe049"
 *     responses:
 *       200:
 *         description: Course enrolled successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Course enrolled successfully
 *       400:
 *         description: Invalid input or already enrolled
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Already enrolled
 */
router.post('/enroll', authenticateJWT(['student']), CourseController.enrollCourse);

/**
 * @swagger
 * /certificates/complete:
 *   patch:
 *     summary: Mark a course as completed (auto-generates certificate)
 *     tags: [Certificate Completion]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - studentId
 *               - courseId
 *             properties:
 *               studentId:
 *                 type: string
 *                 example: 68ef7b3e6b77a0ea7fa9545c
 *               courseId:
 *                 type: string
 *                 example: 68ee237ee4fd77d5c6cbe049
 *     responses:
 *       200:
 *         description: Course completed and certificate generated
 *       400:
 *         description: Bad Request
 */
router.patch('/complete', authenticateJWT(['student']), CourseController.completeCourse);

export default router;

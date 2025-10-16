import { Router } from "express";
import { UserController } from "../controllers/user.controller";
import { authenticateJWT } from "../middlewares/authMiddleware";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management
 */

/**
 * @swagger
 * /users/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password, role]
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [admin, instructor, student]
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Validation error
 */
router.post("/register", UserController.register);

/**
 * @swagger
 * /users/login:
 *   post:
 *     summary: Login user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [admin, instructor, student]
 *     responses:
 *       200:
 *         description: Login successful (returns token)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *       401:
 *         description: Invalid credentials
 */
router.post("/login", UserController.login);

/**
 * @swagger
 * /users/students:
 *   get:
 *     summary: Retrieve all students (accessible only to admin and instructor)
 *     description: Returns a list of all students, including their enrolled courses. Access is restricted to users with the role **admin** or **instructor**.
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []      # Requires JWT Bearer token
 *     responses:
 *       200:
 *         description: Successfully retrieved list of students
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   example: 2
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: "671be8d9123abc456def7890"
 *                       name:
 *                         type: string
 *                         example: "Bharath Veera"
 *                       email:
 *                         type: string
 *                         example: "bharath@example.com"
 *                       role:
 *                         type: string
 *                         example: "student"
 *                       enrolledCourses:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             course:
 *                               type: object
 *                               properties:
 *                                 _id:
 *                                   type: string
 *                                   example: "671acdd9123abc456def1234"
 *                                 title:
 *                                   type: string
 *                                   example: "Node.js for Beginners"
 *       401:
 *         description: Unauthorized — Missing or invalid JWT token
 *         content:
 *           application/json:
 *             example:
 *               error: "No token provided or invalid token"
 *       403:
 *         description: Forbidden — User does not have permission
 *         content:
 *           application/json:
 *             example:
 *               error: "Forbidden: insufficient permission"
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             example:
 *               error: "Server error"
 */
router.get("/students", authenticateJWT(["admin", "instructor"]), UserController.getAllStudents);


/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     summary: Delete a user by ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User deleted
 *       404:
 *         description: User not found
 */
router.delete("/:id", authenticateJWT, UserController.deleteUser);

export default router;

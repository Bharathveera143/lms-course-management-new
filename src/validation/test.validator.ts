import { body, param, query } from "express-validator";

export const createTestValidator = [
  param("courseId").isMongoId().withMessage("Invalid courseId"),
  body("question").isString().notEmpty().withMessage("question is required"),
  body("options")
    .isArray({ min: 2 })
    .withMessage("options must be an array with at least 2 strings"),
  body("options.*").isString().notEmpty().withMessage("each option must be a non-empty string"),
  body("correctAnswer").isString().notEmpty().withMessage("correctAnswer is required"),
  body("marks").isInt({ min: 0 }).withMessage("marks must be an integer >= 0"),
];

export const updateTestValidator = [
  param("testId").isMongoId().withMessage("Invalid testId"),
  body("question").optional().isString().notEmpty(),
  body("options").optional().isArray({ min: 2 }),
  body("options.*").optional().isString().notEmpty(),
  body("correctAnswer").optional().isString().notEmpty(),
  body("marks").optional().isInt({ min: 0 }),
];

export const idParamValidator = [param("testId").isMongoId().withMessage("Invalid testId")];

export const getByCourseValidator = [
  param("courseId").isMongoId().withMessage("Invalid courseId"),
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
  query("includeAnswers").optional().isBoolean().toBoolean(),
];

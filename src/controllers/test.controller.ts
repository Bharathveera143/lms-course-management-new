// src/controllers/test.controller.ts
import { Request, Response, NextFunction } from "express";
import { TestService } from "../services/test.service";
import { validationResult } from "express-validator";

export class TestController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const courseId = req.params.courseId;
      const { question, options, correctAnswer, marks } = req.body;
      const test = await TestService.create(courseId, { question, options, correctAnswer, marks });
      // Never return correctAnswer in response by default
      const { correctAnswer: _ca, ...safe } = test.toObject();
      res.status(201).json({ message: "Test created successfully", test: safe });
    } catch (err) {
      next(err);
    }
  }

  static async bulkCreate(req: Request, res: Response, next: NextFunction) {
    try {
      const courseId = req.params.courseId;
      const tests = req.body.tests;
      if (!Array.isArray(tests) || tests.length === 0) {
        return res.status(400).json({ error: "tests must be a non-empty array" });
      }
      const created = await TestService.bulkCreate(courseId, tests);
      res.status(201).json({ message: `${created.length} tests created`, createdCount: created.length });
    } catch (err) {
      next(err);
    }
  }

  static async getByCourse(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const courseId = req.params.courseId;
      const page = Number(req.query.page || 1);
      const limit = Number(req.query.limit || 20);
      const includeAnswers = req.query.includeAnswers === "true" || req.query.includeAnswers === "true";

      const result = await TestService.getByCourse(courseId, page, limit, includeAnswers);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const testId = req.params.testId;
      const includeAnswers = req.query.includeAnswers === "true" || req.query.includeAnswers === "true";
      const test = await TestService.getById(testId, includeAnswers);
      if (!test) return res.status(404).json({ error: "Test not found" });
      res.json(test);
    } catch (err) {
      next(err);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const testId = req.params.testId;
      const payload = req.body;
      const updated = await TestService.update(testId, payload);
      const { correctAnswer: _ca, ...safe } = updated.toObject();
      res.json({ message: "Test updated", test: safe });
    } catch (err) {
      next(err);
    }
  }

  static async remove(req: Request, res: Response, next: NextFunction) {
    try {
      const testId = req.params.testId;
      const deleted = await TestService.remove(testId);
      if (!deleted) return res.status(404).json({ error: "Test not found" });
      res.json({ message: "Test deleted" });
    } catch (err) {
      next(err);
    }
  }
}

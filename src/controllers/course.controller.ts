import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { CourseService } from '../services/course.service';
import { CourseModel, ICourse } from '../models/course.Model';

interface LectureInput {
  title: string;
  description?: string;
  content?: { type: 'video' | 'pdf' | 'image' | 'link'; url: string; duration?: number };
  videoUrl?: string;
  pdfUrl?: string;
  imageUrl?: string;
}

interface SectionInput {
  title: string;
  lectures?: LectureInput[];
}

export class CourseController {
  static async createCourseWithFiles(req: Request, res: Response) {
    try {
      const { title, description, category, price, language, instructorId, lectures } = req.body;

      if (!title || !description || !category || !price || !instructorId) {
        return res.status(400).json({
          message: 'Missing required fields: title, description, category, price, instructorId.',
        });
      }

      const allowedCategories = ['Beginner', 'Intermediate', 'Advanced'];
      if (!allowedCategories.includes(category)) {
        return res
          .status(400)
          .json({ message: 'Invalid category. Must be Beginner, Intermediate, or Advanced.' });
      }

      let thumbnailUrl = '';
      const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
      if (files?.thumbnail?.length) {
        thumbnailUrl = files.thumbnail[0].path;
      }

      const section: SectionInput = { title: 'Section 1', lectures: [] };

      const addFiles = (
        fileArray: Express.Multer.File[] | undefined,
        type: 'video' | 'pdf' | 'image',
      ) => {
        if (!fileArray) return;
        fileArray.forEach((file) => {
          section.lectures!.push({
            title: file.originalname, // use filename as title
            content: { type, url: file.path, ...(type === 'video' ? { duration: 0 } : {}) },
          });
        });
      };

      addFiles(files?.videos, 'video');
      addFiles(files?.pdfs, 'pdf');
      addFiles(files?.images, 'image');

      if (lectures) {
        let parsedLectures: LectureInput[] = [];
        try {
          parsedLectures = typeof lectures === 'string' ? JSON.parse(lectures) : lectures;
        } catch {
          return res.status(400).json({ message: 'Invalid JSON format in lectures field.' });
        }

        parsedLectures.forEach((l) => {
          if (!l.content) {
            if (l.videoUrl) l.content = { type: 'link', url: l.videoUrl };
            else if (l.pdfUrl) l.content = { type: 'pdf', url: l.pdfUrl };
            else if (l.imageUrl) l.content = { type: 'image', url: l.imageUrl };
            else l.content = { type: 'link', url: '' };
          }
          section.lectures!.push(l);
        });
      }

      const courseData = {
        title,
        description,
        category,
        price,
        language: language || 'English',
        thumbnail: thumbnailUrl,
        sections: [section],
      };

      const course = await CourseService.addCourse(courseData, instructorId);

      return res.status(201).json({ message: 'Course created successfully', course });
    } catch (err: any) {
      console.error(err);
      return res.status(500).json({ message: 'Error creating course', error: err.message });
    }
  }

  static async getCourses(req: Request, res: Response) {
    try {
      const user = (req as any).user;
      if (!user) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const filter: any = {};
      if (user.role === 'student') {
        filter.status = 'published';
      }
      const courses = await CourseModel.find(filter).sort({ createdAt: -1 });

      res.json(courses);
    } catch (err) {
      console.error('Error in getCourses:', err);
      res.status(500).json({ message: 'Server error' });
    }
  }

  static async getCourseById(req: Request, res: Response) {
    try {
      const course = await CourseService.getCourseById(req.params.id);
      if (!course) return res.status(404).json({ error: 'Course not found' });
      res.json(course);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async updateCourse(req: Request, res: Response) {
    try {
      const course = await CourseService.updateCourse(req.params.id, req.body);
      res.json(course);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
  static async patchCourse(req: Request, res: Response) {
    try {
      const courseId = req.params.id;
      const { title, description, category, price, language, lectures } = req.body;

      const allowedCategories = ['Beginner', 'Intermediate', 'Advanced'];
      if (category && !allowedCategories.includes(category)) {
        return res
          .status(400)
          .json({ message: 'Invalid category. Must be Beginner, Intermediate, or Advanced.' });
      }

      const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

      const updateData: any = {};
      if (title) updateData.title = title;
      if (description) updateData.description = description;
      if (category) updateData.category = category;
      if (price) updateData.price = price;
      if (language) updateData.language = language;

      if (files?.thumbnail && files.thumbnail.length > 0) {
        updateData.thumbnail = files.thumbnail[0].path;
      }

      const sections: SectionInput[] = [];
      if (lectures) {
        const parsedLectures: LectureInput[] =
          typeof lectures === 'string' ? JSON.parse(lectures) : lectures;

        const section: SectionInput = { title: 'Section 1', lectures: [] };

        parsedLectures.forEach((l) => {
          if (!l.content) {
            if (l.videoUrl) l.content = { type: 'link', url: l.videoUrl };
            else if (l.pdfUrl) l.content = { type: 'pdf', url: l.pdfUrl };
            else if (l.imageUrl) l.content = { type: 'image', url: l.imageUrl };
            else l.content = { type: 'link', url: '' };
          }
          section.lectures!.push(l);
        });
        const addFiles = (
          fileArray: Express.Multer.File[] | undefined,
          type: 'video' | 'pdf' | 'image',
        ) => {
          if (!fileArray) return;
          fileArray.forEach((file) => {
            section.lectures!.push({
              title: file.originalname,
              content: { type, url: file.path, ...(type === 'video' ? { duration: 0 } : {}) },
            });
          });
        };

        addFiles(files?.videos, 'video');
        addFiles(files?.pdfs, 'pdf');
        addFiles(files?.images, 'image');

        sections.push(section);
        updateData.sections = sections;
      }

      const updatedCourse = await CourseService.patchCourse(courseId, updateData);
      return res
        .status(200)
        .json({ message: 'Course updated successfully', course: updatedCourse });
    } catch (err: any) {
      console.error(err);
      return res.status(400).json({ message: 'Error updating course', error: err.message });
    }
  }

  static async deleteCourse(req: Request, res: Response) {
    try {
      await CourseService.deleteCourse(req.params.id);
      res.json({ message: 'Course deleted' });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async enrollCourse(req: Request, res: Response) {
    try {
      const { studentId, courseId } = req.body;
      const result = await CourseService.enrollCourse(studentId, courseId);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async publishCourse(req: Request, res: Response) {
    try {
      const { courseId } = req.body;
      const user = (req as any).user;

      if (!courseId) {
        return res.status(400).json({ success: false, message: 'courseId is required' });
      }

      const result = await CourseService.changeCourseStatus(
        courseId,
        'published',
        user.id,
        user.role,
      );

      if (!result.success) {
        return res.status(404).json(result);
      }

      return res.status(200).json({
        success: true,
        message: 'Course published successfully',
        data: result.data,
      });
    } catch (err: any) {
      return res
        .status(500)
        .json({ success: false, message: 'Error publishing course', error: err.message });
    }
  }

  static async draftCourse(req: Request, res: Response) {
    try {
      const { courseId } = req.body;
      const user = (req as any).user;

      if (!courseId) {
        return res.status(400).json({ success: false, message: 'courseId is required' });
      }

      const result = await CourseService.changeCourseStatus(courseId, 'draft', user.id, user.role);

      if (!result.success) {
        return res.status(404).json(result);
      }

      return res.status(200).json({
        success: true,
        message: 'Course moved to draft successfully',
        data: result.data,
      });
    } catch (err: any) {
      return res
        .status(500)
        .json({ success: false, message: 'Error moving course to draft', error: err.message });
    }
  }

  static async completeCourse(req: Request, res: Response) {
    try {
      const { studentId, courseId } = req.body;

      const result = await CourseService.completeCourse(studentId, courseId);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}

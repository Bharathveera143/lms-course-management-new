import { Request, Response } from "express";
import { CertificateService } from "../services/certificate.service";
import fs from "fs";
import path from "path";

export class CertificateController {
  static async generate(req: Request, res: Response) {
    try {
      const { studentId, courseId, enrollmentId } = req.body;
      const cert = await CertificateService.generate(studentId, courseId, enrollmentId);
      res.status(201).json(cert);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async listByStudent(req: Request, res: Response) {
    try {
      const { studentId } = req.params;
      const certs = await CertificateService.listByStudent(studentId);
      res.json(certs);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const cert = await CertificateService.getById(id);
      res.json(cert);
    } catch (err: any) {
      res.status(404).json({ error: err.message });
    }
  }

  static async revoke(req: Request, res: Response) {
    try {
      const { code } = req.params;
      const cert = await CertificateService.revoke(code);
      res.json({ message: "Certificate revoked", cert });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async regenerate(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const cert = await CertificateService.regenerate(id);
      res.json({ message: "Certificate regenerated", cert });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async verifyPage(req: Request, res: Response) {
    try {
      const { code } = req.params;
      const data = await CertificateService.verify(code);
      res.json(data); // You can later render a beautiful HTML page with this data
    } catch (err: any) {
      res.status(404).json({ error: err.message });
    }
  }
  static async download(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { filePath, fileName } = await CertificateService.download(id);

      // Check if file exists
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: "Certificate file not found" });
      }

      // Set headers for file download
      res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
      res.setHeader("Content-Type", "application/pdf");

      // Create read stream and pipe to response
      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);

      fileStream.on("error", (err) => {
        console.error(err);
        res.status(500).json({ error: "Error reading certificate file" });
      });
    } catch (err: any) {
      res.status(404).json({ error: err.message });
    }
  }

}

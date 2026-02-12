import { Response, NextFunction } from "express";
import { upload, uploadSingle } from "../config/multer";
import { MulterRequest } from "../types/expres";

// Single file upload middleware
export const uploadSingleFile = (fieldName: string = "file")=> {
  return (req: MulterRequest, res: Response, next: NextFunction) => {
    const uploadMiddleware = uploadSingle.single(fieldName);

    uploadMiddleware(req, res, (err: any) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: err.message || "File upload failed",
          error: err.code,
        });
      }
      next();
    });
  };
};

// Multiple files upload middleware
export const uploadMultipleFiles = (
  fieldName: string = "files",
  maxCount: number = 5,
) => {
  return (req: MulterRequest, res: Response, next: NextFunction) => {
    const uploadMiddleware = upload.array(fieldName, maxCount);

    uploadMiddleware(req, res, (err: any) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: err.message || "Files upload failed",
          error: err.code,
        });
      }
      next();
    });
  };
};

// Mixed fields upload (different files in different fields)
export const uploadMixedFiles = (
  fields: { name: string; maxCount?: number }[],
) => {
  return (req: MulterRequest, res: Response, next: NextFunction) => {
    const uploadFields = fields.map((field) => ({
      name: field.name,
      maxCount: field.maxCount || 1,
    }));

    const uploadMiddleware = upload.fields(uploadFields);

    uploadMiddleware(req, res, (err: any) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: err.message || "Files upload failed",
          error: err.code,
        });
      }
      next();
    });
  };
};

// File validation middleware
export const validateFile = (
  allowedTypes: string[] = ["image/jpeg", "image/png", "application/pdf"],
  maxSize: number = 5 * 1024 * 1024,
) => {
  return (req: MulterRequest, res: Response, next: NextFunction) => {
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    // Check file type
    if (!allowedTypes.includes(file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: `Invalid file type. Allowed types: ${allowedTypes.join(", ")}`,
      });
    }

    // Check file size
    if (file.size > maxSize) {
      return res.status(400).json({
        success: false,
        message: `File size exceeds ${maxSize / (1024 * 1024)}MB limit`,
      });
    }

    next();
  };
};

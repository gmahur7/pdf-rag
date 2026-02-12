import { Response } from "express";
import { MulterRequest } from "../types/expres";
import { UploadedFile } from "../types/file.types";
import { addFileReadyTask } from "../queue/upload.queue";

export const uploadSingle = async (req: MulterRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const file = req.file as UploadedFile;

    // Generate URL for accessing the file
    const fileUrl = `${req.protocol}://${req.get("host")}/${file.path.replace(/\\/g, "/")}`;

    await addFileReadyTask({
      fileName: file.filename,
      path: file.path,
      destination: file.destination,
    });

    res.status(200).json({
      success: true,
      message: "File uploaded successfully",
      data: {
        filename: file.filename,
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path,
        url: fileUrl,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Upload failed",
      error: error.message,
    });
  }
};

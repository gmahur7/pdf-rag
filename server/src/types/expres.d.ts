import { Request } from 'express';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
  };
  validated?: unknown;
}

export interface MulterRequest extends Request {
  file?: Express.Multer.File | undefined;
  files?:
    | { [fieldname: string]: Express.Multer.File[] }
    | Express.Multer.File[]
    | undefined;
}
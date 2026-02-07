import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

export type RequestSource = 'body' | 'query' | 'params';

export function validate<T extends z.ZodType>(
  schema: T,
  source: RequestSource = 'body',
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const raw = req[source];
    const result = schema.safeParse(raw);
    if (result.success) {
      (req as Request & { validated: z.infer<T> }).validated = result.data;
      next();
    } else {
      res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: result.error.issues,
      });
    }
  };
}

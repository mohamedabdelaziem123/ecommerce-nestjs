import { BadRequestException } from '@nestjs/common';
import { NextFunction } from 'express';
import type { Request, Response } from 'express';

export const preAuthentication = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (req.headers.authorization?.split(' ')?.length != 2) {
    throw new BadRequestException('no authorization key');
  }

  next();
};

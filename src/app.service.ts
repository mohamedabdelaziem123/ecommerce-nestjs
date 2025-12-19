import { BadRequestException, Injectable } from '@nestjs/common';
import { pipeline } from 'node:stream';
import { promisify } from 'node:util';
import { S3Service } from './common';
import { Response } from 'express';

@Injectable()
export class AppService {
  constructor(private readonly s3Service: S3Service) {}
  getHello(): string {
    return 'Hello World!';
  }

  getAssets = async (
    query: { download?: string; downloadName?: string },
    params: { assets: string[] },
    res: Response,
  ): Promise<void> => {
    try {
      const writePipeLine = promisify(pipeline);
      const { download = 'false', downloadName } = query;

      const assetPath = params.assets;

      const Key = assetPath.join('/');
      if (!Key) {
        throw new BadRequestException('missing resource key');
      }
      const s3Response = await this.s3Service.getFile({ Key });
      if (!s3Response?.Body) {
        throw new BadRequestException('fail to fetch this resource');
      }
      res.setHeader(
        'Content-Type',
        s3Response.ContentType || 'application/octet-stream',
      );

      res.set('Cross-Origin-Resource-policy', 'Cross-Origin');

      if (download == 'true') {
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${downloadName || Key.split('/').pop()}"`,
        );
      }

      return await writePipeLine(s3Response.Body as NodeJS.ReadableStream, res);
    } catch (error: any) {
      throw new BadRequestException('fail to find the assets');
    }
  };

  getAssetsPreSignedLink = async (
    query: { download?: string; downloadName?: string },
    params: { assets: string[] },
    res: Response,
  ): Promise<string> => {
    const writePipeLine = promisify(pipeline);
    const { download = 'false', downloadName } = query;

    const assetPath = params.assets;

    const Key = assetPath.join('/');
    if (!Key) {
      throw new BadRequestException('missing resource key');
    }
    const URL = await this.s3Service.generatePreSignedGetLink({
      download,
      downloadName: downloadName || (Key.split('/').pop() as string),
      Key,
    });
    return URL;
  };
}

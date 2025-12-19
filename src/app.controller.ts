import { Controller, Get, Param, Query, Res } from '@nestjs/common';
import { AppService } from './app.service';
import type { Response } from 'express';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('/upload/*assets')
  getAssets(
    @Query() query: { download?: string; downloadName?: string },
    @Param() params: { assets: string[] },
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    return this.appService.getAssets(query, params, res);
  }

  @Get('/upload-pre-signed-link/*assets')
  async getAssetsPreSignedLink(
    @Query() query: { download?: string; downloadName?: string },
    @Param() params: { assets: string[] },
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ message: string; URL: string }> {
    const URL = await this.appService.getAssetsPreSignedLink(
      query,
      params,
      res,
    );
    return { message: 'done', URL };
  }
}

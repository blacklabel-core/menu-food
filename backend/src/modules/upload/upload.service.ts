import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class UploadService {
  private uploadPath: string;

  constructor(private configService: ConfigService) {
    this.uploadPath =
      this.configService.get('UPLOAD_DESTINATION') || './uploads';
    this.ensureUploadDir();
  }

  private ensureUploadDir() {
    if (!fs.existsSync(this.uploadPath)) {
      fs.mkdirSync(this.uploadPath, { recursive: true });
    }
  }

  getFilePath(filename: string): string {
    return path.join(this.uploadPath, path.basename(filename));
  }

  getFileUrl(filename: string): string {
    return `/uploads/${path.basename(filename)}`;
  }

  deleteFile(filename: string): void {
    const filePath = this.getFilePath(path.basename(filename));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
}


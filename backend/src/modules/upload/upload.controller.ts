import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { UploadService } from './upload.service';
import {
  UPLOAD_DIR,
  UPLOAD_MAX_SIZE,
  UPLOAD_FILENAME_LENGTH,
  ALLOWED_IMAGE_TYPES,
} from '../../constants';

@Controller('upload')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('image')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: UPLOAD_DIR,
        filename: (req, file, cb) => {
          const randomName = Array(UPLOAD_FILENAME_LENGTH)
            .fill(null)
            .map(() => Math.round(Math.random() * 16).toString(16))
            .join('');
          cb(null, `${randomName}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        const ext = extname(file.originalname).toLowerCase();
        if (!file.mimetype.match(ALLOWED_IMAGE_TYPES) || !['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext)) {
          return cb(
            new BadRequestException('Apenas imagens são permitidas'),
            false,
          );
        }
        cb(null, true);
      },
      limits: {
        fileSize: UPLOAD_MAX_SIZE,
      },
    }),
  )
  uploadImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Nenhum arquivo enviado');
    }

    const fileUrl = this.uploadService.getFileUrl(file.filename);
    return {
      filename: file.filename,
      url: fileUrl,
    };
  }
}


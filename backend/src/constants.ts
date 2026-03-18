export const BCRYPT_SALT_ROUNDS = 10;
export const DEFAULT_PORT = 3001;
export const UPLOAD_DIR = './uploads';
export const UPLOAD_MAX_SIZE = 5 * 1024 * 1024; // 5MB
export const UPLOAD_FILENAME_LENGTH = 32;
export const ALLOWED_IMAGE_TYPES = /\/(jpg|jpeg|png|gif|webp)$/;
export const DEFAULT_CORS_ORIGINS = ['http://localhost:3000', 'http://localhost:3001'];

export const getCorsOrigins = () => {
  const origins = process.env.CORS_ORIGINS;
  if (origins) return origins.split(',');
  return DEFAULT_CORS_ORIGINS;
};

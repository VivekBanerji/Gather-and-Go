import { randomUUID } from 'node:crypto';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { r2 } from '../config/r2.js';

const TYPES = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp',
  'video/mp4': 'mp4', 'video/webm': 'webm',
};
const MB = 1024 * 1024;

export const presign = async (req, res) => {
  const { contentType, size } = req.body ?? {};
  if (!Object.hasOwn(TYPES, contentType))
    return res.status(400).json({ message: 'Use JPG, PNG, WebP, MP4 or WebM' });
  const max = contentType.startsWith('video/') ? 200 * MB : 10 * MB;
  if (!Number.isInteger(size) || size <= 0 || size > max)
    return res.status(400).json({ message: `File must be under ${max / MB} MB` });

  const key = `uploads/${randomUUID()}.${TYPES[contentType]}`;
  const uploadUrl = await getSignedUrl(r2(), new PutObjectCommand({
    Bucket: process.env.R2_BUCKET, Key: key,
    ContentType: contentType, ContentLength: size,
  }), { expiresIn: 600, signableHeaders: new Set(['content-type']) });

  res.json({ uploadUrl, publicUrl: `${process.env.R2_PUBLIC_URL}/${key}` });
};

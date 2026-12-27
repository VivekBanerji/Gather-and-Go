import { randomUUID } from 'node:crypto';
import { GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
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

const ID_PROOF_TYPES = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf',
};

const privateBucket = () => {
  if (!process.env.R2_PRIVATE_BUCKET || process.env.R2_PRIVATE_BUCKET === process.env.R2_BUCKET)
    return null;
  return process.env.R2_PRIVATE_BUCKET;
};

export const presignIdProof = async (req, res) => {
  const bucket = privateBucket();
  if (!bucket)
    return res.status(503).json({ message: 'Configure a separate private R2 bucket for ID proofs' });

  const { contentType, size } = req.body ?? {};
  if (!Object.hasOwn(ID_PROOF_TYPES, contentType))
    return res.status(400).json({ message: 'Use JPG, PNG, WebP or PDF for ID proof' });
  if (!Number.isInteger(size) || size <= 0 || size > 10 * MB)
    return res.status(400).json({ message: 'ID proof must be under 10 MB' });

  const key = `id-proofs_${randomUUID()}.${ID_PROOF_TYPES[contentType]}`;
  const uploadUrl = await getSignedUrl(r2(), new PutObjectCommand({
    Bucket: bucket, Key: key, ContentType: contentType, ContentLength: size,
  }), { expiresIn: 600, signableHeaders: new Set(['content-type']) });

  res.json({ uploadUrl, privateUrl: `/private-files/${key}` });
};

export const viewIdProof = async (req, res) => {
  const bucket = privateBucket();
  const { key } = req.params;
  if (!bucket)
    return res.status(503).json({ message: 'Private ID proof storage is not configured' });
  if (!/^id-proofs_[\da-f-]+\.(jpg|png|webp|pdf)$/i.test(key))
    return res.status(404).json({ message: 'ID proof not found' });

  const url = await getSignedUrl(r2(), new GetObjectCommand({
    Bucket: bucket, Key: key,
  }), { expiresIn: 60 });
  res.redirect(url);
};

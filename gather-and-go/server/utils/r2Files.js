import { DeleteObjectCommand } from '@aws-sdk/client-s3';
import { r2 } from '../config/r2.js';

export const filesOf = (doc) => {
  const base = `${process.env.R2_PUBLIC_URL}/uploads/`;
  return JSON.stringify(doc).split('"').filter((s) => s.startsWith(base));
};

export const deleteFiles = async (urls) => {
  const results = await Promise.allSettled(urls.map((url) =>
    r2().send(new DeleteObjectCommand({
      Bucket: process.env.R2_BUCKET,
      Key: url.slice(process.env.R2_PUBLIC_URL.length + 1),
    }))));
  results.filter((r) => r.status === 'rejected')
    .forEach((r) => console.error('R2 delete failed:', r.reason.message));
};
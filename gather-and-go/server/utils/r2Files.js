import { DeleteObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { r2 } from '../config/r2.js';

const publicRoot = () => {
  const value = process.env.R2_PUBLIC_URL?.replace(/\/+$/, '');
  if (!value) return null;

  try {
    const url = new URL(value);
    return { origin: url.origin, path: url.pathname.replace(/\/{2,}/g, '/').replace(/\/+$/, '') };
  } catch {
    return null;
  }
};

const keyOf = (value, root) => {
  try {
    const url = new URL(value);
    const uploadPath = `${root.path}/uploads/`;
    const pathname = url.pathname.replace(/\/{2,}/g, '/');
    if (url.origin !== root.origin || !pathname.startsWith(uploadPath)) return null;
    const encodedKey = pathname.slice(1);
    try {
      return decodeURIComponent(encodedKey);
    } catch {
      return encodedKey;
    }
  } catch {
    return null;
  }
};

export const filesOf = (doc) => {
  if (!doc) return [];

  const values = [];
  const visit = (value) => {
    if (typeof value === 'string') {
      values.push(value);
      return;
    }
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (value && typeof value === 'object') Object.values(value).forEach(visit);
  };

  visit(typeof doc.toObject === 'function' ? doc.toObject() : doc);
  const root = publicRoot();
  if (!root) {
    const hasUploads = values.some((value) => {
      try { return new URL(value).pathname.includes('/uploads/'); }
      catch { return false; }
    });
    if (hasUploads) throw new Error('R2_PUBLIC_URL is required to delete uploaded media');
    return [];
  }

  return [...new Set(values.filter((value) => keyOf(value, root)))];
};

const isMissing = (error) =>
  error?.$metadata?.httpStatusCode === 404 ||
  ['NoSuchKey', 'NoSuchObject', 'NotFound'].includes(error?.name) ||
  ['NoSuchKey', 'NoSuchObject', 'NotFound'].includes(error?.Code);

const deleteFile = async (url, root) => {
  const key = keyOf(url, root);
  if (!key) return;

  const params = { Bucket: process.env.R2_BUCKET, Key: key };
  try {
    await r2().send(new HeadObjectCommand(params));
  } catch (error) {
    if (isMissing(error)) {
      console.warn(`R2 media file not found; continuing deletion: ${key}`);
      return;
    }
    throw error;
  }

  try {
    await r2().send(new DeleteObjectCommand(params));
  } catch (error) {
    if (isMissing(error)) {
      console.warn(`R2 media file not found; continuing deletion: ${key}`);
      return;
    }
    throw error;
  }
};

export const deleteFiles = async (urls) => {
  if (!urls.length) return;
  const root = publicRoot();
  if (!root) throw new Error('R2_PUBLIC_URL is required to delete uploaded media');

  const results = await Promise.allSettled(urls.map((url) => deleteFile(url, root)));
  const failure = results.find((result) => result.status === 'rejected');
  if (failure) throw failure.reason;
};

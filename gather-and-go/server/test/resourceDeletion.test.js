import assert from 'node:assert/strict';
import { DeleteObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { test } from 'node:test';
import { r2 } from '../config/r2.js';
import { crud } from '../controllers/crud.js';
import { filesOf } from '../utils/r2Files.js';

const publicUrl = 'https://media.example.test';

test('filesOf finds unique R2 images and videos in nested gallery data', () => {
  const previousUrl = process.env.R2_PUBLIC_URL;
  process.env.R2_PUBLIC_URL = publicUrl;
  try {
    const image = `${publicUrl}/uploads/cover.jpg`;
    const video = `${publicUrl}/uploads/trip.mp4`;
    const files = filesOf({
      coverImage: image,
      gallery: [{ url: video, type: 'video' }, { url: image, type: 'image' }],
      journey: [{ media: image }],
      external: 'https://images.example.test/ignore.jpg',
    });

    assert.deepEqual(files, [image, video]);
  } finally {
    if (previousUrl === undefined) delete process.env.R2_PUBLIC_URL;
    else process.env.R2_PUBLIC_URL = previousUrl;
  }
});

test('resource deletion cleans media before MongoDB and continues for missing files', async () => {
  const previousEnv = {
    publicUrl: process.env.R2_PUBLIC_URL,
    bucket: process.env.R2_BUCKET,
  };
  const originalWarn = console.warn;
  process.env.R2_PUBLIC_URL = publicUrl;
  process.env.R2_BUCKET = 'test-bucket';

  const client = r2();
  const originalSend = client.send;
  const events = [];
  const warnings = [];
  client.send = async (command) => {
    const key = command.input.Key;
    if (command instanceof HeadObjectCommand) {
      events.push(`head:${key}`);
      if (key.endsWith('missing.mp4')) {
        const error = new Error('Object not found');
        error.name = 'NotFound';
        error.$metadata = { httpStatusCode: 404 };
        throw error;
      }
      return {};
    }
    assert.ok(command instanceof DeleteObjectCommand);
    events.push(`delete:${key}`);
    return {};
  };
  console.warn = (message) => warnings.push(message);

  try {
    const doc = {
      coverImage: `${publicUrl}/uploads/cover.jpg`,
      gallery: [{ url: `${publicUrl}/uploads/gallery.jpg`, type: 'image' }],
      journey: [{ media: `${publicUrl}/uploads/missing.mp4` }],
      async deleteOne() { events.push('mongo'); },
    };
    const Model = {
      modelName: 'Trip',
      async findById(id) {
        events.push(`find:${id}`);
        return doc;
      },
    };
    const res = {
      statusCode: 200,
      status(code) { this.statusCode = code; return this; },
      json(body) { this.body = body; return this; },
    };

    await crud(Model).remove({ params: { id: 'trip-id' } }, res);

    const mongoIndex = events.indexOf('mongo');
    assert.equal(events[0], 'find:trip-id');
    assert.equal(events.filter((event) => event.startsWith('head:')).length, 3);
    assert.equal(events.filter((event) => event.startsWith('delete:')).length, 2);
    assert.ok(events.slice(0, mongoIndex).every((event) => event !== 'mongo'));
    assert.equal(mongoIndex, events.length - 1);
    assert.equal(warnings.length, 1);
    assert.match(warnings[0], /missing\.mp4/);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { message: 'Trip deleted successfully' });
  } finally {
    client.send = originalSend;
    console.warn = originalWarn;
    if (previousEnv.publicUrl === undefined) delete process.env.R2_PUBLIC_URL;
    else process.env.R2_PUBLIC_URL = previousEnv.publicUrl;
    if (previousEnv.bucket === undefined) delete process.env.R2_BUCKET;
    else process.env.R2_BUCKET = previousEnv.bucket;
  }
});

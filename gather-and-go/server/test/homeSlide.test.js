import assert from 'node:assert/strict';
import { test } from 'node:test';
import HomeSlide from '../models/HomeSlide.js';

const slide = (ctaLink) => new HomeSlide({
  title: 'Munnar',
  subtitle: 'Rolling tea estates and mountain air.',
  ctaText: 'Explore Munnar',
  ctaLink,
  coverImage: 'https://example.com/munnar.jpg',
  isPublished: true,
});

test('accepts a published slide with an internal link', () => {
  assert.equal(slide('/destinations/munnar').validateSync(), undefined);
});

test('rejects external and protocol-relative slide links', () => {
  for (const link of ['https://example.com', '//example.com', 'javascript:alert(1)']) {
    assert.ok(slide(link).validateSync()?.errors.ctaLink);
  }
});

test('requires a linked listing type and id to be provided together', async () => {
  const linkedSlide = slide('/destinations/munnar');
  linkedSlide.sourceType = 'destination';
  const error = await linkedSlide.validate().then(() => null, (validationError) => validationError);
  assert.ok(error.errors.sourceId);
});

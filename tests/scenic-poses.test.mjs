import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { DISCOVER_CATEGORIES, DISCOVER_POSES, EXCLUSIVE_POSE_COLLECTIONS } from '../src/assets/discoverPoses.ts';
import { SCENIC_COLLECTIONS, SCENIC_POSES } from '../src/assets/scenicPoses.ts';
import { getCollectionCopy, getPoseCopy } from '../src/i18n/poseTranslations.ts';

test('30 new editorial assets, six locales and safe camera presets are in the catalog', () => {
  assert.equal(DISCOVER_POSES.length, 74);
  assert.equal(SCENIC_POSES.length, 30);
  const hashes = new Set();
  for (const pose of SCENIC_POSES) {
    assert.ok(DISCOVER_POSES.includes(pose));
    const image = readFileSync(new URL('..' + pose.imageUrl, import.meta.url));
    assert.equal(image.readUInt16BE(0), 0xffd8);
    assert.ok(image.length > 8_000 && image.length < 200_000);
    hashes.add(createHash('sha256').update(image).digest('hex'));
    assert.ok(pose.categories.every((tag) => DISCOVER_CATEGORIES.includes(tag)));
    assert.ok(pose.isPremium);
    assert.equal(pose.preset.aspectRatio, '3:4');
    assert.equal(pose.preset.filterId, pose.recommendedFilter);
    const collection = SCENIC_COLLECTIONS.find(({ slug }) => slug === pose.collectionSlug);
    assert.ok(collection?.poseIds.includes(pose.id));
    assert.ok(EXCLUSIVE_POSE_COLLECTIONS.includes(collection));
    const copies = ['tr','en','de','fr','es','it'].map((lang) => {
      const copy = getPoseCopy(pose, lang);
      const localizedCollection = getCollectionCopy(collection, lang);
      assert.equal(copy.subtitle, localizedCollection.title);
      assert.ok(copy.title.length >= 6 && copy.focalNote.length >= 25);
      return copy.focalNote;
    });
    assert.equal(new Set(copies).size, 6);
  }
  assert.equal(hashes.size, 30);
  assert.ok(SCENIC_COLLECTIONS.every((collection) => collection.poseIds.length === 6));
});

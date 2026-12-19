import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import {
  DISCOVER_CATEGORIES,
  DISCOVER_POSES,
  EXCLUSIVE_POSE_COLLECTIONS,
} from '../src/assets/discoverPoses.ts';
import { getPoseCopy } from '../src/i18n/poseTranslations.ts';
import { NEW_POSE_COPY } from '../src/i18n/newPoseCopy.ts';

const newIds = Object.keys(NEW_POSE_COPY.de);

test('each new pose has its own usable image, guide, category, collection and camera preset', () => {
  assert.equal(newIds.length, 8);
  assert.ok(DISCOVER_POSES.length >= 44);
  assert.equal(new Set(DISCOVER_POSES.map(({ id }) => id)).size, DISCOVER_POSES.length);
  const hashes = new Set();
  for (const id of newIds) {
    const pose = DISCOVER_POSES.find((entry) => entry.id === id);
    assert.ok(pose, id);
    const bytes = readFileSync(new URL(`..${pose.imageUrl}`, import.meta.url));
    assert.equal(bytes.readUInt16BE(0), 0xffd8, pose.imageUrl);
    assert.ok(bytes.length > 100_000 && bytes.length < 400_000, pose.imageUrl);
    hashes.add(createHash('sha256').update(bytes).digest('hex'));
    assert.ok(pose.categories.length >= 4);
    assert.ok(pose.categories.every((category) => DISCOVER_CATEGORIES.includes(category)));
    assert.equal(pose.preset.aspectRatio, '3:4');
    assert.equal(pose.preset.filterId, pose.recommendedFilter);
    assert.ok(EXCLUSIVE_POSE_COLLECTIONS.some((collection) =>
      collection.slug === pose.collectionSlug && collection.poseIds.includes(id)));
    const seenTitles = new Set();
    for (const language of ['tr', 'en', 'de', 'fr', 'es', 'it']) {
      const copy = getPoseCopy(pose, language);
      assert.ok(copy.title.trim().length >= 8);
      assert.ok(copy.subtitle.trim().length >= 10);
      assert.ok(copy.focalNote.trim().length >= 30);
      seenTitles.add(copy.title);
    }
    assert.equal(seenTitles.size, 6, id);
  }
  assert.equal(hashes.size, newIds.length);
});

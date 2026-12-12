import assert from 'node:assert/strict';
import test from 'node:test';

const fakeWindow = new EventTarget();
const fakeDocument = new EventTarget();
fakeDocument.visibilityState = 'visible';
const storage = new Map();
fakeWindow.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => storage.delete(key),
};
const browserRequests = [];
Object.assign(globalThis, { window: fakeWindow, document: fakeDocument });
Object.defineProperty(globalThis, 'navigator', {
  configurable: true,
  value: {
    mediaDevices: {
      getUserMedia(options) {
        return new Promise((resolve, reject) => browserRequests.push({ options, resolve, reject }));
      },
      enumerateDevices: async () => [],
    },
  },
});
const { acquireCameraStream, releaseCameraSession, releaseCameraStream } = await import('../src/camera/cameraSession.ts');
const front = { facingMode: 'user', quality: 'standard' };
const back = { facingMode: 'environment', quality: 'standard' };

function makeStream() {
  const track = new EventTarget();
  track.readyState = 'live';
  track.stopCount = 0;
  track.stop = () => {
    track.readyState = 'ended';
    track.stopCount += 1;
  };
  return { track, getVideoTracks: () => [track], getTracks: () => [track] };
}

function setVisibility(state) {
  fakeDocument.visibilityState = state;
  fakeDocument.dispatchEvent(new Event('visibilitychange'));
}

test.afterEach(() => {
  releaseCameraSession();
  browserRequests.length = 0;
  setVisibility('visible');
  fakeWindow.dispatchEvent(new Event('pageshow'));
  storage.clear();
});

test('duplicate requests reuse the same track while the camera is still active', async () => {
  const first = acquireCameraStream(front);
  const second = acquireCameraStream(front);
  assert.equal(browserRequests.length, 1);
  const camera = makeStream();
  browserRequests[0].resolve(camera);
  assert.equal(await first, camera);
  assert.equal(await second, camera);
  assert.equal(await acquireCameraStream(front), camera);
  assert.equal(browserRequests.length, 1);
});

test('out-of-order lens responses stop the older stream, not the selected one', async () => {
  const first = acquireCameraStream(front);
  const superseded = assert.rejects(first, { name: 'AbortError' });
  const latest = acquireCameraStream(back);
  assert.deepEqual(browserRequests.map(r => r.options.video.facingMode.ideal), ['user', 'environment']);
  const previous = makeStream();
  const next = makeStream();
  browserRequests[1].resolve(next);
  assert.equal(await latest, next);
  browserRequests[0].resolve(previous);
  await superseded;
  assert.equal(previous.track.readyState, 'ended');
  assert.equal(next.track.readyState, 'live');
  releaseCameraSession();
  assert.equal(next.track.readyState, 'ended');
});

test('leaving Camera invalidates a pending permission request and stops its late stream', async () => {
  const request = acquireCameraStream(front);
  const cancelled = assert.rejects(request, { name: 'AbortError' });
  releaseCameraSession();
  const late = makeStream();
  browserRequests[0].resolve(late);
  await cancelled;
  assert.equal(late.track.readyState, 'ended');
});

test('background stops the camera immediately; foreground opens a new stream', async () => {
  const active = acquireCameraStream(front);
  const previous = makeStream();
  browserRequests[0].resolve(previous);
  await active;
  setVisibility('hidden');
  assert.equal(previous.track.readyState, 'ended');
  await assert.rejects(acquireCameraStream(front), { name: 'AbortError' });
  assert.equal(browserRequests.length, 1);
  setVisibility('visible');
  const restart = acquireCameraStream(front);
  const next = makeStream();
  browserRequests[1].resolve(next);
  assert.equal(await restart, next);
});

test('pagehide invalidates pending hardware even without visibilitychange', async () => {
  const request = acquireCameraStream(front);
  const cancelled = assert.rejects(request, { name: 'AbortError' });
  fakeWindow.dispatchEvent(new Event('pagehide'));
  const late = makeStream();
  browserRequests[0].resolve(late);
  await cancelled;
  assert.equal(late.track.readyState, 'ended');
  await assert.rejects(acquireCameraStream(front), { name: 'AbortError' });
});

test('closing Settings while waiting for consent stops the preview when it eventually arrives', async () => {
  const controller = new AbortController();
  const request = acquireCameraStream({ ...back, signal: controller.signal });
  const cancelled = assert.rejects(request, { name: 'AbortError' });
  controller.abort();
  const late = makeStream();
  browserRequests[0].resolve(late);
  await cancelled;
  assert.equal(late.track.readyState, 'ended');
});

test('an older Settings preview cannot stop the regular Camera view', async () => {
  const preview = acquireCameraStream({ ...back, signal: new AbortController().signal });
  const previewStream = makeStream();
  browserRequests[0].resolve(previewStream);
  await preview;
  const camera = acquireCameraStream(front);
  const current = makeStream();
  browserRequests[1].resolve(current);
  await camera;
  releaseCameraStream(previewStream);
  assert.equal(current.track.readyState, 'live');
  assert.equal(await acquireCameraStream(front), current);
  assert.equal(browserRequests.length, 2);
});

test('an operating-system ended event releases the cached camera so it can be reopened', async () => {
  const request = acquireCameraStream(front);
  const old = makeStream();
  browserRequests[0].resolve(old);
  await request;
  old.track.readyState = 'ended';
  old.track.dispatchEvent(new Event('ended'));
  const retry = acquireCameraStream(front);
  const fresh = makeStream();
  browserRequests[1].resolve(fresh);
  assert.equal(await retry, fresh);
});

test('permission denial is not silently retried as a different device', async () => {
  const request = acquireCameraStream(front);
  const rejected = assert.rejects(request, { name: 'NotAllowedError' });
  browserRequests[0].reject(new DOMException('Denied', 'NotAllowedError'));
  await rejected;
  assert.equal(browserRequests.length, 1);
});

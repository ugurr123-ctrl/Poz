import assert from 'node:assert/strict';
import test from 'node:test';

const jpeg = 'data:image/jpeg;base64,AA==';
const name = 'sample.jpg';
const nativeRequests = [];
let nativeResult = {};
let downloads = 0;
const fakeLink = { click() { downloads++; } };
const nav = { canShare: () => false };
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: nav });
globalThis.document = {
  createElement(tag) { assert.equal(tag, 'a'); return fakeLink; },
  body: { appendChild() {}, removeChild() {} },
};
globalThis.window = {
  console,
  Capacitor: {
    PluginHeaders: [{
      name: 'PozPhotoExport',
      methods: [
        { name: 'requestAddPermission', rtype: 'promise' },
        { name: 'save', rtype: 'promise' },
        { name: 'share', rtype: 'promise' },
      ],
    }],
    async nativePromise(plugin, method, payload) {
      nativeRequests.push({ plugin, method, payload });
      if (nativeResult instanceof Error) throw nativeResult;
      return nativeResult;
    },
  },
};
globalThis.Capacitor = window.Capacitor;
const { exportPhoto, autoSaveShotToPhotos, requestDevicePhotoPermission } = await import('../src/services/platformService.ts');

test('browser download sets a filename and initiates exactly one download', async () => {
  assert.equal(await exportPhoto('download', jpeg, name), 'downloaded');
  assert.equal(fakeLink.download, name);
  assert.equal(fakeLink.href, jpeg);
  assert.equal(downloads, 1);
});

test('web share cancellation neither reports success nor downloads', async () => {
  nav.canShare = ({ files }) => files[0].name === name;
  nav.share = async () => { throw new DOMException('Dismissed', 'AbortError'); };
  assert.equal(await exportPhoto('share', jpeg, name), 'cancelled');
  assert.equal(downloads, 1);
});

test('web share unexpected error is not disguised as a download', async () => {
  nav.share = async () => { throw new DOMException('Blocked', 'NotAllowedError'); };
  await assert.rejects(exportPhoto('share', jpeg, name), { name: 'NotAllowedError' });
  assert.equal(downloads, 1);
});

test('web share successfully passes a file, with download only when unsupported', async () => {
  nav.share = async ({ files }) => assert.equal(files[0].type, 'image/jpeg');
  assert.equal(await exportPhoto('share', jpeg, name), 'shared');
  assert.equal(downloads, 1);
  nav.canShare = () => false;
  assert.equal(await exportPhoto('share', jpeg, name), 'downloaded');
  assert.equal(downloads, 2);
});

test('iOS forwards save/share to the native bridge, handles cancellation and preserves permission errors', async () => {
  globalThis.webkit = { messageHandlers: { bridge: {} } };
  assert.equal(await exportPhoto('download', jpeg, name), 'saved');
  assert.deepEqual(nativeRequests[0], { plugin: 'PozPhotoExport', method: 'save', payload: { dataUrl: jpeg } });
  nativeResult = { completed: false };
  assert.equal(await exportPhoto('share', jpeg, name), 'cancelled');
  assert.deepEqual(nativeRequests[1], { plugin: 'PozPhotoExport', method: 'share', payload: { dataUrl: jpeg, filename: name } });
  nativeResult = { completed: true };
  assert.equal(await exportPhoto('share', jpeg, name), 'shared');
  nativeResult = Object.assign(new Error('Denied'), { code: 'PHOTO_PERMISSION' });
  await assert.rejects(exportPhoto('download', jpeg, name), { code: 'PHOTO_PERMISSION' });
  assert.equal(downloads, 2);
});

test('auto-save is opt-in and never opens the OS prompt at shutter time', async () => {
  const before = nativeRequests.length;
  assert.equal(await autoSaveShotToPhotos(false, jpeg), false);
  assert.equal(nativeRequests.length, before);
  nativeResult = { granted: false };
  assert.equal(await requestDevicePhotoPermission(), false);
  assert.equal(nativeRequests.at(-1).method, 'requestAddPermission');
  nativeResult = { granted: true };
  assert.equal(await requestDevicePhotoPermission(), true);
  nativeResult = {};
  assert.equal(await autoSaveShotToPhotos(true, jpeg), true);
  assert.deepEqual(nativeRequests.at(-1), {
    plugin: 'PozPhotoExport', method: 'save', payload: { dataUrl: jpeg, allowPrompt: false },
  });
});

test('automatic gallery write reports a later OS permission revocation without requesting permission again', async () => {
  const before = nativeRequests.length;
  nativeResult = Object.assign(new Error('Denied'), { code: 'PHOTO_PERMISSION' });
  await assert.rejects(autoSaveShotToPhotos(true, jpeg), { code: 'PHOTO_PERMISSION' });
  assert.equal(nativeRequests.length, before + 1);
  assert.equal(nativeRequests.at(-1).payload.allowPrompt, false);
});

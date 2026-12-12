import assert from 'node:assert/strict';
import test from 'node:test';

let pendingTransaction;
let pendingRequest;
const db = {
  transaction() {
    pendingRequest = { result: 'example' };
    pendingTransaction = {
      objectStore: () => ({ put: () => pendingRequest }),
      error: null,
    };
    return pendingTransaction;
  },
};
globalThis.indexedDB = {
  open() {
    const request = { result: db };
    queueMicrotask(() => request.onsuccess());
    return request;
  },
};
const { savePhoto } = await import('../src/storage/db.ts');
const next = () => new Promise(setImmediate);

test('a photo put is not considered saved until the transaction commits', async () => {
  let didResolve = false;
  const saving = savePhoto({ id: 'example' }).then(() => { didResolve = true; });
  await next();
  pendingRequest.onsuccess();
  await next();
  assert.equal(didResolve, false);
  pendingTransaction.oncomplete();
  await saving;
  assert.equal(didResolve, true);
});

test('an abort after a successful request propagates to the UI', async () => {
  const saving = savePhoto({ id: 'example' });
  const rejection = assert.rejects(saving, { name: 'AbortError' });
  await next();
  pendingRequest.onsuccess();
  pendingTransaction.onabort();
  await rejection;
});

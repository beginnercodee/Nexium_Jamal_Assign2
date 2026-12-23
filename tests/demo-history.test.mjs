import test from "node:test";
import assert from "node:assert/strict";
import { DEMO_STORAGE_KEY, DEMO_SAMPLES, isSampleUrl, readHistory, saveSample, deleteSample } from "../src/lib/demo-history.ts";

const [one, two] = Object.keys(DEMO_SAMPLES);
function mockStorage(initial) {
  const map = new Map(initial === undefined ? [] : [[DEMO_STORAGE_KEY, initial]]);
  return { getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) };
}

test("new browser has empty history", () => {
  assert.deepEqual(readHistory(() => mockStorage()), {ok: true, urls: []});
});

test("both samples persist and reload, repeated URLs deduplicate", () => {
  const storage = mockStorage(), get = () => storage;
  assert.deepEqual(saveSample(get, one), {ok: true, urls: [one]});
  assert.deepEqual(saveSample(get, two), {ok: true, urls: [two, one]});
  assert.deepEqual(saveSample(get, one), {ok: true, urls: [one, two]});
  assert.deepEqual(readHistory(get), {ok: true, urls: [one, two]});
  assert.equal(storage.getItem(DEMO_STORAGE_KEY), JSON.stringify([one,two]));
});

test("delete affects only requested sample and persists", () => {
  const storage = mockStorage(JSON.stringify([one,two])), get = () => storage;
  assert.deepEqual(deleteSample(get, one), {ok: true, urls: [two]});
  assert.deepEqual(readHistory(get), {ok: true, urls: [two]});
});

test("separate storage is isolated", () => {
  const first = mockStorage(), second = mockStorage();
  saveSample(() => first, one);
  assert.deepEqual(readHistory(() => second), {ok: true, urls: []});
});

test("unknown URLs and prototype names never qualify or write", () => {
  const storage = mockStorage(), get = () => storage;
  for (const bad of ["https://real.example/blog", "constructor", "__proto__", "", null, 1]) {
    assert.equal(isSampleUrl(bad), false);
    assert.deepEqual(saveSample(get,bad), {ok:false});
  }
  assert.equal(storage.getItem(DEMO_STORAGE_KEY), null);
});

test("malformed and contaminated history is safely handled", () => {
  for (const invalid of ["{","null","{}",JSON.stringify("hello")]) {
    assert.deepEqual(readHistory(() => mockStorage(invalid)), {ok:true,urls:[]});
  }
  assert.deepEqual(readHistory(() => mockStorage(JSON.stringify([one,"x",one,two,null]))), {ok:true,urls:[one,two]});
});

test("storage getter/read failures never throw to the UI", () => {
  const get = () => { throw new Error("blocked"); };
  const readBlocked = () => ({getItem(){throw new Error("blocked");},setItem(){assert.fail("cannot write");}});
  for (const provider of [get,readBlocked]) {
    assert.deepEqual(readHistory(provider), {ok:false});
    assert.deepEqual(saveSample(provider,one), {ok:false});
    assert.deepEqual(deleteSample(provider,one), {ok:false});
  }
});

test("quota/write failure is not reported as saved or deleted", () => {
  const get = () => ({getItem:()=>JSON.stringify([one]),setItem(){throw new Error("quota");}});
  assert.deepEqual(saveSample(get,two), {ok:false});
  assert.deepEqual(deleteSample(get,one), {ok:false});
  assert.deepEqual(readHistory(get), {ok:true,urls:[one]});
});

test("each sample has both English and Urdu text", () => {
  for (const sample of Object.values(DEMO_SAMPLES)) {
    assert.match(sample.summary,/[A-Za-z]/);
    assert.match(sample.urdu,/[\u0600-\u06FF]/);
  }
});

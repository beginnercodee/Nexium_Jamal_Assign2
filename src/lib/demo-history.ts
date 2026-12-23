// The public demo stores only IDs of known fictional samples, never visitor URLs.
export const DEMO_STORAGE_KEY = "nexium-summarizer:sample-history:v1";

export const DEMO_SAMPLES = {
  "https://example.com/blog1": {
    summary: "This blog explores how early rising boosts productivity through structure and focus.",
    urdu: "یہ بلاگ بتاتا ہے کہ جلدی اٹھنا کس طرح نظم و ضبط اور توجہ کے ذریعے پیداواریت کو بڑھاتا ہے۔",
  },
  "https://example.com/blog2": {
    summary: "This blog discusses the impact of digital detox on mental clarity and overall well-being.",
    urdu: "یہ بلاگ ڈیجیٹل ڈیٹاکس کے ذہنی وضاحت اور مجموعی صحت پر اثرات پر روشنی ڈالتا ہے۔",
  },
} as const;

export type SampleUrl = keyof typeof DEMO_SAMPLES;
type StorageProvider = () => Pick<Storage, "getItem" | "setItem">;
type HistoryResult = { ok: true; urls: SampleUrl[] } | { ok: false };

export function isSampleUrl(url: unknown): url is SampleUrl {
  return typeof url === "string" && Object.prototype.hasOwnProperty.call(DEMO_SAMPLES, url);
}

export function readHistory(getStorage: StorageProvider): HistoryResult {
  try {
    const raw = getStorage().getItem(DEMO_STORAGE_KEY);
    if (raw === null) return { ok: true, urls: [] };
    let value: unknown;
    try {
      value = JSON.parse(raw);
    } catch {
      // A corrupt value must not break the demo.
      return { ok: true, urls: [] };
    }
    if (!Array.isArray(value)) return { ok: true, urls: [] };
    return { ok: true, urls: [...new Set(value.filter(isSampleUrl))] };
  } catch {
    return { ok: false };
  }
}

function updateHistory(
  getStorage: StorageProvider,
  transform: (urls: SampleUrl[]) => SampleUrl[],
): HistoryResult {
  const current = readHistory(getStorage);
  if (!current.ok) return current;
  try {
    const urls = transform(current.urls);
    getStorage().setItem(DEMO_STORAGE_KEY, JSON.stringify(urls));
    return { ok: true, urls };
  } catch {
    return { ok: false };
  }
}

export function saveSample(getStorage: StorageProvider, url: SampleUrl): HistoryResult {
  if (!isSampleUrl(url)) return { ok: false };
  return updateHistory(getStorage, (urls) => [url, ...urls.filter((item) => item !== url)]);
}

export function deleteSample(getStorage: StorageProvider, url: SampleUrl): HistoryResult {
  if (!isSampleUrl(url)) return { ok: false };
  return updateHistory(getStorage, (urls) => urls.filter((item) => item !== url));
}

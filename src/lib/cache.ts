import AsyncStorage from '@react-native-async-storage/async-storage';

// Bump when the cached shape changes so old entries are ignored, not misread.
const CACHE_VERSION = 1;
const PREFIX = `campusstore:cache:v${CACHE_VERSION}:`;

export type CacheEntry<T> = {
  data: T;
  savedAt: number;
};

export async function writeCache<T>(key: string, data: T): Promise<void> {
  const entry: CacheEntry<T> = { data, savedAt: Date.now() };
  try {
    await AsyncStorage.setItem(PREFIX + key, JSON.stringify(entry));
  } catch {
    // A failed cache write should never break a successful network load.
  }
}

export async function readCache<T>(key: string): Promise<CacheEntry<T> | null> {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (typeof parsed?.savedAt !== 'number' || !('data' in parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export type Loaded<T> = {
  data: T;
  // true when the network failed and the data came from the device cache
  fromCache: boolean;
  savedAt: number;
};

/**
 * Network first, cache as fallback: on success the result is cached; on
 * failure the last cached copy is returned. Throws only when both fail.
 */
export async function loadWithCache<T>(
  key: string,
  fetcher: () => Promise<T>
): Promise<Loaded<T>> {
  try {
    const data = await fetcher();
    await writeCache(key, data);
    return { data, fromCache: false, savedAt: Date.now() };
  } catch (networkError) {
    const cached = await readCache<T>(key);
    if (cached) {
      return { data: cached.data, fromCache: true, savedAt: cached.savedAt };
    }
    throw networkError;
  }
}

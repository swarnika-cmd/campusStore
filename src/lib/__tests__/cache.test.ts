import AsyncStorage from '@react-native-async-storage/async-storage';

import { loadWithCache, readCache, writeCache } from '../cache';

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('loadWithCache', () => {
  it('returns network data and caches it', async () => {
    const result = await loadWithCache('k', async () => ['a', 'b']);
    expect(result).toMatchObject({ data: ['a', 'b'], fromCache: false });
    expect((await readCache<string[]>('k'))?.data).toEqual(['a', 'b']);
  });

  it('falls back to the cached copy when the network fails', async () => {
    await writeCache('k', ['saved']);
    const result = await loadWithCache('k', async () => {
      throw new Error('offline');
    });
    expect(result).toMatchObject({ data: ['saved'], fromCache: true });
    expect(typeof result.savedAt).toBe('number');
  });

  it('rethrows the network error when nothing is cached', async () => {
    await expect(
      loadWithCache('missing', async () => {
        throw new Error('offline');
      })
    ).rejects.toThrow('offline');
  });

  it('a later successful load replaces the cached copy', async () => {
    await writeCache('k', ['old']);
    await loadWithCache('k', async () => ['new']);
    expect((await readCache<string[]>('k'))?.data).toEqual(['new']);
  });
});

describe('readCache', () => {
  it('ignores corrupt entries', async () => {
    await AsyncStorage.setItem('campusstore:cache:v1:k', '{not json');
    expect(await readCache('k')).toBeNull();
  });

  it('ignores entries without the expected shape', async () => {
    await AsyncStorage.setItem('campusstore:cache:v1:k', JSON.stringify({ hello: 1 }));
    expect(await readCache('k')).toBeNull();
  });
});

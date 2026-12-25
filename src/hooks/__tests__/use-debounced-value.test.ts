import { act, renderHook } from '@testing-library/react-native';

import { useDebouncedValue } from '../use-debounced-value';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it('only emits the value after it stops changing', async () => {
  const { result, rerender } = await renderHook(({ value }: { value: string }) => useDebouncedValue(value, 300), {
    initialProps: { value: 'n' },
  });

  await rerender({ value: 'no' });
  await act(() => jest.advanceTimersByTime(200));
  await rerender({ value: 'not' });
  await act(() => jest.advanceTimersByTime(200));
  // 400 ms since the first change, but only 200 ms since the last one
  expect(result.current).toBe('n');

  await act(() => jest.advanceTimersByTime(100));
  expect(result.current).toBe('not');
});

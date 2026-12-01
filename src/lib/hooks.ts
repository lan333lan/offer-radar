import { useEffect, useState } from "react";

/**
 * 防抖：值在 delay 毫秒内不再变化，才真正更新。
 * 用在搜索框上 —— 你每敲一个字都发一次请求，服务器会被打穿。
 * 250ms 意味着「停手 0.25 秒才搜索」。
 */
export function useDebouncedValue<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

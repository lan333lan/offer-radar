/**
 * 请求层：所有网络请求都从这里出去。
 *
 * 为什么不直接在组件里写 fetch？
 *   - 出错处理要写一遍又一遍
 *   - 状态码判断散落各处
 *   - 以后要加 token、加前缀、换域名，得改几十个文件
 * 把「怎么发请求」和「发什么请求」分开，是前端工程化的第一步。
 */

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const data: unknown = await response.json();
    if (data && typeof data === "object" && "message" in data) {
      const message = (data as { message?: unknown }).message;
      if (typeof message === "string" && message) return message;
    }
  } catch {
    /* 响应不是 JSON，忽略 */
  }
  return `请求失败（HTTP ${response.status}）`;
}

export async function apiGet<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response));
  }
  return (await response.json()) as T;
}

export async function apiPost<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response));
  }
  return (await response.json()) as T;
}

import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-24 text-center">
      <p className="text-4xl font-bold text-zinc-300 dark:text-zinc-700">404</p>
      <p className="text-sm font-medium">这个页面不存在</p>
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        可能是链接过期，或者岗位已经下线。
      </p>
      <Link
        to="/jobs"
        className="mt-3 rounded-md bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
      >
        回到岗位库
      </Link>
    </div>
  );
}

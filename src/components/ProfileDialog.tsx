import { MAJORS } from "@/lib/match";
import { CITY_OPTIONS, useProfileStore } from "@/store/profile";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Select } from "./ui/select";
import { cn } from "@/lib/utils";

/**
 * 「我的画像」弹窗
 * ------------------------------------------------------------------
 * 只问两个问题：
 *   1. 你学什么专业（决定赛道 / 岗位类型匹配）
 *   2. 意向城市（可多选）
 * 全部可以跳过。跳过时岗位列表不显示匹配度，其它功能不受影响。
 */
export function ProfileDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const major = useProfileStore((state) => state.major);
  const cities = useProfileStore((state) => state.cities);
  const setMajor = useProfileStore((state) => state.setMajor);
  const toggleCity = useProfileStore((state) => state.toggleCity);
  const reset = useProfileStore((state) => state.reset);

  if (!open) return null;

  const current = MAJORS.find((item) => item.id === major);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="我的画像"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-zinc-200 bg-white p-5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-base font-semibold">我的画像</h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              两个问题，用来算岗位匹配度。数据只存在你本地浏览器。
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
            aria-label="关闭"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              ① 你的专业
            </label>
            <Select
              value={major}
              onChange={(event) => setMajor(event.target.value as typeof major)}
              className="w-full"
            >
              <option value="">先不填（不显示匹配度）</option>
              {MAJORS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </Select>
            {current ? (
              <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">{current.note}</p>
            ) : null}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              ② 意向城市（可多选，不选则不参与打分）
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CITY_OPTIONS.map((city) => {
                const active = cities.includes(city);
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => toggleCity(city)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-xs transition-colors",
                      active
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                        : "border-zinc-300 text-zinc-600 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-400",
                    )}
                  >
                    {city}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg bg-zinc-50 p-3 text-[11px] leading-relaxed text-zinc-600 dark:bg-zinc-800/60 dark:text-zinc-300">
            <p className="mb-1 font-medium">打分规则（共 100 分）</p>
            <p>赛道对口 40 · 岗位类型对口 25 · 意向城市 20 · 单位成功率 15</p>
            <div className="mt-2 flex flex-wrap gap-1">
              <Badge tone="emerald">≥80 高度匹配</Badge>
              <Badge tone="sky">60–79 较匹配</Badge>
              <Badge tone="amber">40–59 一般</Badge>
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-between">
          <Button variant="ghost" size="sm" onClick={reset}>
            清空
          </Button>
          <Button size="sm" onClick={onClose}>
            就用这个画像
          </Button>
        </div>
      </div>
    </div>
  );
}

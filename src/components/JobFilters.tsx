import { useEffect, useState } from "react";
import type { JobListResult, JobQuery, SortKey } from "@/types/domain";
import { useDebouncedValue } from "@/lib/hooks";
import { Input } from "./ui/input";
import { Select } from "./ui/select";
import { Button } from "./ui/button";

const SORTS: { value: SortKey; label: string }[] = [
  { value: "latest", label: "最新发布" },
  { value: "salary", label: "薪资最高" },
  { value: "rate", label: "成功率最高" },
];

interface JobFiltersProps {
  value: JobQuery;
  facets: JobListResult["facets"] | undefined;
  total: number;
  isFetching: boolean;
  onChange: (patch: Partial<JobQuery>) => void;
  onReset: () => void;
}

export function JobFilters({
  value,
  facets,
  total,
  isFetching,
  onChange,
  onReset,
}: JobFiltersProps) {
  // 输入框用本地 state 保证打字不卡；防抖后再写回 URL
  const [keyword, setKeyword] = useState(value.q);
  const debounced = useDebouncedValue(keyword, 250);

  // URL 被外部改变（比如点了「清空」或浏览器后退）时，同步输入框
  useEffect(() => {
    setKeyword(value.q);
  }, [value.q]);

  useEffect(() => {
    if (debounced !== value.q) onChange({ q: debounced });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const hasFilter = Boolean(
    value.q || value.city || value.track || value.owner || value.rate,
  );

  return (
    <div className="mb-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="搜索岗位、单位、赛道，例如「GIS」「成都」「电科」"
          className="w-full sm:w-80"
          aria-label="搜索岗位"
        />

        <Select
          value={value.city}
          onChange={(event) => onChange({ city: event.target.value })}
          aria-label="城市"
        >
          <option value="">全部城市</option>
          {facets?.cities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </Select>

        <Select
          value={value.track}
          onChange={(event) => onChange({ track: event.target.value })}
          aria-label="赛道"
        >
          <option value="">全部赛道</option>
          {facets?.tracks.map((track) => (
            <option key={track} value={track}>
              {track}
            </option>
          ))}
        </Select>

        <Select
          value={value.owner}
          onChange={(event) => onChange({ owner: event.target.value })}
          aria-label="单位性质"
        >
          <option value="">全部性质</option>
          {facets?.owners.map((owner) => (
            <option key={owner} value={owner}>
              {owner}
            </option>
          ))}
        </Select>

        <Select
          value={value.rate}
          onChange={(event) => onChange({ rate: event.target.value })}
          aria-label="成功率"
        >
          <option value="">全部成功率</option>
          <option value="高">高</option>
          <option value="中高">中高</option>
          <option value="中">中</option>
          <option value="低">低</option>
        </Select>

        <Select
          value={value.sort}
          onChange={(event) => onChange({ sort: event.target.value as SortKey })}
          aria-label="排序"
        >
          {SORTS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </Select>

        {hasFilter ? (
          <Button variant="ghost" size="sm" onClick={onReset}>
            清空筛选
          </Button>
        ) : null}
      </div>

      <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
        <span className="tabular">
          共 <strong className="text-zinc-800 dark:text-zinc-100">{total}</strong> 个岗位
        </span>
        {isFetching ? <span className="animate-pulse text-emerald-600">· 加载中…</span> : null}
      </div>
    </div>
  );
}

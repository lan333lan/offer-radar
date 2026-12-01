import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { applicationKeys, fetchStats } from "@/api/applications";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState } from "@/components/states";
import { Skeleton } from "@/components/ui/skeleton";
import { pct } from "@/lib/utils";

const COLORS = ["#10b981", "#38bdf8", "#a78bfa", "#f59e0b", "#f43f5e", "#22d3ee", "#84cc16", "#e879f9"];

const TOOLTIP_STYLE = {
  backgroundColor: "#18181b",
  border: "1px solid #3f3f46",
  borderRadius: 8,
  fontSize: 12,
  color: "#f4f4f5",
} as const;

function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <Card>
      <CardContent className="py-3">
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{label}</p>
        <p className="tabular mt-1 text-xl font-semibold">{value}</p>
        {hint ? <p className="mt-0.5 text-[10px] text-zinc-400">{hint}</p> : null}
      </CardContent>
    </Card>
  );
}

export function InsightsPage() {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: applicationKeys.stats(),
    queryFn: fetchStats,
  });

  if (isPending) {
    return (
      <div className="grid gap-3 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-20 w-full" />
        ))}
        <Skeleton className="h-64 w-full md:col-span-4" />
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        message={error instanceof Error ? error.message : "未知错误"}
        onRetry={() => void refetch()}
      />
    );
  }

  if (!data) return null;

  const applied = data.funnel.find((item) => item.stage === "已投递")?.count ?? 0;
  const interviewed = data.funnel.find((item) => item.stage === "面试")?.count ?? 0;
  const offers = data.funnel.find((item) => item.stage === "Offer")?.count ?? 0;
  const total = data.funnel.reduce((sum, item) => sum + item.count, 0);

  return (
    <section className="space-y-3">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">数据洞察</h1>
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          统计由「假后端」聚合后返回 —— 图表数据在前端算还是后端算，是个值得聊的设计题。
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="在库岗位" value={data.totalJobs} hint="由 100 家单位展开" />
        <StatCard label="覆盖单位" value={data.totalCompanies} hint="含央企 / 国企 / 上市公司" />
        <StatCard label="我的投递" value={total} hint="含已投递到 Offer" />
        <StatCard
          label="Offer 转化率"
          value={`${pct(offers, total)}%`}
          hint={`面试 ${interviewed} 个 · 已投 ${applied} 个`}
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>岗位发布趋势（按月份）</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.byMonth} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" opacity={0.3} />
                  <XAxis dataKey="month" fontSize={11} stroke="#a1a1aa" />
                  <YAxis fontSize={11} stroke="#a1a1aa" />
                  <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(label) => `${label} 月`} />
                  <Line
                    type="monotone"
                    dataKey="jobs"
                    name="岗位数"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>赛道分布（Top 8）</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.byTrack}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {data.byTrack.map((entry, index) => (
                      <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>投递转化漏斗</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.funnel} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" opacity={0.3} />
                  <XAxis dataKey="stage" fontSize={11} stroke="#a1a1aa" />
                  <YAxis fontSize={11} stroke="#a1a1aa" allowDecimals={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="count" name="数量" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>全库岗位的成功率结构</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.byRate} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" opacity={0.3} />
                  <XAxis dataKey="rate" fontSize={11} stroke="#a1a1aa" />
                  <YAxis fontSize={11} stroke="#a1a1aa" />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="value" name="岗位数" radius={[4, 4, 0, 0]}>
                    {data.byRate.map((entry, index) => (
                      <Cell key={entry.rate} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

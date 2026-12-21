import { useMemo, useState, type ReactNode } from "react";
import {
  Activity,
  Banknote,
  Bot,
  CircleDot,
  Clock,
  FileCheck2,
  Files,
  LogOut,
  PlugZap,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ADMIN_PRODUCTS, AI_TIER } from "@/config/admin";
import { REPORT_PRICE_NIS } from "@/config/app";
import { sampleAdminData, type AdminActivity, type AdminDataSource } from "@/lib/admin-data";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const number = (value: number) => value.toLocaleString("he-IL");
const money = (value: number) => `₪${number(value)}`;
const percent = (value: number) => `${Math.round(value * 100)}%`;

function Panel({
  title,
  icon,
  aside,
  className,
  children,
}: {
  title: string;
  icon?: ReactNode;
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("rounded-2xl border border-border bg-card p-5 shadow-sm", className)}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <h3 className="flex min-w-0 items-center gap-2 font-heading text-lg font-bold text-primary">
          {icon}
          <span className="truncate">{title}</span>
        </h3>
        {aside}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Kpi({
  label,
  value,
  note,
  icon,
}: {
  label: string;
  value: string;
  note: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>{label}</span>
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
          {icon}
        </span>
      </div>
      <p className="mt-3 font-heading text-3xl font-bold text-primary tabular-nums" dir="ltr">
        {value}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{note}</p>
    </div>
  );
}

function Meter({ label, used, limit }: { label: string; used: number; limit: number }) {
  const share = Math.min(1, used / limit);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span>{label}</span>
        <span className="tabular-nums text-muted-foreground" dir="ltr">
          {number(used)} / {number(limit)}
        </span>
      </div>
      <Progress value={share * 100} aria-label={label} className="mt-2" />
    </div>
  );
}

export function AdminDashboard({
  onSignOut,
  source = sampleAdminData,
}: {
  onSignOut: () => void;
  source?: AdminDataSource;
}) {
  const { language, direction } = useI18n();
  const L = (he: string, en: string) => (language === "he" ? he : en);
  const [productId, setProductId] = useState(ADMIN_PRODUCTS[0]?.id ?? "");
  const [now] = useState(() => new Date());
  const data = useMemo(() => source.getSnapshot(productId, now), [source, productId, now]);
  const product = ADMIN_PRODUCTS.find((item) => item.id === productId);

  const monthLabel = (key: string, long = false) => {
    const [year = 0, month = 1] = key.split("-").map(Number);
    return new Intl.DateTimeFormat(language === "he" ? "he-IL" : "en-GB", {
      month: long ? "long" : "short",
      year: long ? "numeric" : "2-digit",
    }).format(new Date(year, month - 1, 1));
  };

  const current = data.months.at(-1);
  const previous = data.months.at(-2);
  const totalRevenue = data.months.reduce((sum, month) => sum + month.revenue, 0);
  const totalCompleted = data.months.reduce((sum, month) => sum + month.completed, 0);
  const change =
    current && previous && previous.revenue > 0
      ? (current.revenue - previous.revenue) / previous.revenue
      : 0;
  const completion = current && current.started > 0 ? current.completed / current.started : 0;

  const revenueConfig: ChartConfig = {
    revenue: { label: L("הכנסות (₪)", "Revenue (₪)"), color: "var(--primary)" },
  };
  const aiConfig: ChartConfig = {
    requests: { label: L("בקשות ליום", "Requests per day"), color: "var(--ring)" },
  };
  const chartMonths = data.months.map((month) => ({ ...month, label: monthLabel(month.month) }));

  const statusLabel: Record<AdminActivity["status"], string> = {
    completed: L("הושלם", "Completed"),
    inProgress: L("בתהליך", "In progress"),
    abandoned: L("ננטש", "Abandoned"),
  };
  const periodLabel: Record<AdminActivity["period"], string> = {
    "2": L("חודשיים", "2 months"),
    "6": L("6 חודשים", "6 months"),
    year: L("שנה מלאה", "Full year"),
  };
  const ago = (minutes: number) =>
    minutes < 60
      ? L(`לפני ${minutes} דק׳`, `${minutes} min ago`)
      : L(`לפני ${Math.round(minutes / 60)} שע׳`, `${Math.round(minutes / 60)} h ago`);

  const funnel = [
    { label: L("התחילו דו״ח", "Started a report"), value: data.funnel.started },
    { label: L("העלו מסמכים", "Uploaded documents"), value: data.funnel.uploaded },
    { label: L("הגיעו לבדיקה", "Reached review"), value: data.funnel.reviewed },
    { label: L("הורידו דו״ח", "Downloaded"), value: data.funnel.downloaded },
  ];
  const split = [
    { label: periodLabel["2"], value: data.periodSplit.two },
    { label: periodLabel["6"], value: data.periodSplit.six },
    { label: periodLabel.year, value: data.periodSplit.year },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      <header className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="min-w-0">
          <h1 className="font-heading text-3xl font-bold text-primary sm:text-4xl">
            {L("לוח ניהול", "Admin dashboard")}
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {L(
              "מדדים מצטברים בלבד. שום פרט מדו״ח או ממסמך של משתמש אינו מוצג או נשמר כאן.",
              "Aggregate figures only. Nothing from a user's report or documents is shown or kept here.",
            )}
          </p>
        </div>
        <Button type="button" variant="outline" onClick={onSignOut} className="w-fit">
          <LogOut className="size-4" aria-hidden="true" />
          {L("יציאה", "Sign out")}
        </Button>
      </header>

      {source.isSample && (
        <p
          role="status"
          className="mt-5 flex items-start gap-2 rounded-xl border border-warning-foreground/25 bg-warning p-3.5 text-sm leading-6 text-warning-foreground"
        >
          <PlugZap className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {L(
            "נתוני דוגמה. המספרים בלוח מומצאים ויוחלפו בנתוני אמת כשה-workflow יחובר וידווח על שימוש.",
            "Sample data. These figures are invented and will be replaced once the workflow is connected and reports usage.",
          )}
        </p>
      )}

      <nav aria-label={L("מוצרים", "Products")} className="mt-6">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ADMIN_PRODUCTS.map((item) => {
            const selected = item.id === productId;
            const active = item.status === "active";
            return (
              <li key={item.id}>
                <button
                  type="button"
                  disabled={!active}
                  aria-pressed={selected}
                  onClick={() => setProductId(item.id)}
                  className={cn(
                    "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border p-4 text-start transition-colors",
                    selected
                      ? "border-primary bg-primary text-primary-foreground shadow-md"
                      : "border-border bg-card",
                    !active && "cursor-not-allowed border-dashed text-muted-foreground",
                  )}
                >
                  <span className="min-w-0 truncate font-semibold">
                    {L(item.nameHe, item.nameEn)}
                  </span>
                  {active ? (
                    <span className="flex shrink-0 items-center gap-1.5 text-xs">
                      <CircleDot className="size-3.5" aria-hidden="true" />
                      {L("פעיל", "Live")}
                    </span>
                  ) : (
                    <Badge variant="outline" className="shrink-0 font-normal text-muted-foreground">
                      {L("בקרוב", "Soon")}
                    </Badge>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <h2 className="mt-8 font-heading text-xl font-bold text-primary">
        {product ? L(product.nameHe, product.nameEn) : ""}
        <span className="ms-2 text-sm font-normal text-muted-foreground">
          {current ? monthLabel(current.month, true) : ""}
        </span>
      </h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          label={L("הכנסות החודש", "Revenue this month")}
          value={money(current?.revenue ?? 0)}
          note={`${change >= 0 ? "+" : ""}${percent(change)} ${L("לעומת החודש הקודם", "vs last month")}`}
          icon={<Banknote className="size-5" aria-hidden="true" />}
        />
        <Kpi
          label={L("דו״חות שהושלמו", "Reports completed")}
          value={number(current?.completed ?? 0)}
          note={`${money(REPORT_PRICE_NIS)} ${L("לדו״ח", "per report")}`}
          icon={<FileCheck2 className="size-5" aria-hidden="true" />}
        />
        <Kpi
          label={L("שיעור השלמה", "Completion rate")}
          value={percent(completion)}
          note={`${number(current?.started ?? 0)} ${L("דו״חות שהתחילו", "reports started")}`}
          icon={<TrendingUp className="size-5" aria-hidden="true" />}
        />
        <Kpi
          label={L("מסמכים שנקראו", "Documents read")}
          value={number(current?.documents ?? 0)}
          note={`${number(current?.failedReads ?? 0)} ${L("קריאות שנכשלו", "failed reads")}`}
          icon={<Files className="size-5" aria-hidden="true" />}
        />
      </div>

      <Tabs defaultValue="live" dir={direction} className="mt-8">
        <TabsList className="h-11 w-full sm:w-auto">
          <TabsTrigger value="live" className="min-h-9 flex-1 px-5 sm:flex-none">
            {L("עכשיו", "Live")}
          </TabsTrigger>
          <TabsTrigger value="history" className="min-h-9 flex-1 px-5 sm:flex-none">
            {L("היסטוריה", "History")}
          </TabsTrigger>
          <TabsTrigger value="analytics" className="min-h-9 flex-1 px-5 sm:flex-none">
            {L("ניתוח", "Analytics")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="live" className="mt-5 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi
              label={L("משתמשים פעילים כעת", "Active right now")}
              value={number(data.live.activeSessions)}
              note={L("דו״חות בתהליך", "reports in progress")}
              icon={<Users className="size-5" aria-hidden="true" />}
            />
            <Kpi
              label={L("דו״חות היום", "Reports today")}
              value={number(data.live.reportsToday)}
              note={`${number(data.live.documentsToday)} ${L("מסמכים", "documents")}`}
              icon={<FileCheck2 className="size-5" aria-hidden="true" />}
            />
            <Kpi
              label={L("הכנסות היום", "Revenue today")}
              value={money(data.live.revenueToday)}
              note={`${money(REPORT_PRICE_NIS)} ${L("לדו״ח", "per report")}`}
              icon={<Banknote className="size-5" aria-hidden="true" />}
            />
            <Kpi
              label={L("זמן קריאה ממוצע", "Average read time")}
              value={`${data.live.averageReadSeconds}s`}
              note={L("למסמך", "per document")}
              icon={<Clock className="size-5" aria-hidden="true" />}
            />
          </div>
          <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
            <Panel
              title={L("פעילות אחרונה", "Recent activity")}
              icon={<Activity className="size-5 shrink-0" aria-hidden="true" />}
            >
              <ul className="divide-y divide-border text-sm">
                {data.activity.map((item) => (
                  <li
                    key={`${item.id}-${item.minutesAgo}`}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">
                        {L("דו״ח", "Report")} <span dir="ltr">#{item.id}</span> ·{" "}
                        {periodLabel[item.period]}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {ago(item.minutesAgo)} · {item.documents} {L("מסמכים", "documents")}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-0.5 text-xs",
                        item.status === "completed"
                          ? "bg-success text-success-foreground"
                          : item.status === "inProgress"
                            ? "bg-info text-info-foreground"
                            : "bg-muted text-muted-foreground",
                      )}
                    >
                      {statusLabel[item.status]}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
            <AiPanel L={L} data={data} live />
          </div>
        </TabsContent>

        <TabsContent value="history" className="mt-5">
          <Panel
            title={L("12 החודשים האחרונים", "Last 12 months")}
            aside={
              <span className="text-sm text-muted-foreground" dir="ltr">
                {money(totalRevenue)} · {number(totalCompleted)}
              </span>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-border text-start text-xs text-muted-foreground">
                    {[
                      L("חודש", "Month"),
                      L("התחילו", "Started"),
                      L("הושלמו", "Completed"),
                      L("הכנסות", "Revenue"),
                      L("מסמכים", "Documents"),
                      L("בקשות AI", "AI requests"),
                      L("קריאות שנכשלו", "Failed reads"),
                    ].map((heading) => (
                      <th key={heading} scope="col" className="px-2 py-2 text-start font-medium">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {[...data.months].reverse().map((month) => (
                    <tr key={month.month} className="border-b border-border last:border-0">
                      <th scope="row" className="px-2 py-2.5 text-start font-medium">
                        {monthLabel(month.month, true)}
                      </th>
                      <td className="px-2 py-2.5">{number(month.started)}</td>
                      <td className="px-2 py-2.5">{number(month.completed)}</td>
                      <td className="px-2 py-2.5 font-semibold text-primary">
                        <span dir="ltr">{money(month.revenue)}</span>
                      </td>
                      <td className="px-2 py-2.5">{number(month.documents)}</td>
                      <td className="px-2 py-2.5">{number(month.aiRequests)}</td>
                      <td className="px-2 py-2.5">{number(month.failedReads)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="analytics" className="mt-5 space-y-5">
          <div className="grid gap-5 lg:grid-cols-2">
            <Panel
              title={L("הכנסות לפי חודש", "Revenue by month")}
              icon={<Banknote className="size-5 shrink-0" aria-hidden="true" />}
            >
              <div dir="ltr">
                <ChartContainer config={revenueConfig} className="aspect-auto h-64 w-full">
                  <BarChart data={chartMonths} margin={{ left: 0, right: 8, top: 8 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} interval={1} />
                    <YAxis tickLine={false} axisLine={false} width={44} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar
                      isAnimationActive={false}
                      dataKey="revenue"
                      fill="var(--color-revenue)"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ChartContainer>
              </div>
            </Panel>
            <Panel
              title={L("בקשות AI ליום", "AI requests per day")}
              icon={<Bot className="size-5 shrink-0" aria-hidden="true" />}
              aside={
                <span className="text-xs text-muted-foreground">
                  {L("מגבלה יומית", "Daily limit")}:{" "}
                  <span dir="ltr">{number(AI_TIER.requestsPerDay)}</span>
                </span>
              }
            >
              <div dir="ltr">
                <ChartContainer config={aiConfig} className="aspect-auto h-64 w-full">
                  <AreaChart data={data.aiDaily} margin={{ left: 0, right: 8, top: 8 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="day" tickLine={false} axisLine={false} interval={1} />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      width={44}
                      domain={[0, AI_TIER.requestsPerDay]}
                    />
                    <ReferenceLine
                      y={AI_TIER.requestsPerDay}
                      stroke="var(--destructive)"
                      strokeDasharray="4 4"
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area
                      isAnimationActive={false}
                      dataKey="requests"
                      type="monotone"
                      stroke="var(--color-requests)"
                      fill="var(--color-requests)"
                      fillOpacity={0.18}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ChartContainer>
              </div>
            </Panel>
          </div>
          <div className="grid gap-5 lg:grid-cols-3">
            <Panel title={L("משפך המרה, החודש", "Conversion funnel, this month")}>
              <ul className="space-y-3 text-sm">
                {funnel.map((step) => (
                  <li key={step.label}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span>{step.label}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {number(step.value)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-muted">
                      <div
                        className="h-2 rounded-full bg-primary"
                        style={{
                          width: `${data.funnel.started ? (step.value / data.funnel.started) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel title={L("סוגי דו״חות", "Report lengths")}>
              <ul className="space-y-3 text-sm">
                {split.map((item) => (
                  <li key={item.label}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span>{item.label}</span>
                      <span className="tabular-nums text-muted-foreground">{item.value}%</span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-muted">
                      <div
                        className="h-2 rounded-full bg-ring"
                        style={{ width: `${item.value}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
            <AiPanel L={L} data={data} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AiPanel({
  L,
  data,
  live = false,
}: {
  L: (he: string, en: string) => string;
  data: ReturnType<AdminDataSource["getSnapshot"]>;
  live?: boolean;
}) {
  return (
    <Panel
      title={L("שימוש במודל AI", "AI model usage")}
      icon={<Bot className="size-5 shrink-0" aria-hidden="true" />}
      aside={
        <Badge variant="outline" className="shrink-0 font-normal">
          {AI_TIER.provider} · {L(AI_TIER.tierHe, AI_TIER.tierEn)}
        </Badge>
      }
    >
      <div className="space-y-4">
        {live && (
          <Meter
            label={L("בקשות בדקה האחרונה", "Requests in the last minute")}
            used={data.live.requestsLastMinute}
            limit={AI_TIER.requestsPerMinute}
          />
        )}
        <Meter
          label={L("בקשות היום", "Requests today")}
          used={data.live.requestsToday}
          limit={AI_TIER.requestsPerDay}
        />
        <dl className="grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm">
          {[
            [L("בקשות לדו״ח", "Requests per report"), String(data.ai.requestsPerReport)],
            [L("ניסיונות חוזרים", "Retries"), percent(data.ai.retryRate)],
            [L("טוקנים נכנסים, החודש", "Input tokens, this month"), number(data.ai.inputTokens)],
            [L("טוקנים יוצאים, החודש", "Output tokens, this month"), number(data.ai.outputTokens)],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 font-semibold tabular-nums" dir="ltr">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
          <PlugZap className="size-4 shrink-0" aria-hidden="true" />
          {L(
            "דיווח שימוש מה-workflow: ממתין לחיבור",
            "Workflow usage feed: waiting for connection",
          )}
        </p>
      </div>
    </Panel>
  );
}

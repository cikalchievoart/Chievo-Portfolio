'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { RefreshIcon } from '@/components/ui/icons';

interface ChartPoint {
  date: string;
  label: string;
  views: number;
  visitors: number;
}

interface AnalyticsStats {
  totalViews: number;
  uniqueVisitors: number;
  todayViews: number;
  todayUniques: number;
  chartSeries: ChartPoint[];
  deviceBreakdown: { name: string; count: number; percentage: number }[];
  topReferrers: { source: string; count: number }[];
  topCountries: { country: string; count: number }[];
}

export default function AnalyticsChart() {
  const [stats, setStats] = useState<AnalyticsStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [metric, setMetric] = useState<'views' | 'visitors'>('views');

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/analytics/stats', { cache: 'no-store' });
      const data = await res.json();
      if (data.success && data.stats) {
        setStats(data.stats);
      }
    } catch (e) {
      console.error('Failed to load analytics:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  if (loading && !stats) {
    return (
      <div className="rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-6 h-80 flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-6 h-6 border-2 border-[#B83B14] dark:border-[#E85D2F] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
            Loading visitor analytics...
          </p>
        </div>
      </div>
    );
  }

  const series = stats?.chartSeries || [];
  const maxVal = Math.max(...series.map((d) => (metric === 'views' ? d.views : d.visitors)), 10);

  const width = 800;
  const height = 200;
  const paddingX = 36;
  const paddingY = 20;
  const chartW = width - paddingX * 2;
  const chartH = height - paddingY * 2;

  const getCoord = (val: number, idx: number, total: number) => {
    const x = paddingX + (idx / Math.max(total - 1, 1)) * chartW;
    const y = paddingY + chartH - (val / maxVal) * chartH;
    return { x, y };
  };

  const points = series.map((d, i) =>
    getCoord(metric === 'views' ? d.views : d.visitors, i, series.length)
  );
  const pathData =
    points.length > 0
      ? points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
      : '';
  const areaData =
    points.length > 0
      ? `${pathData} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${
          height - paddingY
        } Z`
      : '';

  const chartAccentClass =
    metric === 'views'
      ? 'text-[#B83B14] dark:text-[#E85D2F]'
      : 'text-[#373D45] dark:text-[#C7CCD1]';

  return (
    <div className="space-y-6">
      <section className="rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#141619]/12 dark:border-[#F3F2EE]/12">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#525A65] dark:text-[#9AA2AC]">
              7-Day Traffic
            </p>
            <h2 className="text-lg font-bold tracking-tight text-[#141619] dark:text-[#F3F2EE]">
              Daily page views and unique visitors
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Chart metric"
              className="inline-flex items-center p-1 rounded-md bg-[#ECE8DF] dark:bg-[#20242A] border border-[#141619]/12 dark:border-[#F3F2EE]/12"
            >
              <button
                type="button"
                onClick={() => setMetric('views')}
                aria-pressed={metric === 'views'}
                className={`min-h-[44px] px-3.5 rounded text-xs font-semibold transition-colors ${
                  metric === 'views'
                    ? 'bg-[#FFFFFF] dark:bg-[#181B1F] text-[#A3320F] dark:text-[#F4784E] border border-[#141619]/15 dark:border-[#F3F2EE]/15'
                    : 'text-[#373D45] dark:text-[#C7CCD1] hover:text-[#141619] dark:hover:text-[#F3F2EE]'
                }`}
              >
                Views
              </button>
              <button
                type="button"
                onClick={() => setMetric('visitors')}
                aria-pressed={metric === 'visitors'}
                className={`min-h-[44px] px-3.5 rounded text-xs font-semibold transition-colors ${
                  metric === 'visitors'
                    ? 'bg-[#FFFFFF] dark:bg-[#181B1F] text-[#141619] dark:text-[#F3F2EE] border border-[#141619]/15 dark:border-[#F3F2EE]/15'
                    : 'text-[#373D45] dark:text-[#C7CCD1] hover:text-[#141619] dark:hover:text-[#F3F2EE]'
                }`}
              >
                Visitors
              </button>
            </div>

            <button
              type="button"
              onClick={fetchStats}
              aria-label="Refresh analytics"
              title="Refresh analytics"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md bg-[#F6F4EF] dark:bg-[#20242A] border border-[#141619]/15 dark:border-[#F3F2EE]/15 text-[#373D45] dark:text-[#C7CCD1] hover:text-[#141619] dark:hover:text-[#F3F2EE] hover:bg-[#ECE8DF] transition-colors"
            >
              <RefreshIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-5">
          <div className="p-3.5 rounded-md bg-[#F6F4EF] dark:bg-[#20242A] border border-[#141619]/10 dark:border-[#F3F2EE]/10">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#525A65] dark:text-[#9AA2AC]">
              30d Page Views
            </p>
            <p className="text-2xl font-bold tabular-nums text-[#141619] dark:text-[#F3F2EE] mt-1">
              {stats?.totalViews ?? 0}
            </p>
          </div>
          <div className="p-3.5 rounded-md bg-[#F6F4EF] dark:bg-[#20242A] border border-[#141619]/10 dark:border-[#F3F2EE]/10">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#525A65] dark:text-[#9AA2AC]">
              Unique Visitors
            </p>
            <p className="text-2xl font-bold tabular-nums text-[#141619] dark:text-[#F3F2EE] mt-1">
              {stats?.uniqueVisitors ?? 0}
            </p>
          </div>
          <div className="p-3.5 rounded-md bg-[#F6F4EF] dark:bg-[#20242A] border border-[#141619]/10 dark:border-[#F3F2EE]/10">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#525A65] dark:text-[#9AA2AC]">
              Views Today
            </p>
            <p className="text-2xl font-bold tabular-nums text-[#A3320F] dark:text-[#F4784E] mt-1">
              {stats?.todayViews ?? 0}
            </p>
          </div>
          <div className="p-3.5 rounded-md bg-[#F6F4EF] dark:bg-[#20242A] border border-[#141619]/10 dark:border-[#F3F2EE]/10">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#525A65] dark:text-[#9AA2AC]">
              Visitors Today
            </p>
            <p className="text-2xl font-bold tabular-nums text-[#0F6E47] dark:text-[#34D399] mt-1">
              {stats?.todayUniques ?? 0}
            </p>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height + 28}`}
            className={`w-full h-56 overflow-visible ${chartAccentClass}`}
            role="img"
            aria-label={`Line chart of daily ${metric} over the last 7 days`}
          >
            <defs>
              <linearGradient id="analyticsAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.18" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
              const y = paddingY + t * chartH;
              const val = Math.round(maxVal * (1 - t));
              return (
                <g key={i}>
                  <line
                    x1={paddingX}
                    y1={y}
                    x2={width - paddingX}
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity="0.12"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={paddingX - 10}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-[#525A65] dark:fill-[#9AA2AC] text-[10px] font-mono"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {areaData && <path d={areaData} fill="url(#analyticsAreaFill)" />}

            {pathData && (
              <path
                d={pathData}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {points.map((p, i) => {
              const val = metric === 'views' ? series[i]?.views : series[i]?.visitors;
              const label = series[i]?.label || '';
              return (
                <g key={i} className="group">
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="4"
                    fill="currentColor"
                    className="transition-all"
                  />
                  <text
                    x={p.x}
                    y={p.y - 10}
                    textAnchor="middle"
                    className="fill-[#141619] dark:fill-[#F3F2EE] text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    {val}
                  </text>
                  <text
                    x={p.x}
                    y={height + 10}
                    textAnchor="middle"
                    className="fill-[#525A65] dark:fill-[#9AA2AC] text-[10px] font-mono"
                  >
                    {label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-5">
          <h3 className="text-xs font-mono uppercase tracking-wider text-[#525A65] dark:text-[#9AA2AC] mb-4">
            Devices
          </h3>
          {stats?.deviceBreakdown?.length ? (
            <div className="space-y-3">
              {stats.deviceBreakdown.map((d) => (
                <div key={d.name} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-[#141619] dark:text-[#F3F2EE]">{d.name}</span>
                    <span className="font-mono text-[#525A65] dark:text-[#9AA2AC] tabular-nums">
                      {d.count} ({d.percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-[#ECE8DF] dark:bg-[#20242A] h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-[#B83B14] dark:bg-[#E85D2F] h-full rounded-full"
                      style={{ width: `${d.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#525A65] dark:text-[#9AA2AC]">No device data yet.</p>
          )}
        </div>

        <div className="rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-5">
          <h3 className="text-xs font-mono uppercase tracking-wider text-[#525A65] dark:text-[#9AA2AC] mb-4">
            Top Referrers
          </h3>
          {stats?.topReferrers?.length ? (
            <ul className="space-y-2.5">
              {stats.topReferrers.map((r) => (
                <li
                  key={r.source}
                  className="flex items-center justify-between text-xs py-1.5 border-b border-[#141619]/10 dark:border-[#F3F2EE]/10 last:border-0 gap-2"
                >
                  <span className="text-[#373D45] dark:text-[#C7CCD1] truncate">{r.source}</span>
                  <span className="font-mono font-semibold text-[#141619] dark:text-[#F3F2EE] tabular-nums shrink-0">
                    {r.count}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#525A65] dark:text-[#9AA2AC]">No referrer data yet.</p>
          )}
        </div>

        <div className="rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-5">
          <h3 className="text-xs font-mono uppercase tracking-wider text-[#525A65] dark:text-[#9AA2AC] mb-4">
            Countries
          </h3>
          {stats?.topCountries?.length ? (
            <ul className="space-y-2.5">
              {stats.topCountries.map((c) => (
                <li
                  key={c.country}
                  className="flex items-center justify-between text-xs py-1.5 border-b border-[#141619]/10 dark:border-[#F3F2EE]/10 last:border-0 gap-2"
                >
                  <span className="text-[#373D45] dark:text-[#C7CCD1]">{c.country}</span>
                  <span className="font-mono font-semibold text-[#0F6E47] dark:text-[#34D399] tabular-nums shrink-0">
                    {c.count}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#525A65] dark:text-[#9AA2AC]">No location data yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

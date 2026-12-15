'use client';

import React, { useState, useEffect, useCallback } from 'react';
import type { AnalyticsSummary } from '@domain/entities/AnalyticsSummary';
import { PulseIcon, RefreshIcon } from '@presentation/shared/ui/AppIcons';

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  if (Number.isNaN(diffMs) || diffMs < 60_000) return 'Just now';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function AdminAnalyticsChart() {
  const [stats, setStats] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [metric, setMetric] = useState<'views' | 'visitors'>('views');

  const fetchStats = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await fetch('/api/analytics/stats', { cache: 'no-store' });
      const data = await res.json();
      if (data.success && data.stats) {
        setStats(data.stats);
        setLastUpdated(
          new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })
        );
      }
    } catch (e) {
      console.error('Failed to load analytics:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(() => fetchStats(false), 10_000);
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

  const recentEvents = stats?.recentEvents || [];

  return (
    <div className="space-y-6">
      <section className="rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#141619]/12 dark:border-[#F3F2EE]/12">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#525A65] dark:text-[#9AA2AC]">
                7-Day Traffic &amp; Live Activity
              </p>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#D1FAE5] dark:bg-[#064E3B]/50 text-[#065F46] dark:text-[#6EE7B7] text-[10px] font-mono font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                LIVE · 10s
              </span>
              {lastUpdated && (
                <span className="text-[11px] font-mono text-[#525A65] dark:text-[#9AA2AC] tabular-nums">
                  Updated {lastUpdated}
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold tracking-tight text-[#141619] dark:text-[#F3F2EE] mt-1">
              Daily page views, active visitors, and live telemetry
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
              onClick={() => fetchStats(true)}
              aria-label="Refresh analytics"
              title="Refresh analytics"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md bg-[#F6F4EF] dark:bg-[#20242A] border border-[#141619]/15 dark:border-[#F3F2EE]/15 text-[#373D45] dark:text-[#C7CCD1] hover:text-[#141619] dark:hover:text-[#F3F2EE] hover:bg-[#ECE8DF] transition-colors"
            >
              <RefreshIcon className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 my-5">
          <div className="p-3.5 rounded-md bg-[#F6F4EF] dark:bg-[#20242A] border border-[#141619]/10 dark:border-[#F3F2EE]/10">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#525A65] dark:text-[#9AA2AC]">
              Live Now (5m)
            </p>
            <p className="text-2xl font-bold tabular-nums text-[#0F6E47] dark:text-[#34D399] mt-1 flex items-center gap-2">
              <span>{stats?.activeVisitorsLast5Min ?? 0}</span>
              <PulseIcon className="w-4 h-4" />
            </p>
          </div>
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
          <div className="col-span-2 sm:col-span-1 p-3.5 rounded-md bg-[#F6F4EF] dark:bg-[#20242A] border border-[#141619]/10 dark:border-[#F3F2EE]/10">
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
                  <circle cx={p.x} cy={p.y} r="4" fill="currentColor" className="transition-all" />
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

      <section className="rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#525A65] dark:text-[#9AA2AC]">
              Live Activity Stream
            </h3>
            <p className="text-sm font-semibold text-[#141619] dark:text-[#F3F2EE] mt-0.5">
              Latest visitor page views recorded in Cloudflare D1
            </p>
          </div>
          <span className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC] tabular-nums">
            {recentEvents.length} recent
          </span>
        </div>

        {recentEvents.length > 0 ? (
          <div className="divide-y divide-[#141619]/10 dark:divide-[#F3F2EE]/10">
            {recentEvents.map((event) => (
              <div
                key={event.id}
                className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-[#B83B14] dark:bg-[#E85D2F] shrink-0" />
                  <span className="font-mono font-semibold text-[#141619] dark:text-[#F3F2EE] truncate">
                    {event.path}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#ECE8DF] dark:bg-[#20242A] text-[#373D45] dark:text-[#C7CCD1] font-mono text-[11px] shrink-0">
                    {event.device} · {event.browser}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[#525A65] dark:text-[#9AA2AC] font-mono shrink-0 pl-4 sm:pl-0">
                  <span>
                    {event.city && event.city !== 'Unknown'
                      ? `${event.city}, ${event.country}`
                      : event.country}
                  </span>
                  <span className="hidden md:inline truncate max-w-[140px]">
                    via {event.referrer}
                  </span>
                  <span className="tabular-nums text-[#0F6E47] dark:text-[#34D399]">
                    {formatRelativeTime(event.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#525A65] dark:text-[#9AA2AC] py-4">
            No live visitor events yet. Open the public portfolio page to trigger your first D1 telemetry log.
          </p>
        )}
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

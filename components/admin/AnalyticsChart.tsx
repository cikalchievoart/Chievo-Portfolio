'use client';

import React, { useState, useEffect } from 'react';
import { RefreshIcon } from '@/components/ui/icons';

interface DataPoint {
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
  chartSeries: DataPoint[];
  deviceBreakdown: { name: string; percentage: number; count?: number }[];
  topReferrers: { source: string; count: number }[];
  topCountries: { country: string; count: number }[];
}

export default function AnalyticsChart() {
  const [stats, setStats] = useState<AnalyticsStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [activeMetric, setActiveMetric] = useState<'views' | 'visitors'>('views');

  const fetchRealStats = () => {
    setLoading(true);
    fetch('/api/analytics/stats')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.stats) {
          setStats(data.stats);
        }
      })
      .catch((err) => console.error('Failed to fetch real analytics:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRealStats();
    // Auto-refresh every 30 seconds for live monitoring
    const interval = setInterval(fetchRealStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const series = stats?.chartSeries || [];

  // SVG dimensions
  const width = 800;
  const height = 240;
  const paddingX = 40;
  const paddingY = 30;

  const maxVal = Math.max(...series.map((d) => Math.max(d.views, d.visitors)), 5) * 1.2;
  const stepX = series.length > 1 ? (width - paddingX * 2) / (series.length - 1) : width - paddingX * 2;

  // Compute coordinates for SVG paths
  const getCoordinates = (metric: 'views' | 'visitors') =>
    series.map((d, i) => {
      const val = d[metric];
      const x = paddingX + i * stepX;
      const y = height - paddingY - (val / maxVal) * (height - paddingY * 2);
      return { x, y, val, label: d.label };
    });

  const viewsCoords = getCoordinates('views');
  const visitorsCoords = getCoordinates('visitors');

  const createSmoothPath = (points: { x: number; y: number }[]) => {
    if (points.length === 0) return '';
    if (points.length === 1) return `M ${points[0].x},${points[0].y}`;
    let d = `M ${points[0].x},${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const curr = points[i];
      const next = points[i + 1];
      const midX = (curr.x + next.x) / 2;
      d += ` C ${midX},${curr.y} ${midX},${next.y} ${next.x},${next.y}`;
    }
    return d;
  };

  const viewsLine = createSmoothPath(viewsCoords);
  const viewsArea =
    viewsCoords.length > 0
      ? `${viewsLine} L ${viewsCoords[viewsCoords.length - 1].x},${height - paddingY} L ${viewsCoords[0].x},${height - paddingY} Z`
      : '';

  const visitorsLine = createSmoothPath(visitorsCoords);
  const visitorsArea =
    visitorsCoords.length > 0
      ? `${visitorsLine} L ${visitorsCoords[visitorsCoords.length - 1].x},${height - paddingY} L ${visitorsCoords[0].x},${height - paddingY} Z`
      : '';

  const hoveredPoint = hoverIndex !== null && series[hoverIndex] ? series[hoverIndex] : null;

  return (
    <div className="space-y-6">
      {/* Top Graphic Card Header */}
      <div className="p-1 rounded-2xl bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-[inset_0_1px_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)] transition-colors">
        <div className="bg-white dark:bg-[#0c1017] rounded-xl p-5 sm:p-6 space-y-6 border border-slate-200/60 dark:border-transparent">
          {/* Header Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/[0.06] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                  Real-time Visitor Traffic & Analytics
                </h2>
              </div>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                Auto-refreshing every 30s
              </p>
            </div>

            {/* Metric Switcher Tabs & Refresh Button */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchRealStats}
                className="p-2 rounded-lg bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 border border-slate-200 dark:border-white/[0.06] transition-all flex items-center justify-center"
                title="Refresh real data"
              >
                <RefreshIcon className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-500' : ''}`} />
              </button>

              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setActiveMetric('views')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${activeMetric === 'views'
                    ? 'bg-white dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 font-bold shadow-xs border border-slate-200 dark:border-cyan-500/40'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                >
                  Page Views
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMetric('visitors')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${activeMetric === 'visitors'
                    ? 'bg-white dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-bold shadow-xs border border-slate-200 dark:border-indigo-500/40'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                >
                  Unique Visitors
                </button>
              </div>
            </div>
          </div>

          {/* Key Metric Highlights Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/[0.06] space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Views (Real)
              </span>
              <p className="text-xl sm:text-2xl font-extrabold font-mono text-cyan-600 dark:text-cyan-400">
                {stats?.totalViews ?? 0}
              </p>
              <span className="text-[10px] font-mono text-slate-500">
                Recorded in SQLite
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/[0.06] space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Unique Visitors (Real)
              </span>
              <p className="text-xl sm:text-2xl font-extrabold font-mono text-indigo-600 dark:text-indigo-400">
                {stats?.uniqueVisitors ?? 0}
              </p>
              <span className="text-[10px] font-mono text-slate-500">
                Distinct IP/Agent hash
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/[0.06] space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Today's Views
              </span>
              <p className="text-xl sm:text-2xl font-extrabold font-mono text-slate-900 dark:text-white">
                {stats?.todayViews ?? 0}
              </p>
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                ● Live 24h Window
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/[0.06] space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Today's Uniques
              </span>
              <p className="text-xl sm:text-2xl font-extrabold font-mono text-slate-900 dark:text-white">
                {stats?.todayUniques ?? 0}
              </p>
              <span className="text-[10px] font-mono text-slate-500">
                Unique humans today
              </span>
            </div>
          </div>

          {/* Interactive SVG Smooth Area Chart */}
          <div className="relative pt-2">
            {hoveredPoint && (
              <div className="absolute top-0 right-4 px-3 py-1.5 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-mono shadow-lg border border-slate-700 dark:border-slate-200 animate-fadeIn flex items-center gap-3 z-20">
                <span className="font-bold">{hoveredPoint.label}</span>
                <span className="text-cyan-400 dark:text-cyan-600 font-semibold">{hoveredPoint.views} Views</span>
                <span className="text-indigo-400 dark:text-indigo-600">{hoveredPoint.visitors} Uniques</span>
              </div>
            )}

            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${width} ${height}`}
                className="w-full h-56 select-none"
                onMouseLeave={() => setHoverIndex(null)}
              >
                <defs>
                  <linearGradient id="realViewsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#00f0ff" stopOpacity="0.0" />
                  </linearGradient>

                  <linearGradient id="realVisitorsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                  const y = paddingY + ratio * (height - paddingY * 2);
                  return (
                    <line
                      key={idx}
                      x1={paddingX}
                      y1={y}
                      x2={width - paddingX}
                      y2={y}
                      stroke="currentColor"
                      className="text-slate-200 dark:text-white/[0.05]"
                      strokeDasharray="4 4"
                    />
                  );
                })}

                {/* Area Fills */}
                {viewsArea && <path d={viewsArea} fill="url(#realViewsGrad)" opacity={activeMetric === 'views' ? 1 : 0.2} />}
                {visitorsArea && <path d={visitorsArea} fill="url(#realVisitorsGrad)" opacity={activeMetric === 'visitors' ? 1 : 0.2} />}

                {/* Spline Stroke Lines */}
                {viewsLine && (
                  <path
                    d={viewsLine}
                    fill="none"
                    stroke="#00f0ff"
                    strokeWidth={activeMetric === 'views' ? '3' : '1.5'}
                    className="transition-all duration-300"
                  />
                )}
                {visitorsLine && (
                  <path
                    d={visitorsLine}
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth={activeMetric === 'visitors' ? '3' : '1.5'}
                    strokeDasharray={activeMetric === 'views' ? '4 3' : 'none'}
                    className="transition-all duration-300"
                  />
                )}

                {/* Interactive Points on Hover */}
                {(activeMetric === 'views' ? viewsCoords : visitorsCoords).map((pt, idx) => {
                  const isHovered = hoverIndex === idx;
                  return (
                    <g key={idx} className="cursor-pointer">
                      <rect
                        x={pt.x - stepX / 2}
                        y={0}
                        width={stepX}
                        height={height}
                        fill="transparent"
                        onMouseEnter={() => setHoverIndex(idx)}
                      />

                      {isHovered && (
                        <line
                          x1={pt.x}
                          y1={paddingY}
                          x2={pt.x}
                          y2={height - paddingY}
                          stroke="#00f0ff"
                          strokeWidth="1.5"
                          strokeDasharray="3 3"
                        />
                      )}

                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isHovered ? 6 : 4}
                        className={`transition-all duration-200 ${activeMetric === 'views'
                          ? 'fill-cyan-400 stroke-white dark:stroke-[#0c1017]'
                          : 'fill-indigo-400 stroke-white dark:stroke-[#0c1017]'
                          }`}
                        strokeWidth="2"
                      />

                      <text
                        x={pt.x}
                        y={height - 8}
                        textAnchor="middle"
                        className="text-[10px] font-mono fill-slate-400 dark:fill-slate-500"
                      >
                        {series[idx]?.label?.split(',')[0] || ''}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Breakdown Metrics: Device Categories, Referrers, and Geo-Locations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Device Distribution */}
        <div className="p-1 rounded-2xl bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-[inset_0_1px_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
          <div className="bg-white dark:bg-[#0c1017] rounded-xl p-5 space-y-4 h-full border border-slate-200/60 dark:border-transparent">
            <h3 className="text-xs font-mono uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-white/[0.06] pb-2.5">
              Devices Breakdown (Real)
            </h3>
            <div className="space-y-3">
              {(stats?.deviceBreakdown?.length ? stats.deviceBreakdown : [{ name: 'No Visits Yet', percentage: 0 }]).map((dev, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{dev.name}</span>
                    <span className="text-cyan-600 dark:text-cyan-400 font-bold">{dev.percentage}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500"
                      style={{ width: `${dev.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Traffic Referrers */}
        <div className="p-1 rounded-2xl bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-[inset_0_1px_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
          <div className="bg-white dark:bg-[#0c1017] rounded-xl p-5 space-y-4 h-full border border-slate-200/60 dark:border-transparent">
            <h3 className="text-xs font-mono uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-white/[0.06] pb-2.5">
              Top Traffic Sources (Real)
            </h3>
            <div className="space-y-2">
              {stats?.topReferrers?.length ? (
                stats.topReferrers.map((ref, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-black/30 border border-slate-200/60 dark:border-white/[0.04] text-xs font-mono"
                  >
                    <span className="text-slate-700 dark:text-slate-300 truncate max-w-[140px]">
                      {ref.source}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 font-semibold border border-cyan-200 dark:border-cyan-500/20 text-[10px]">
                      {ref.count} visits
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs font-mono text-slate-400 py-3 text-center">No referrers logged yet</p>
              )}
            </div>
          </div>
        </div>

        {/* Geographic Origin */}
        <div className="p-1 rounded-2xl bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-[inset_0_1px_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
          <div className="bg-white dark:bg-[#0c1017] rounded-xl p-5 space-y-4 h-full border border-slate-200/60 dark:border-transparent">
            <h3 className="text-xs font-mono uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-white/[0.06] pb-2.5">
              Top Geographic Origin (Real)
            </h3>
            <div className="space-y-2">
              {stats?.topCountries?.length ? (
                stats.topCountries.map((geo, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-black/30 border border-slate-200/60 dark:border-white/[0.04] text-xs font-mono"
                  >
                    <span className="text-slate-700 dark:text-slate-300">{geo.country}</span>
                    <span className="px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-semibold border border-indigo-200 dark:border-indigo-500/20 text-[10px]">
                      {geo.count} visits
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs font-mono text-slate-400 py-3 text-center">No geo-visits logged yet</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

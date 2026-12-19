import React, { useState } from "react";
import { Calendar, BarChart3 } from "lucide-react";
import { useAdminDashboard } from "../../hooks/useAdminDashboard";
import AdminPageHeader from "../../components/admin/ui/AdminPageHeader";
import AdminStatCard from "../../components/admin/ui/AdminStatCard";
import AdminSelect from "../../components/admin/ui/AdminSelect";
import Loader from "../../components/Loader";

const TIMEFRAME_OPTIONS = [
  { value: "week", label: "Weekly" },
  { value: "month", label: "Monthly" },
  { value: "year", label: "Yearly" },
];

const formatCurrency = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const formatStatValue = (val) => {
  if (typeof val === "string" && val.startsWith("₹")) {
    const num = Number(val.replace(/[₹,]/g, ""));
    if (!Number.isNaN(num)) {
      return formatCurrency(num);
    }
  }
  return val;
};

const formatAxisNumber = (val) => {
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
  if (val >= 1000) return `₹${(val / 1000).toFixed(1)}k`;
  return `₹${Math.round(val)}`;
};

const AdminDashboard = () => {
  const [timeframe, setTimeframe] = useState("month");
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const { data: dashboardData, isLoading } = useAdminDashboard(timeframe);

  if (isLoading && !dashboardData) {
    return (
      <div className="flex justify-center items-center min-h-[55vh]">
        <Loader size="medium" showText={true} />
      </div>
    );
  }

  const { stats = [], trends = [], growth = [] } = dashboardData?.data || {};

  const chartWidth = 440;
  const chartHeight = 150;
  const rawMaxCommission = Math.max(...growth.map((g) => g.commissions || 0), 0);
  const maxVal = rawMaxCommission > 0 ? rawMaxCommission * 1.25 : 100;

  const pointsCount = growth.length > 1 ? growth.length - 1 : 1;
  const points = growth.map((g, i) => ({
    x: (i / pointsCount) * chartWidth,
    y:
      rawMaxCommission > 0
        ? chartHeight - ((g.commissions || 0) / maxVal) * (chartHeight - 12) - 1
        : chartHeight - 1,
    label: g.label,
    commissions: g.commissions || 0,
  }));

  let pathAcc = "";
  points.forEach((p, i) => {
    if (i === 0) pathAcc += `M${p.x},${p.y}`;
    else {
      const cpX = (points[i - 1].x + p.x) / 2;
      pathAcc += ` C${cpX},${points[i - 1].y} ${cpX},${p.y} ${p.x},${p.y}`;
    }
  });

  const revenuePath = pathAcc || `M0,${chartHeight - 1} L${chartWidth},${chartHeight - 1}`;
  const revenueFillPath = `${revenuePath} L${chartWidth},${chartHeight} L0,${chartHeight} Z`;

  const periodTotal = growth.reduce((sum, g) => sum + (g.commissions || 0), 0);
  const timeframeNoun =
    timeframe === "week"
      ? "this week"
      : timeframe === "month"
      ? "this month"
      : "this year";
  const timeframeTitle =
    timeframe === "week" ? "Weekly" : timeframe === "month" ? "Monthly" : "Yearly";

  const maxEcosystemVal = Math.max(
    ...growth.map((d) => Math.max(d.users || 0, d.restaurants || 0)),
    1
  );

  const hoveredXPct = hoveredPoint ? (hoveredPoint.x / chartWidth) * 100 : 50;
  const hoveredYPct = hoveredPoint ? (hoveredPoint.y / chartHeight) * 100 : 50;
  const hoveredTranslateX =
    hoveredXPct > 80
      ? "translateX(-85%)"
      : hoveredXPct < 20
      ? "translateX(-15%)"
      : "translateX(-50%)";

  return (
    <>
      <AdminPageHeader
        title="Dashboard"
        subtitle={`Platform overview and performance metrics for ${timeframeNoun}.`}
        actions={
          <AdminSelect
            value={timeframe}
            onChange={(val) => {
              setHoveredPoint(null);
              setTimeframe(val);
            }}
            options={TIMEFRAME_OPTIONS}
            prefix="Timeframe:"
            icon={Calendar}
            ariaLabel="Select dashboard timeframe"
            align="right"
            className="w-full sm:w-auto"
          />
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {stats.map((stat, index) => (
          <AdminStatCard
            key={index}
            label={stat.label}
            value={formatStatValue(stat.value)}
            badge={stat.badge}
            className={
              stats.length % 2 === 1 && index === stats.length - 1
                ? "col-span-2 lg:col-span-1"
                : ""
            }
          />
        ))}
      </div>

      {/* Primary Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Booking Trends */}
        <section className="bg-white p-5 sm:p-6 rounded-xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex flex-col">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-gray-900 tracking-tight">
              Booking Trends
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Top performing restaurants {timeframeNoun}
            </p>
          </div>

          {trends.length > 0 ? (
            <div className="space-y-4 my-auto">
              {trends.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span
                    className="w-24 sm:w-28 text-xs font-medium text-gray-600 truncate shrink-0"
                    title={item.name}
                  >
                    {item.name}
                  </span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#ff5e00] rounded-full transition-all duration-700 ease-out"
                      style={{ width: item.width }}
                    />
                  </div>
                  <span className="w-8 text-xs font-semibold text-gray-900 text-right tabular-nums shrink-0">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex-1 min-h-[210px] flex flex-col items-center justify-center text-center py-8">
              <div className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 mb-2.5">
                <BarChart3 size={18} />
              </div>
              <p className="text-sm font-medium text-gray-900">No bookings yet</p>
              <p className="text-xs text-gray-500 mt-0.5">
                No restaurant booking activity recorded for {timeframeNoun}.
              </p>
            </div>
          )}
        </section>

        {/* Financial Growth */}
        <section className="bg-white p-5 sm:p-6 rounded-xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <div className="flex flex-wrap items-start justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-semibold text-gray-900 tracking-tight">
                Financial Growth
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                {timeframeTitle} platform commission trend
              </p>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-xl sm:text-2xl font-semibold text-gray-900 tracking-tight tabular-nums">
                {formatCurrency(periodTotal)}
              </span>
              <p className="text-[11px] font-medium text-gray-500">
                Total commission
              </p>
            </div>
          </div>

          <div className="flex gap-2.5 items-stretch mt-2">
            {/* Y-axis labels */}
            <div className="flex flex-col justify-between h-44 mb-6 text-[11px] leading-none text-gray-400 tabular-nums select-none shrink-0 text-right w-10">
              <span>{formatAxisNumber(maxVal)}</span>
              <span>{formatAxisNumber(maxVal / 2)}</span>
              <span>₹0</span>
            </div>

            {/* Chart Area */}
            <div className="relative flex-1 min-w-0 h-44 mb-6">
              {/* Subtle horizontal gridlines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                <div className="border-t border-dashed border-gray-100 w-full" />
                <div className="border-t border-dashed border-gray-100 w-full" />
                <div className="border-t border-gray-200/80 w-full" />
              </div>

              <svg
                viewBox="0 0 440 150"
                className="relative z-10 w-full h-full overflow-visible"
                preserveAspectRatio="none"
                onMouseLeave={() => setHoveredPoint(null)}
              >
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff5e00" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#ff5e00" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d={revenueFillPath} fill="url(#revenueGradient)" />
                <path
                  d={revenuePath}
                  fill="none"
                  stroke="#ff5e00"
                  strokeWidth="2.5"
                  vectorEffect="non-scaling-stroke"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {hoveredPoint && (
                  <circle
                    cx={hoveredPoint.x}
                    cy={hoveredPoint.y}
                    r="5"
                    fill="#ff5e00"
                    stroke="white"
                    strokeWidth="2"
                  />
                )}

                {points.map((p, i) => (
                  <circle
                    key={i}
                    cx={p.x}
                    cy={p.y}
                    r="18"
                    fill="transparent"
                    onMouseEnter={() => setHoveredPoint(p)}
                    onClick={() => setHoveredPoint(p)}
                    className="cursor-pointer"
                  />
                ))}
              </svg>

              {hoveredPoint && (
                <div
                  className="absolute bg-gray-900 text-white px-2.5 py-1.5 shadow-lg rounded-lg pointer-events-none transition-all duration-150 z-20 text-center whitespace-nowrap"
                  style={{
                    left: `${hoveredXPct}%`,
                    top: `calc(${hoveredYPct}% - 52px)`,
                    transform: hoveredTranslateX,
                  }}
                >
                  <p className="text-[10px] font-medium text-gray-300">
                    {hoveredPoint.label}
                  </p>
                  <p className="text-xs font-semibold tabular-nums">
                    {formatCurrency(hoveredPoint.commissions)}
                  </p>
                </div>
              )}

              <div className="absolute top-full left-0 w-full flex justify-between pt-2.5 text-[11px] text-gray-400 font-medium">
                {growth.map((g, i) => {
                  const hideMobile =
                    growth.length > 7 && i % (growth.length > 15 ? 5 : 2) !== 0;
                  const hideDesktop = growth.length > 15 && i % 4 !== 0;
                  return (
                    <span
                      key={i}
                      className={`${hideMobile ? "hidden" : "inline"} ${
                        hideDesktop ? "sm:hidden" : "sm:inline"
                      }`}
                    >
                      {g.label}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Ecosystem Pulse */}
      <section className="bg-white p-5 sm:p-6 rounded-xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.03)] overflow-hidden">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-gray-900 tracking-tight">
              Ecosystem Pulse
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              New user registrations vs. new restaurant signups
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-blue-500 rounded-sm shrink-0" />
              <span className="text-xs font-medium text-gray-600 whitespace-nowrap">
                New Users
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[#ff5e00] rounded-sm shrink-0" />
              <span className="text-xs font-medium text-gray-600 whitespace-nowrap">
                New Restaurants
              </span>
            </div>
          </div>
        </div>

        <div className="relative flex items-end gap-1 sm:gap-2 h-40 pb-6 border-b border-gray-200/80">
          {/* Subtle gridlines */}
          <div className="absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between pointer-events-none">
            <div className="border-t border-dashed border-gray-100 w-full" />
            <div className="border-t border-dashed border-gray-100 w-full" />
            <div />
          </div>

          {growth.map((g, i) => {
            const hideMobileLabel =
              growth.length > 7 && i % (growth.length > 15 ? 5 : 2) !== 0;
            const hideDesktopLabel = growth.length > 15 && i % 4 !== 0;
            const userHeight =
              g.users > 0 ? Math.max((g.users / maxEcosystemVal) * 100, 6) : 3;
            const restHeight =
              g.restaurants > 0
                ? Math.max((g.restaurants / maxEcosystemVal) * 100, 6)
                : 3;

            return (
              <div
                key={i}
                className="relative z-10 flex flex-col items-center h-full flex-1 min-w-0"
              >
                <div className="flex-1 flex items-end gap-0.5 sm:gap-1 w-full justify-center">
                  <div
                    className={`w-full max-w-[10px] sm:max-w-[16px] rounded-t-sm transition-all duration-500 relative group cursor-pointer ${
                      g.users > 0 ? "bg-blue-500" : "bg-blue-100"
                    }`}
                    style={{ height: `${userHeight}%` }}
                  >
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity font-medium z-10 whitespace-nowrap shadow-md pointer-events-none">
                      Users: {g.users}
                    </div>
                  </div>
                  <div
                    className={`w-full max-w-[10px] sm:max-w-[16px] rounded-t-sm transition-all duration-500 relative group cursor-pointer ${
                      g.restaurants > 0 ? "bg-[#ff5e00]" : "bg-orange-100"
                    }`}
                    style={{ height: `${restHeight}%` }}
                  >
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity font-medium z-10 whitespace-nowrap shadow-md pointer-events-none">
                      Restaurants: {g.restaurants}
                    </div>
                  </div>
                </div>
                <span
                  className={`absolute -bottom-5 text-[11px] font-medium text-gray-400 whitespace-nowrap ${
                    hideMobileLabel ? "invisible" : "visible"
                  } ${hideDesktopLabel ? "sm:invisible" : "sm:visible"}`}
                >
                  {g.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
};

export default AdminDashboard;

import React, { useState } from "react";
import {
  CalendarDays,
  Clock,
  TrendingUp,
  Coins,
  Calendar,
  BarChart3,
  UtensilsCrossed,
} from "lucide-react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import { useRestaurantDashboard } from "../../hooks/useRestaurantDashboard";
import Loader from "../../components/Loader";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import Select from "../../components/ui/Select";
import Card from "../../components/ui/Card";

const TIMEFRAME_OPTIONS = [
  { value: "thisWeek", label: "Weekly" },
  { value: "thisMonth", label: "Monthly" },
  { value: "thisYear", label: "Yearly" },
];

const TIMEFRAME_META = {
  thisWeek: { title: "Weekly", noun: "this week" },
  thisMonth: { title: "Monthly", noun: "this month" },
  thisYear: { title: "Yearly", noun: "this year" },
};

const formatCurrency = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const RestaurantDashboard = () => {
  const [timeframe, setTimeframe] = useState("thisMonth");
  const { data: dashboardData, isLoading } = useRestaurantDashboard(timeframe);

  if (isLoading && !dashboardData) {
    return (
      <div className="flex justify-center items-center min-h-[55vh]">
        <Loader size="medium" showText={true} />
      </div>
    );
  }

  const stats = dashboardData?.data?.metrics || {};
  const trend = dashboardData?.data?.trend || [];
  const topDishes = dashboardData?.data?.topDishes || [];
  const hourlyData = dashboardData?.data?.hourlyWiseBookings || [];
  const currentPeriod =
    TIMEFRAME_META[timeframe] || TIMEFRAME_META.thisMonth;

  const hasTrendData = trend.some((item) => (item.bookings || 0) > 0);
  const hasHourlyData = hourlyData.some((item) => (item.count || 0) > 0);

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={`Overview and restaurant activity for ${currentPeriod.noun}.`}
        actions={
          <Select
            value={timeframe}
            onChange={(val) => setTimeframe(val)}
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Bookings"
          value={(stats.successfulBookings || 0).toLocaleString("en-IN")}
          subtext="Paid & confirmed"
          icon={CalendarDays}
          tone="blue"
        />
        <StatCard
          label="Canceled"
          value={(stats.canceledBookings || 0).toLocaleString("en-IN")}
          subtext="Refunded / voided"
          icon={Clock}
          tone="red"
        />
        <StatCard
          label="Revenue"
          value={formatCurrency(stats.totalRevenue || 0)}
          subtext="Net earnings"
          icon={TrendingUp}
          tone="emerald"
        />
        <StatCard
          label="Avg. Order"
          value={formatCurrency(stats.averageOrderValue || 0)}
          subtext="Per order spend"
          icon={Coins}
          tone="orange"
        />
      </div>

      {/* Primary Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <Card
          title="Booking Trends"
          subtitle={`Reservation activity recorded ${currentPeriod.noun}`}
          className="lg:col-span-7 min-w-0"
        >
          {hasTrendData ? (
            <div className="h-64 w-full min-w-0">
              <ResponsiveContainer
                width="100%"
                height={256}
                minWidth={0}
                minHeight={220}
              >
                <AreaChart
                  data={trend}
                  margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="colorBookings"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#ff5e00"
                        stopOpacity={0.14}
                      />
                      <stop
                        offset="95%"
                        stopColor="#ff5e00"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f3f4f6"
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#9ca3af", fontSize: 11 }}
                    dy={8}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                    tick={{ fill: "#9ca3af", fontSize: 11 }}
                    width={36}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid #e5e7eb",
                      boxShadow: "0 4px 12px rgba(16, 24, 40, 0.08)",
                      fontSize: "12px",
                    }}
                    cursor={{ stroke: "#ff5e00", strokeWidth: 1 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="bookings"
                    stroke="#ff5e00"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorBookings)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 mb-2.5">
                <BarChart3 size={18} />
              </div>
              <p className="text-sm font-medium text-gray-900">
                No booking trends yet
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                No booking activity recorded for {currentPeriod.noun}.
              </p>
            </div>
          )}
        </Card>

        <Card
          title="Popular Dishes"
          subtitle={`Top customer favorites ${currentPeriod.noun}`}
          className="lg:col-span-5 min-w-0"
        >
          {topDishes.length > 0 ? (
            <div className="space-y-4">
              {topDishes.map((dish, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
                    <span
                      className="font-medium text-gray-700 truncate"
                      title={dish.name}
                    >
                      {dish.name}
                    </span>
                    <span className="font-semibold text-[#ff5e00] shrink-0 tabular-nums">
                      {dish.orders}{" "}
                      <span className="text-[11px] font-medium text-gray-400">
                        sold
                      </span>
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-[#ff5e00] h-full rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${dish.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 mb-2.5">
                <UtensilsCrossed size={18} />
              </div>
              <p className="text-sm font-medium text-gray-900">
                No sales data yet
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                No dishes ordered for {currentPeriod.noun}.
              </p>
            </div>
          )}
        </Card>
      </div>

      {/* Full-Width Peak Hours Row */}
      <Card
        title="Busy Hours"
        subtitle="Hourly booking volume to guide kitchen & floor staffing"
        className="min-w-0"
      >
        {hasHourlyData ? (
          <div className="h-56 w-full min-w-0">
            <ResponsiveContainer
              width="100%"
              height={224}
              minWidth={0}
              minHeight={200}
            >
              <BarChart
                data={hourlyData}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f3f4f6"
                />
                <XAxis
                  dataKey="time"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 10 }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  tick={{ fill: "#9ca3af", fontSize: 11 }}
                  width={36}
                />
                <Tooltip
                  cursor={{ fill: "#f9fafb" }}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 4px 12px rgba(16, 24, 40, 0.08)",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="count"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                >
                  {hourlyData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.count > 0 ? "#ff5e00" : "#f3f4f6"}
                      fillOpacity={entry.count > 0 ? 0.9 : 1}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-56 flex flex-col items-center justify-center text-center">
            <div className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 mb-2.5">
              <Clock size={18} />
            </div>
            <p className="text-sm font-medium text-gray-900">
              No peak hour data yet
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              Hourly distribution appears once guests book slots.
            </p>
          </div>
        )}
      </Card>
    </>
  );
};

export default RestaurantDashboard;

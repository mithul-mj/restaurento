import React, { useState, useEffect } from "react";
import { showLoading, toast } from "../../utils/alert";
import {
  TrendingUp,
  CalendarCheck,
  Wallet as WalletIcon,
  Calendar,
  FileSpreadsheet,
  FileText,
  Activity,
  IndianRupee,
} from "lucide-react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import dayjs from "dayjs";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useEarnings } from "../../hooks/useEarnings";
import restaurantService from "../../services/restaurant.service";
import useDebounce from "../../hooks/useDebounce";
import Loader from "../../components/Loader";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import Select from "../../components/ui/Select";
import DateRange from "../../components/ui/DateRange";
import SearchInput from "../../components/ui/SearchInput";
import Card from "../../components/ui/Card";
import TableCard from "../../components/ui/TableCard";
import StatusBadge from "../../components/ui/StatusBadge";
import EmptyState from "../../components/ui/EmptyState";
import Pagination from "../../components/ui/Pagination";
import Button from "../../components/ui/Button";

const PAGE_LIMIT = 8;

const TIMEFRAME_OPTIONS = [
  { value: "all", label: "All Time" },
  { value: "thisWeek", label: "This Week" },
  { value: "thisMonth", label: "This Month" },
  { value: "thisYear", label: "This Year" },
  { value: "custom", label: "Custom Range" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "canceled", label: "Canceled" },
];

const TABLE_COLUMNS = [
  { label: "Order", className: "xl:col-span-4" },
  { label: "Amount & Net Payout", className: "xl:col-span-5" },
  { label: "Status", className: "xl:col-span-3", align: "right" },
];

const PERIOD_SUBTITLES = {
  all: "all time",
  thisWeek: "this week",
  thisMonth: "this month",
  thisYear: "this year",
  custom: "the selected period",
};

const formatMoney = (val) =>
  Number(val || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatWholeCurrency = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const Earnings = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [date, setDate] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const { earnings, trend, transactions, pagination, isLoading } = useEarnings({
    page,
    limit: PAGE_LIMIT,
    status,
    search: debouncedSearch,
    date,
    startDate,
    endDate,
  });

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, date, startDate, endDate]);

  const handleExportPDF = async () => {
    const toastId = showLoading("Fetching transaction history...");
    try {
      const res = await restaurantService.getEarnings({
        status,
        search: debouncedSearch,
        date,
        startDate,
        endDate,
        all: "true",
      });

      const allTransactions = res.data?.transactions || [];
      const doc = new jsPDF();

      doc.setFontSize(22);
      doc.setTextColor(255, 94, 0);
      doc.text("Earnings Report - Restaurento", 14, 22);

      doc.setFontSize(14);
      doc.setTextColor(40, 40, 40);
      doc.text("Business Summary", 14, 35);

      autoTable(doc, {
        startY: 40,
        body: [
          [
            "Total Earnings:",
            `Rs. ${(earnings.totalEarnings || 0).toLocaleString("en-IN", {
              minimumFractionDigits: 2,
            })}`,
          ],
          [
            "Successful Bookings:",
            earnings.successfulBookings?.toString() || "0",
          ],
          [
            "Net Payout:",
            `Rs. ${(earnings.netPayout || 0).toLocaleString("en-IN", {
              minimumFractionDigits: 2,
            })}`,
          ],
        ],
        theme: "plain",
        styles: { fontSize: 10, cellPadding: 2, textColor: [60, 60, 60] },
        columnStyles: { 0: { fontStyle: "bold", cellWidth: 50 } },
      });

      const finalY = doc.lastAutoTable.finalY || 60;
      const dateLabel =
        date === "thisWeek"
          ? "This Week"
          : date === "thisMonth"
          ? "This Month"
          : date === "thisYear"
          ? "This Year"
          : date === "custom"
          ? `Custom (${startDate} to ${endDate})`
          : "All Time";

      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text(
        `Generated on: ${dayjs().format("DD MMM YYYY, hh:mm A")}`,
        14,
        finalY + 10
      );
      doc.text(
        `Filter Applied: Status=${status.toUpperCase()}, View=${dateLabel}`,
        14,
        finalY + 15
      );

      const tableColumn = [
        "Order ID",
        "Date",
        "Customer",
        "Amount",
        "Fees",
        "Net",
        "Status",
      ];
      const tableRows = allTransactions.map((tx) => [
        tx.orderId,
        dayjs(tx.date).format("DD/MM/YYYY"),
        String(tx.customer),
        `${Number(tx.amount || 0).toLocaleString("en-IN", {
          minimumFractionDigits: 2,
        })} INR`,
        `${Number(tx.fees || 0).toLocaleString("en-IN", {
          minimumFractionDigits: 2,
        })} INR`,
        `${Number(tx.netEarning || 0).toLocaleString("en-IN", {
          minimumFractionDigits: 2,
        })} INR`,
        String(tx.status || "").toUpperCase(),
      ]);

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: finalY + 25,
        theme: "grid",
        headStyles: {
          fillColor: [255, 94, 0],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        styles: { fontSize: 8, cellPadding: 3 },
        alternateRowStyles: { fillColor: [250, 250, 250] },
      });

      doc.save(`Restaurento_Earnings_${dayjs().format("YYYY-MM-DD")}.pdf`);
      toast.success("PDF Downloaded successfully", { id: toastId });
    } catch (error) {
      console.error("Export Failed", error);
      toast.error("Failed to generate PDF. Please try again.", { id: toastId });
    }
  };

  const handleExportExcel = async () => {
    const toastId = showLoading("Generating spreadsheet...");
    try {
      const res = await restaurantService.getEarnings({
        status,
        search: debouncedSearch,
        date,
        startDate,
        endDate,
        all: "true",
      });

      const allTransactions = res.data?.transactions || [];
      const dateLabel =
        date === "thisWeek"
          ? "This Week"
          : date === "thisMonth"
          ? "This Month"
          : date === "thisYear"
          ? "This Year"
          : date === "custom"
          ? `${startDate} to ${endDate}`
          : "All Time";

      const summaryData = [
        { Metric: "Report Type", Value: "Earnings Report" },
        { Metric: "Timeframe", Value: dateLabel },
        { Metric: "Status Filter", Value: status.toUpperCase() },
        { Metric: "Total Earnings", Value: earnings.totalEarnings || 0 },
        {
          Metric: "Successful Bookings",
          Value: earnings.successfulBookings || 0,
        },
        { Metric: "Net Payout", Value: earnings.netPayout || 0 },
        {
          Metric: "Generated On",
          Value: dayjs().format("DD MMM YYYY, hh:mm A"),
        },
      ];

      const txData = allTransactions.map((tx) => ({
        "Order ID": tx.orderId,
        Date: dayjs(tx.date).format("DD MMM YYYY"),
        Customer: tx.customer,
        "Amount (INR)": Number(tx.amount || 0),
        "Fees (INR)": Number(tx.fees || 0),
        "Net Earning (INR)": Number(tx.netEarning || 0),
        Status: tx.status,
      }));

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(summaryData),
        "Summary"
      );
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(txData),
        "Transactions"
      );
      XLSX.writeFile(
        wb,
        `Restaurento_Earnings_${dayjs().format("YYYY-MM-DD")}.xlsx`
      );
      toast.success("Excel sheet Downloaded successfully", { id: toastId });
    } catch (error) {
      console.error("Export Failed", error);
      toast.error("Failed to generate Excel. Please try again.", {
        id: toastId,
      });
    }
  };

  if (
    isLoading &&
    page === 1 &&
    !earnings.totalEarnings &&
    !transactions.length
  ) {
    return (
      <div className="flex justify-center items-center min-h-[55vh]">
        <Loader size="medium" showText={true} />
      </div>
    );
  }

  const periodNoun = PERIOD_SUBTITLES[date] || "all time";
  const hasTrendData = trend.some((item) => (item.earnings || 0) > 0);
  const hasActiveFilters = Boolean(
    debouncedSearch || status !== "all" || date !== "all"
  );

  return (
    <>
      <PageHeader
        title="Earnings"
        subtitle={`Revenue overview and payout history for ${periodNoun}.`}
        actions={
          <Select
            value={date}
            onChange={(val) => setDate(val)}
            options={TIMEFRAME_OPTIONS}
            prefix="Timeframe:"
            icon={Calendar}
            ariaLabel="Select earnings timeframe"
            align="right"
            className="w-full sm:w-auto"
          />
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <StatCard
          label="Total Earnings"
          value={formatWholeCurrency(earnings.totalEarnings || 0)}
          subtext={
            date === "all"
              ? "Overall restaurant revenue"
              : `Revenue for ${periodNoun}`
          }
          icon={TrendingUp}
          tone="emerald"
        />
        <StatCard
          label="Successful Bookings"
          value={(earnings.successfulBookings || 0).toLocaleString("en-IN")}
          subtext={
            date === "all"
              ? "Completed & confirmed orders"
              : `Bookings for ${periodNoun}`
          }
          icon={CalendarCheck}
          tone="blue"
        />
        <StatCard
          label="Net Payout"
          value={formatWholeCurrency(earnings.netPayout || 0)}
          subtext="Earnings after platform fees"
          icon={WalletIcon}
          tone="orange"
          className="sm:col-span-2 lg:col-span-1"
        />
      </div>

      {/* Revenue Trend */}
      <Card
        title="Revenue Trend"
        subtitle={`${
          date === "all" || date === "thisYear"
            ? "Monthly"
            : date === "thisMonth"
            ? "Daily"
            : date === "thisWeek"
            ? "Weekly"
            : "Custom"
        } revenue distribution of paid orders`}
        className="mb-6"
      >
        {hasTrendData ? (
          <div className="h-72 w-full min-w-0">
            <ResponsiveContainer
              width="100%"
              height={288}
              minWidth={0}
              minHeight={240}
            >
              <AreaChart
                data={trend}
                margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="colorEarnings"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#ff5e00" stopOpacity={0.14} />
                    <stop offset="95%" stopColor="#ff5e00" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f3f4f6"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 11 }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 11 }}
                  tickFormatter={(val) => `₹${val}`}
                  width={56}
                  domain={[0, "auto"]}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 4px 12px rgba(16, 24, 40, 0.08)",
                    fontSize: "12px",
                  }}
                  formatter={(value) => formatWholeCurrency(value)}
                />
                <Area
                  type="monotone"
                  dataKey="earnings"
                  stroke="#ff5e00"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorEarnings)"
                  connectNulls={true}
                  activeDot={{ r: 5, strokeWidth: 0, fill: "#ff5e00" }}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 flex flex-col items-center justify-center text-center">
            <div className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 mb-2.5">
              <TrendingUp size={18} />
            </div>
            <p className="text-sm font-medium text-gray-900">
              No revenue recorded
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              No earnings activity recorded for {periodNoun}.
            </p>
          </div>
        )}
      </Card>

      {/* Filter & Export Toolbar */}
      <div className="flex flex-col xl:flex-row gap-3 justify-between items-stretch xl:items-center mb-5">
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch("")}
          placeholder="Search by customer or order ID..."
          ariaLabel="Search transactions"
          className="w-full xl:flex-1 xl:max-w-sm"
        />

        <div className="flex flex-wrap gap-2.5 w-full xl:w-auto items-center">
          <Select
            value={status}
            onChange={(val) => setStatus(val)}
            options={STATUS_OPTIONS}
            prefix="Status:"
            ariaLabel="Filter payment status"
            className="flex-1 sm:flex-initial min-w-[140px]"
          />

          {date === "custom" && (
            <DateRange
              startDate={startDate}
              endDate={endDate}
              onStartChange={setStartDate}
              onEndChange={setEndDate}
              onClear={() => {
                setStartDate("");
                setEndDate("");
              }}
            />
          )}

          <div className="flex gap-2 shrink-0">
            <Button
              variant="secondary"
              size="lg"
              icon={FileText}
              onClick={handleExportPDF}
              disabled={transactions.length === 0}
              title="Export to PDF"
            >
              PDF
            </Button>
            <Button
              variant="secondary"
              size="lg"
              icon={FileSpreadsheet}
              onClick={handleExportExcel}
              disabled={transactions.length === 0}
              title="Export to Excel"
            >
              Excel
            </Button>
          </div>
        </div>
      </div>

      {/* Transactions Card-Table */}
      {transactions.length > 0 ? (
        <TableCard
          columns={TABLE_COLUMNS}
          breakpoint="xl"
          className="mb-6"
        >
          {transactions.map((tx) => {
            const isCanceled = String(tx.status || "").toLowerCase() === "canceled";
            return (
              <div
                key={tx.id}
                className="p-4 sm:px-5 sm:py-4 grid grid-cols-1 xl:grid-cols-12 gap-3 xl:gap-4 items-center hover:bg-gray-50/50 transition-colors"
              >
                <div className="flex items-center gap-3.5 xl:col-span-4 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-gray-50 border border-gray-100 text-gray-500 flex items-center justify-center shrink-0">
                    <IndianRupee size={15} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-medium text-gray-500 tabular-nums whitespace-nowrap">
                        {tx.orderId}
                      </span>
                      <span className="text-gray-300">•</span>
                      <span className="text-xs text-gray-500 tabular-nums whitespace-nowrap">
                        {dayjs(tx.date).format("DD MMM YYYY")}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-gray-900 truncate mt-0.5">
                      {tx.customer}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 xl:col-span-5 gap-3 pt-2.5 xl:pt-0 border-t xl:border-t-0 border-gray-100 min-w-0">
                  <div className="min-w-0">
                    <span className="text-[11px] font-medium text-gray-400 block">
                      Amount
                    </span>
                    <span className="text-xs sm:text-sm font-medium text-gray-900 tabular-nums whitespace-nowrap">
                      ₹{formatMoney(tx.amount)}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-medium text-gray-400 block">
                      Fees
                    </span>
                    <span className="text-xs sm:text-sm font-medium text-gray-500 tabular-nums whitespace-nowrap">
                      -₹{formatMoney(tx.fees)}
                    </span>
                  </div>
                  <div className="min-w-0 text-right xl:text-left">
                    <span className="text-[11px] font-medium text-gray-400 block">
                      Net Earning
                    </span>
                    <span
                      className={`text-xs sm:text-sm font-semibold tabular-nums whitespace-nowrap ${
                        isCanceled ? "text-gray-400 line-through" : "text-[#ff5e00]"
                      }`}
                    >
                      ₹{formatMoney(tx.netEarning)}
                    </span>
                  </div>
                </div>

                <div className="xl:col-span-3 flex items-center justify-between xl:justify-end pt-2.5 xl:pt-0 border-t xl:border-t-0 border-gray-100">
                  <span className="text-xs text-gray-500 xl:hidden">Status</span>
                  <StatusBadge status={tx.status} />
                </div>
              </div>
            );
          })}
        </TableCard>
      ) : (
        <EmptyState
          icon={Activity}
          title={
            hasActiveFilters ? "No matching transactions" : "No transactions yet"
          }
          description={
            hasActiveFilters
              ? "Try clearing filters or selecting a wider date range."
              : "Completed booking payouts will appear here."
          }
          action={
            hasActiveFilters ? (
              <Button
                variant="secondary"
                size="md"
                onClick={() => {
                  setSearch("");
                  setStatus("all");
                  setDate("all");
                  setStartDate("");
                  setEndDate("");
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            ) : null
          }
          className="mb-6"
        />
      )}

      <Pagination
        page={page}
        totalPages={pagination.pages}
        totalItems={pagination.total || 0}
        perPage={pagination.limit || PAGE_LIMIT}
        itemLabel="transactions"
        onPageChange={setPage}
      />
    </>
  );
};

export default Earnings;

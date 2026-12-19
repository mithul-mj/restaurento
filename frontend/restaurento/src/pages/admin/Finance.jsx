import React, { useState, useEffect } from "react";
import { showLoading, toast } from "../../utils/alert";
import {
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  PieChart,
  Activity,
  Calendar,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import { usePayments } from "../../hooks/usePayments";
import adminService from "../../services/admin.service";
import useDebounce from "../../hooks/useDebounce";
import dayjs from "dayjs";
import TransactionDetailsModal from "../../components/admin/modals/TransactionDetailsModal";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import AdminPageHeader from "../../components/admin/ui/AdminPageHeader";
import AdminStatCard from "../../components/admin/ui/AdminStatCard";
import AdminStatusBadge from "../../components/admin/ui/AdminStatusBadge";
import AdminPagination from "../../components/admin/ui/AdminPagination";
import AdminEmptyState from "../../components/admin/ui/AdminEmptyState";
import AdminSelect from "../../components/admin/ui/AdminSelect";
import AdminSearchInput from "../../components/admin/ui/AdminSearchInput";
import AdminDateRange from "../../components/admin/ui/AdminDateRange";
import AdminTableCard from "../../components/admin/ui/AdminTableCard";
import AdminButton from "../../components/admin/ui/AdminButton";

const PAGE_LIMIT = 8;

const TIMEFRAME_OPTIONS = [
  { value: "all", label: "All Time" },
  { value: "thisWeek", label: "Weekly" },
  { value: "thisMonth", label: "Monthly" },
  { value: "thisYear", label: "Yearly" },
  { value: "custom", label: "Custom Range" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "refund", label: "Refund" },
];

const TABLE_COLUMNS = [
  { label: "Transaction", className: "md:col-span-5" },
  { label: "Order Total & Commission", className: "md:col-span-4" },
  { label: "Status & Details", className: "md:col-span-3", align: "right" },
];

const AdminFinance = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("all");
  const [status, setStatus] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [selectedTxId, setSelectedTxId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { stats, transactions, meta, isLoading } = usePayments({
    page,
    limit: PAGE_LIMIT,
    search: debouncedSearch,
    date,
    status,
    startDate,
    endDate,
  });

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, date, status, startDate, endDate]);

  const formatMoney = (val) =>
    Number(val || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

  const handleExportPDF = async () => {
    const toastId = showLoading("Fetching all financial records...");
    try {
      const res = await adminService.fetchPayments({
        search: debouncedSearch,
        date,
        status,
        startDate,
        endDate,
        all: "true",
      });

      const allTransactions = res.data || [];
      const doc = new jsPDF();

      doc.setFontSize(22);
      doc.setTextColor(255, 94, 0);
      doc.text("Financial Report - Restaurento", 14, 22);

      doc.setFontSize(14);
      doc.setTextColor(40, 40, 40);
      doc.text("Executive Summary", 14, 35);

      autoTable(doc, {
        startY: 40,
        body: [
          [
            "Commission Earnings:",
            `Rs. ${(stats.commissionEarnings || 0).toLocaleString("en-IN", {
              minimumFractionDigits: 2,
            })}`,
          ],
          [
            "Monthly Revenue:",
            `Rs. ${(stats.monthlyRevenue || 0).toLocaleString("en-IN", {
              minimumFractionDigits: 2,
            })}`,
          ],
          ["Total Transactions:", stats.totalTransactions?.toString() || "0"],
        ],
        theme: "plain",
        styles: { fontSize: 10, cellPadding: 2, textColor: [60, 60, 60] },
        columnStyles: { 0: { fontStyle: "bold", cellWidth: 50 } },
      });

      const finalY = doc.lastAutoTable.finalY || 60;

      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text(
        `Generated on: ${dayjs().format("DD MMM YYYY, hh:mm A")}`,
        14,
        finalY + 10
      );
      doc.text(
        `Date Filter: ${date.charAt(0).toUpperCase() + date.slice(1)}`,
        14,
        finalY + 15
      );
      doc.text(
        `Status Filter: ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        14,
        finalY + 20
      );

      const tableColumn = [
        "Date",
        "Transaction ID",
        "Restaurant",
        "Total Amount",
        "Commission",
        "Status",
      ];
      const tableRows = allTransactions.map((tx) => [
        dayjs(tx.date).format("DD/MM/YYYY"),
        tx.transactionId?.toUpperCase() || "N/A",
        String(tx.restaurant),
        `${tx.orderTotal.toLocaleString("en-IN", {
          minimumFractionDigits: 2,
        })} INR`,
        `${tx.commissionEarned.toLocaleString("en-IN", {
          minimumFractionDigits: 2,
        })} INR`,
        tx.paymentStatus.toUpperCase(),
      ]);

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: finalY + 30,
        theme: "grid",
        headStyles: {
          fillColor: [255, 94, 0],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        styles: { fontSize: 9, cellPadding: 3 },
        alternateRowStyles: { fillColor: [250, 250, 250] },
      });

      doc.save(
        `Restaurento_Finance_Report_${dayjs().format("YYYY-MM-DD")}.pdf`
      );
      toast.success("PDF Downloaded successfully", { id: toastId });
    } catch (error) {
      console.error("Export Failed", error);
      toast.error("Failed to generate PDF. Please try again.", { id: toastId });
    }
  };

  const handleExportExcel = async () => {
    const toastId = showLoading("Compiling Excel data...");
    try {
      const res = await adminService.fetchPayments({
        search: debouncedSearch,
        date,
        status,
        startDate,
        endDate,
        all: "true",
      });

      const allTransactions = res.data || [];

      const summaryData = [
        {
          Metric: "Commission Earnings",
          Value: stats.commissionEarnings || 0,
          Unit: "INR",
        },
        {
          Metric: "Monthly Revenue",
          Value: stats.monthlyRevenue || 0,
          Unit: "INR",
        },
        {
          Metric: "Total Transactions",
          Value: stats.totalTransactions || 0,
          Unit: "Count",
        },
        {
          Metric: "Report Generated",
          Value: dayjs().format("DD MMM YYYY, hh:mm A"),
          Unit: "-",
        },
        { Metric: "Date Filter", Value: date, Unit: "-" },
        { Metric: "Status Filter", Value: status, Unit: "-" },
      ];

      const txData = allTransactions.map((tx) => ({
        Date: dayjs(tx.date).format("DD MMM YYYY, hh:mm A"),
        "Transaction ID": tx.transactionId?.toUpperCase() || "N/A",
        Restaurant: tx.restaurant,
        "Order Total (INR)": tx.orderTotal,
        "Commission Earned (INR)": tx.commissionEarned,
        "Payment Status": tx.paymentStatus.toUpperCase(),
      }));

      const wb = XLSX.utils.book_new();
      const wsSummary = XLSX.utils.json_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, wsSummary, "Financial Summary");

      const wsTransactions = XLSX.utils.json_to_sheet(txData);
      XLSX.utils.book_append_sheet(wb, wsTransactions, "Transaction Details");

      wsTransactions["!cols"] = [
        { wch: 25 },
        { wch: 20 },
        { wch: 30 },
        { wch: 18 },
        { wch: 18 },
        { wch: 15 },
      ];

      wsSummary["!cols"] = [{ wch: 25 }, { wch: 25 }, { wch: 10 }];

      XLSX.writeFile(
        wb,
        `Restaurento_Finance_Report_${dayjs().format("YYYY-MM-DD")}.xlsx`
      );
      toast.success("Excel sheet Downloaded successfully", { id: toastId });
    } catch (error) {
      console.error("Export Failed", error);
      toast.error("Failed to generate Excel. Please try again.", {
        id: toastId,
      });
    }
  };

  const renderTrend = (growth) => {
    if (date === "custom" || date === "all") return null;
    const isPositive = growth >= 0;
    return (
      <span
        className={`inline-flex items-center gap-1 text-xs font-medium ${
          isPositive ? "text-emerald-600" : "text-red-600"
        }`}
      >
        {isPositive ? (
          <ArrowUpRight size={13} />
        ) : (
          <ArrowDownRight size={13} />
        )}
        {growth > 0 ? `+${growth}%` : `${growth}%`}{" "}
        <span className="text-gray-400 font-normal">
          {stats.growthLabel || "vs last month"}
        </span>
      </span>
    );
  };

  const periodSubtitle =
    date === "all"
      ? "all time"
      : date === "thisWeek"
      ? "the last 7 days"
      : date === "thisMonth"
      ? "this month"
      : date === "thisYear"
      ? "this year"
      : "the selected period";

  const hasActiveFilters = Boolean(
    debouncedSearch || status !== "all" || date !== "all"
  );

  return (
    <>
      <AdminPageHeader
        title="Payments & Revenue"
        subtitle={`Platform financial overview and transaction logs for ${periodSubtitle}.`}
        actions={
          <AdminSelect
            value={date}
            onChange={(val) => setDate(val)}
            options={TIMEFRAME_OPTIONS}
            prefix="Timeframe:"
            icon={Calendar}
            ariaLabel="Select timeframe"
            align="right"
            className="w-full sm:w-auto"
          />
        }
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <AdminStatCard
          label="Commission Earnings"
          value={`₹${formatMoney(stats.commissionEarnings || 0)}`}
          subtext={renderTrend(stats.commissionGrowth || 0)}
          icon={DollarSign}
          tone="orange"
        />
        <AdminStatCard
          label="Gross Order Volume"
          value={`₹${formatMoney(stats.monthlyRevenue || 0)}`}
          subtext={renderTrend(stats.revenueGrowth || 0)}
          icon={PieChart}
          tone="emerald"
        />
        <AdminStatCard
          label="Paid Transactions"
          value={(stats.totalTransactions || 0).toLocaleString("en-IN")}
          subtext={
            renderTrend(stats.transactionGrowth || 0) ||
            "Completed non-canceled orders"
          }
          icon={Activity}
          tone="blue"
          className="sm:col-span-2 lg:col-span-1"
        />
      </div>

      {/* Filter & Export Toolbar */}
      <div className="flex flex-col xl:flex-row gap-3 justify-between items-stretch xl:items-center mb-5">
        <AdminSearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch("")}
          placeholder="Search by restaurant or payment ID..."
          ariaLabel="Search transactions"
          className="w-full xl:flex-1 xl:max-w-sm"
        />

        <div className="flex flex-wrap gap-2.5 w-full xl:w-auto items-center">
          <AdminSelect
            value={status}
            onChange={(val) => setStatus(val)}
            options={STATUS_OPTIONS}
            prefix="Status:"
            ariaLabel="Filter payment status"
            className="flex-1 sm:flex-initial min-w-[140px]"
          />

          {date === "custom" && (
            <AdminDateRange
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
            <AdminButton
              variant="secondary"
              size="lg"
              icon={FileText}
              onClick={handleExportPDF}
              disabled={transactions.length === 0}
              title="Export to PDF"
            >
              PDF
            </AdminButton>
            <AdminButton
              variant="secondary"
              size="lg"
              icon={FileSpreadsheet}
              onClick={handleExportExcel}
              disabled={transactions.length === 0}
              title="Export to Excel"
            >
              Excel
            </AdminButton>
          </div>
        </div>
      </div>

      {/* Transactions Card-Table */}
      {isLoading ? (
        <div className="bg-white rounded-xl border border-gray-200/80 divide-y divide-gray-100 mb-6">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="p-4 sm:px-5 animate-pulse flex items-center gap-4">
              <div className="w-9 h-9 bg-gray-100 rounded-lg shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-3.5 bg-gray-100 rounded w-1/4" />
                <div className="h-3 bg-gray-100 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : transactions.length > 0 ? (
        <AdminTableCard columns={TABLE_COLUMNS} className="mb-6">
          {transactions.map((tx) => {
            const formattedTxId = tx.transactionId?.startsWith("#")
              ? tx.transactionId.toUpperCase()
              : `#${tx.transactionId?.slice(-6).toUpperCase()}`;

            return (
              <div
                key={tx.id}
                className="p-4 sm:px-5 sm:py-4 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center hover:bg-gray-50/50 transition-colors"
              >
                <div className="flex items-center gap-3.5 md:col-span-5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-gray-50 border border-gray-100 text-gray-500 flex items-center justify-center shrink-0">
                    <DollarSign size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-400 tabular-nums">
                        {formattedTxId}
                      </span>
                      <span className="text-gray-300">•</span>
                      <span className="text-xs text-gray-500 tabular-nums truncate">
                        {dayjs(tx.date).format("DD MMM YYYY, hh:mm A")}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-gray-900 truncate mt-0.5">
                      {tx.restaurant}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between md:grid md:grid-cols-2 md:col-span-4 gap-4 pt-2.5 md:pt-0 border-t md:border-t-0 border-gray-100 min-w-0">
                  <div className="min-w-0">
                    <span className="text-[11px] font-medium text-gray-400 block">
                      Order Total
                    </span>
                    <span className="text-sm font-semibold text-gray-900 tabular-nums">
                      ₹{formatMoney(tx.orderTotal)}
                    </span>
                  </div>
                  <div className="min-w-0 text-right md:text-left">
                    <span className="text-[11px] font-medium text-gray-400 block">
                      Commission
                    </span>
                    <span className="text-sm font-semibold text-[#ff5e00] tabular-nums">
                      ₹{formatMoney(tx.commissionEarned)}
                    </span>
                  </div>
                </div>

                <div className="w-full md:col-span-3 flex items-center justify-between md:justify-end gap-2.5 pt-2.5 md:pt-0 border-t md:border-t-0 border-gray-100">
                  <AdminStatusBadge status={tx.paymentStatus} />
                  <button
                    type="button"
                    aria-label={`View transaction ${formattedTxId}`}
                    onClick={() => {
                      setSelectedTxId(tx.id);
                      setIsModalOpen(true);
                    }}
                    className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-500 hover:text-[#ff5e00] hover:border-orange-200 flex items-center justify-center transition-colors shrink-0"
                  >
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </AdminTableCard>
      ) : (
        <AdminEmptyState
          icon={Activity}
          title={
            hasActiveFilters
              ? "No matching transactions"
              : "No transactions yet"
          }
          description={
            hasActiveFilters
              ? "Try adjusting your search query, date range, or payment status filter."
              : "Completed and refunded booking transactions will appear here."
          }
          action={
            hasActiveFilters ? (
              <AdminButton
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
              </AdminButton>
            ) : null
          }
          className="mb-6"
        />
      )}

      <AdminPagination
        page={page}
        totalPages={meta.totalPages}
        totalItems={meta.totalCount || 0}
        perPage={meta.perPage || PAGE_LIMIT}
        itemLabel="results"
        onPageChange={setPage}
      />

      <TransactionDetailsModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedTxId(null);
        }}
        transactionId={selectedTxId}
      />
    </>
  );
};

export default AdminFinance;

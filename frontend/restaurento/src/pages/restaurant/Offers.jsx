import React, { useState, useEffect } from "react";
import { Plus, Ticket, Timer, Pencil, Trash2, Tag } from "lucide-react";
import { useOffers } from "../../hooks/useOffers";
import useDebounce from "../../hooks/useDebounce";
import Loader from "../../components/Loader";
import CreateOfferModal from "../../components/restaurant/modals/CreateOfferModal";
import { showConfirm } from "../../utils/alert";
import { formatDate } from "../../utils/timeUtils";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import SearchInput from "../../components/ui/SearchInput";
import Select from "../../components/ui/Select";
import TableCard from "../../components/ui/TableCard";
import StatusBadge from "../../components/ui/StatusBadge";
import EmptyState from "../../components/ui/EmptyState";
import Pagination from "../../components/ui/Pagination";
import Button from "../../components/ui/Button";

const PAGE_LIMIT = 8;

const STATUS_OPTIONS = [
  { value: "All Status", label: "All Status" },
  { value: "Active", label: "Active" },
  { value: "Paused", label: "Paused" },
];

const SORT_OPTIONS = [
  { value: "Newest", label: "Newest" },
  { value: "Oldest", label: "Oldest" },
];

const TABLE_COLUMNS = [
  { label: "Offer", className: "md:col-span-4" },
  { label: "Validity", className: "md:col-span-3" },
  { label: "Claims", className: "md:col-span-2" },
  { label: "Status & Actions", className: "md:col-span-3", align: "right" },
];

const Offers = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [sortBy, setSortBy] = useState("Newest");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);

  const {
    data,
    isLoading,
    createOffer,
    isCreating,
    updateOffer,
    isUpdating,
    toggleOffer,
    deleteOffer,
  } = useOffers({
    page,
    limit: PAGE_LIMIT,
    search: debouncedSearch,
    status: statusFilter,
    sortBy,
  });

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter, sortBy]);

  const handleDelete = async (id) => {
    const result = await showConfirm(
      "Delete Offer?",
      "This action cannot be undone and will stop this promotion immediately.",
      "Yes, Delete"
    );
    if (result.isConfirmed) deleteOffer(id);
  };

  const handleCreateOrUpdate = (formData) => {
    if (editingOffer) {
      updateOffer(
        { id: editingOffer._id, data: formData },
        {
          onSuccess: () => {
            setIsCreateOpen(false);
            setEditingOffer(null);
          },
        }
      );
    } else {
      createOffer(formData, {
        onSuccess: () => {
          setIsCreateOpen(false);
          setEditingOffer(null);
        },
      });
    }
  };

  const offers = data?.data || [];
  const stats = data?.stats || { activeCampaigns: 0, totalClaims: 0 };
  const pagination = data?.meta || {
    totalPages: 1,
    totalCount: 0,
    perPage: PAGE_LIMIT,
  };
  const isWorking = isCreating || isUpdating;
  const hasActiveFilters = Boolean(
    debouncedSearch || statusFilter !== "All Status"
  );

  if (isLoading && !data) {
    return (
      <div className="flex justify-center items-center min-h-[55vh]">
        <Loader size="medium" showText={true} />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="My Offers"
        subtitle="Create and track automatic discounts on customer bills."
        actions={
          <Button
            variant="primary"
            size="lg"
            icon={Plus}
            iconSize={16}
            onClick={() => {
              setEditingOffer(null);
              setIsCreateOpen(true);
            }}
          >
            Create Offer
          </Button>
        }
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <StatCard
          label="Active Campaigns"
          value={(stats.activeCampaigns || 0).toLocaleString("en-IN")}
          subtext="Currently running discounts"
          icon={Ticket}
          tone="emerald"
        />
        <StatCard
          label="Total Claims"
          value={(stats.totalClaims || 0).toLocaleString("en-IN")}
          subtext="Orders where offers were applied"
          icon={Timer}
          tone="orange"
        />
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col lg:flex-row gap-3 justify-between items-stretch lg:items-center mb-5">
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch("")}
          placeholder="Search by discount or minimum bill..."
          ariaLabel="Search offers by amount"
          className="w-full lg:flex-1 lg:max-w-sm"
        />

        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:flex items-center gap-2.5 w-full lg:w-auto">
          <Select
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            options={STATUS_OPTIONS}
            prefix="Status:"
            ariaLabel="Filter offers by status"
            className="w-full sm:w-auto"
          />
          <Select
            value={sortBy}
            onChange={(val) => setSortBy(val)}
            options={SORT_OPTIONS}
            prefix="Sort:"
            ariaLabel="Sort offers"
            align="right"
            className="w-full sm:w-auto"
          />
        </div>
      </div>

      {/* Offers Card-Table */}
      {offers.length > 0 ? (
        <TableCard columns={TABLE_COLUMNS} className="mb-6">
          {offers.map((offer) => {
            const isExpired =
              offer.validUntil &&
              new Date(offer.validUntil).setHours(0, 0, 0, 0) <
                new Date().setHours(0, 0, 0, 0);
            const offerStatus = isExpired
              ? "expired"
              : offer.isActive
              ? "active"
              : "paused";

            return (
              <div
                key={offer._id}
                className="p-4 sm:px-5 sm:py-4 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center hover:bg-gray-50/50 transition-colors"
              >
                {/* Offer */}
                <div className="flex items-center gap-3.5 md:col-span-4 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-orange-50 border border-orange-100 text-[#ff5e00] flex items-center justify-center shrink-0">
                    <Tag size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-gray-900 tabular-nums truncate">
                      Flat ₹{offer.discountValue} OFF
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5 tabular-nums">
                      Min bill: ₹{offer.minOrderValue}
                    </p>
                  </div>
                </div>

                {/* Validity */}
                <div className="md:col-span-3 flex items-center justify-between md:block min-w-0 pt-2 md:pt-0 border-t md:border-t-0 border-gray-100">
                  <span className="text-xs text-gray-500 md:hidden">
                    Validity
                  </span>
                  <div className="text-right md:text-left min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-gray-900 tabular-nums">
                      {formatDate(offer.validFrom)}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5 tabular-nums">
                      Ends:{" "}
                      {offer.validUntil
                        ? formatDate(offer.validUntil)
                        : "No expiry"}
                    </p>
                  </div>
                </div>

                {/* Claims */}
                <div className="md:col-span-2 flex items-center justify-between md:block min-w-0 pt-2 md:pt-0 border-t md:border-t-0 border-gray-100">
                  <span className="text-xs text-gray-500 md:hidden">
                    Total Claims
                  </span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-sm font-semibold text-gray-900 tabular-nums">
                      {offer.usedCount || 0}
                    </span>
                    <span className="text-xs text-gray-500">claims</span>
                  </div>
                </div>

                {/* Status & Actions */}
                <div className="md:col-span-3 flex flex-wrap items-center justify-between md:justify-end gap-2.5 pt-2.5 md:pt-0 border-t md:border-t-0 border-gray-100">
                  <StatusBadge status={offerStatus} />

                  <div className="flex items-center gap-1.5 shrink-0">
                    {!isExpired && (
                      <button
                        type="button"
                        role="switch"
                        aria-checked={Boolean(offer.isActive)}
                        aria-label={
                          offer.isActive ? "Pause offer" : "Activate offer"
                        }
                        title={offer.isActive ? "Pause" : "Resume"}
                        onClick={() => toggleOffer(offer._id)}
                        className={`h-5 w-9 rounded-full p-0.5 transition-colors cursor-pointer mr-1 ${
                          offer.isActive ? "bg-[#ff5e00]" : "bg-gray-200"
                        }`}
                      >
                        <div
                          className={`h-4 w-4 rounded-full bg-white shadow-sm transform transition-transform ${
                            offer.isActive ? "translate-x-4" : "translate-x-0"
                          }`}
                        />
                      </button>
                    )}

                    <button
                      type="button"
                      aria-label="Edit offer"
                      title="Edit"
                      onClick={() => {
                        setEditingOffer(offer);
                        setIsCreateOpen(true);
                      }}
                      className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-500 hover:text-blue-600 hover:border-blue-200 flex items-center justify-center transition-colors"
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      type="button"
                      aria-label="Delete offer"
                      title="Delete"
                      onClick={() => handleDelete(offer._id)}
                      className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-500 hover:text-red-600 hover:border-red-200 flex items-center justify-center transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </TableCard>
      ) : (
        <EmptyState
          icon={Tag}
          title={hasActiveFilters ? "No matching offers" : "No offers yet"}
          description={
            hasActiveFilters
              ? "Try clearing your search or changing the status filter."
              : "Launch an automatic flat-bill discount to attract more bookings."
          }
          action={
            hasActiveFilters ? (
              <Button
                variant="secondary"
                size="md"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("All Status");
                  setSortBy("Newest");
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            ) : (
              <Button
                variant="primary"
                size="md"
                icon={Plus}
                onClick={() => {
                  setEditingOffer(null);
                  setIsCreateOpen(true);
                }}
              >
                Create Offer
              </Button>
            )
          }
          className="mb-6"
        />
      )}

      <Pagination
        page={page}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalCount || 0}
        perPage={pagination.perPage || PAGE_LIMIT}
        itemLabel="offers"
        onPageChange={setPage}
      />

      <CreateOfferModal
        isOpen={isCreateOpen}
        initialData={editingOffer}
        onClose={() => {
          setIsCreateOpen(false);
          setEditingOffer(null);
        }}
        onCreate={handleCreateOrUpdate}
        isCreating={isWorking}
      />
    </>
  );
};

export default Offers;

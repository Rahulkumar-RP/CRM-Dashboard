"use client";

import { useEffect, useMemo, useState } from "react";
import { DndContext, closestCenter, type DragEndEvent } from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Search,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";

import {
  useCustomers,
  useUpdateCustomer,
  useDeleteCustomer,
} from "@/hooks/use-customers";

import type { Customer } from "@/types/customer";

import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

type SortKey = "name" | "email" | "lastContactDate";

const PAGE_SIZES = [10, 25, 50];

type SavedFilter = {
  name: string;
  statuses: string[];
  companies: string[];
  email: string;
  phone: string;
  fromDate: string;
  toDate: string;
};

export default function CustomerTable() {
  const { data, isLoading, isError } = useCustomers();
  const updateCustomer = useUpdateCustomer();
  const deleteCustomer = useDeleteCustomer();

  const customers = data ?? [];

  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortAsc, setSortAsc] = useState(true);

  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [emailFilter, setEmailFilter] = useState("");
  const [phoneFilter, setPhoneFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [filterOpen, setFilterOpen] = useState(false);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [detailsCustomer, setDetailsCustomer] = useState<Customer | null>(null);

  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    status: "prospect" as Customer["status"],
    lastContactDate: "",
    notes: "",
  });

  const [orderedIds, setOrderedIds] = useState<string[]>([]);

  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>([]);

  useEffect(() => {
    const ids = customers.map((customer) => customer.id);

    setOrderedIds((current) => {
      const existing = current.filter((id) => ids.includes(id));
      const missing = ids.filter((id) => !existing.includes(id));

      return [...existing, ...missing];
    });
  }, [customers]);

  const companies = useMemo(() => {
    return [...new Set(customers.map((customer) => customer.company))].sort();
  }, [customers]);

  const statuses = ["active", "inactive", "prospect"];

  const activeFilterCount =
    selectedStatuses.length +
    selectedCompanies.length +
    (emailFilter ? 1 : 0) +
    (phoneFilter ? 1 : 0) +
    (fromDate ? 1 : 0) +
    (toDate ? 1 : 0);

  const filteredCustomers = useMemo(() => {
    const searchTerm = search.toLowerCase().trim();

    const filtered = customers.filter((customer) => {
      const matchesSearch =
        !searchTerm ||
        customer.name.toLowerCase().includes(searchTerm) ||
        customer.email.toLowerCase().includes(searchTerm) ||
        customer.company.toLowerCase().includes(searchTerm);

      const matchesStatus =
        selectedStatuses.length === 0 ||
        selectedStatuses.includes(customer.status);

      const matchesCompany =
        selectedCompanies.length === 0 ||
        selectedCompanies.includes(customer.company);

      const matchesEmail =
        !emailFilter ||
        customer.email.toLowerCase().includes(emailFilter.toLowerCase());

      const matchesPhone =
        !phoneFilter ||
        customer.phone.toLowerCase().includes(phoneFilter.toLowerCase());

      const matchesFromDate = !fromDate || customer.lastContactDate >= fromDate;

      const matchesToDate = !toDate || customer.lastContactDate <= toDate;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCompany &&
        matchesEmail &&
        matchesPhone &&
        matchesFromDate &&
        matchesToDate
      );
    });

    return [...filtered].sort((a, b) => {
      const first = String(a[sortKey]).toLowerCase();
      const second = String(b[sortKey]).toLowerCase();

      const result = first.localeCompare(second);

      return sortAsc ? result : -result;
    });
  }, [
    customers,
    search,
    selectedStatuses,
    selectedCompanies,
    emailFilter,
    phoneFilter,
    fromDate,
    toDate,
    sortKey,
    sortAsc,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / pageSize),
  );

  const currentPage = Math.min(page, totalPages);

  const paginatedCustomers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;

    return filteredCustomers.slice(start, start + pageSize);
  }, [filteredCustomers, currentPage, pageSize]);

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortAsc((current) => !current);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }

    setPage(1);
  }

  function toggleStatus(status: string) {
    setSelectedStatuses((current) =>
      current.includes(status)
        ? current.filter((item) => item !== status)
        : [...current, status],
    );

    setPage(1);
  }

  function toggleCompany(company: string) {
    setSelectedCompanies((current) =>
      current.includes(company)
        ? current.filter((item) => item !== company)
        : [...current, company],
    );

    setPage(1);
  }

  function clearFilters() {
    setSearch("");
    setSelectedStatuses([]);
    setSelectedCompanies([]);
    setEmailFilter("");
    setPhoneFilter("");
    setFromDate("");
    setToDate("");
    setPage(1);
  }

  function applyActiveCustomers() {
    setSelectedStatuses(["active"]);
    setFromDate("");
    setToDate("");
    setEmailFilter("");
    setPhoneFilter("");
    setPage(1);
    setFilterOpen(true);
  }

  function applyRecentContacts() {
    const date = new Date();

    date.setDate(date.getDate() - 30);

    setFromDate(date.toISOString().slice(0, 10));
    setToDate(new Date().toISOString().slice(0, 10));
    setPage(1);
    setFilterOpen(true);
  }

  function saveCurrentFilters() {
    const name = window.prompt("Enter a name for this filter:");

    if (!name?.trim()) return;

    const newFilter: SavedFilter = {
      name: name.trim(),
      statuses: selectedStatuses,
      companies: selectedCompanies,
      email: emailFilter,
      phone: phoneFilter,
      fromDate,
      toDate,
    };

    const updated = [
      ...savedFilters.filter((item) => item.name !== newFilter.name),
      newFilter,
    ];

    setSavedFilters(updated);
    localStorage.setItem("crm-saved-filters", JSON.stringify(updated));
  }

  function applySavedFilter(filter: SavedFilter) {
    setSelectedStatuses(filter.statuses);
    setSelectedCompanies(filter.companies);
    setEmailFilter(filter.email);
    setPhoneFilter(filter.phone);
    setFromDate(filter.fromDate);
    setToDate(filter.toDate);
    setPage(1);
  }

  function deleteSavedFilter(name: string) {
    const updated = savedFilters.filter((item) => item.name !== name);

    setSavedFilters(updated);

    localStorage.setItem("crm-saved-filters", JSON.stringify(updated));
  }

  function changePageSize(size: number) {
    setPageSize(size);
    setPage(1);
  }

  function startEditing(customer: Customer) {
    setEditingCustomer(customer);

    setEditForm({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      company: customer.company,
      status: customer.status,
      lastContactDate: customer.lastContactDate,
      notes: customer.notes ?? "",
    });
  }

  function validateForm() {
    if (
      !editForm.name ||
      !editForm.email ||
      !editForm.phone ||
      !editForm.company
    ) {
      return "Please fill all required fields.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email)) {
      return "Please enter a valid email address.";
    }

    if (!/^[+()\d\s-]{7,20}$/.test(editForm.phone)) {
      return "Please enter a valid phone number.";
    }

    return null;
  }

  function handleEditSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!editingCustomer) return;

    const error = validateForm();

    if (error) {
      window.alert(error);
      return;
    }

    updateCustomer.mutate(
      {
        id: editingCustomer.id,
        data: editForm,
      },
      {
        onSuccess: () => {
          setEditingCustomer(null);
          window.alert("Customer updated successfully.");
        },
        onError: () => {
          window.alert("Failed to update customer.");
        },
      },
    );
  }

  function handleDelete(id: string) {
    const customer = customers.find((item) => item.id === id);

    const confirmed = window.confirm(
      `Are you sure you want to delete ${customer?.name ?? "this customer"}?`,
    );

    if (!confirmed) return;

    deleteCustomer.mutate(id, {
      onSuccess: () => {
        window.alert("Customer deleted successfully.");
      },
      onError: () => {
        window.alert("Failed to delete customer.");
      },
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    setOrderedIds((current) => {
      const oldIndex = current.indexOf(String(active.id));
      const newIndex = current.indexOf(String(over.id));

      return arrayMove(current, oldIndex, newIndex);
    });
  }

  const displayCustomers = useMemo(() => {
    const orderMap = new Map(orderedIds.map((id, index) => [id, index]));

    return [...paginatedCustomers].sort(
      (a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0),
    );
  }, [paginatedCustomers, orderedIds]);

  if (isLoading) {
    return (
      <div className="rounded-lg border p-8 text-center">
        Loading customers...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-lg border p-8 text-center text-red-600">
        Failed to load customers.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative w-full max-w-3xl">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />

          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search name, email or company..."
            className="h-11 pl-11 text-base"
            aria-label="Search customers"
          />
        </div>

        <Button
          className="h-11 px-5 text-base"
          variant="outline"
          onClick={() => setFilterOpen(true)}
        >
          <SlidersHorizontal className="mr-2 h-4 w-4" />
          Filters
          {activeFilterCount > 0 && (
            <Badge className="ml-2">{activeFilterCount}</Badge>
          )}
        </Button>

        <Button
          className="h-11 px-5 text-base"
          variant="outline"
          onClick={applyActiveCustomers}
        >
          Active Customers
        </Button>

        <Button
          className="h-11 px-5 text-base"
          variant="outline"
          onClick={applyRecentContacts}
        >
          Recent Contacts
        </Button>

        {activeFilterCount > 0 && (
          <Button variant="ghost" onClick={clearFilters}>
            Clear All Filters
          </Button>
        )}
      </div>

      {(activeFilterCount > 0 || search) && (
        <div className="text-sm text-muted-foreground">
          {activeFilterCount > 0 && (
            <span>
              {activeFilterCount} filter
              {activeFilterCount !== 1 ? "s" : ""} applied
              {" · "}
            </span>
          )}
          Showing {filteredCustomers.length} customers
        </div>
      )}

      {/* Saved filters */}
      {savedFilters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {savedFilters.map((filter) => (
            <div key={filter.name} className="flex items-center gap-1">
              <Button
                size="sm"
                variant="outline"
                onClick={() => applySavedFilter(filter)}
              >
                {filter.name}
              </Button>

              <Button
                size="icon-sm"
                variant="ghost"
                onClick={() => deleteSavedFilter(filter.name)}
                title={`Delete saved filter ${filter.name}`}
              >
                ×
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-xl border md:block">
        <DndContext
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <table className="w-full text-base">
            <thead className="border-b bg-muted/50">
              <tr>
                <SortableHeader
                  label="Name"
                  active={sortKey === "name"}
                  ascending={sortAsc}
                  onClick={() => handleSort("name")}
                />

                <SortableHeader
                  label="Email"
                  active={sortKey === "email"}
                  ascending={sortAsc}
                  onClick={() => handleSort("email")}
                />

                <th className="px-6 py-5 text-left">Phone</th>

                <th className="px-6 py-5 text-left">Company</th>

                <th className="px-6 py-5 text-left">Status</th>

                <SortableHeader
                  label="Last Contact"
                  active={sortKey === "lastContactDate"}
                  ascending={sortAsc}
                  onClick={() => handleSort("lastContactDate")}
                />

                <th className="px-6 py-5 text-left">Actions</th>
              </tr>
            </thead>

            <SortableContext
              items={displayCustomers.map((customer) => customer.id)}
              strategy={verticalListSortingStrategy}
            >
              <tbody>
                {displayCustomers.map((customer) => (
                  <SortableCustomerRow
                    key={customer.id}
                    customer={customer}
                    onView={() => setDetailsCustomer(customer)}
                    onEdit={startEditing}
                    onDelete={handleDelete}
                  />
                ))}

                {displayCustomers.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-muted-foreground"
                    >
                      No customers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </SortableContext>
          </table>
        </DndContext>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 md:hidden">
        {displayCustomers.map((customer) => (
          <div
            key={customer.id}
            className="rounded-xl border bg-background p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <button
                className="text-left"
                onClick={() => setDetailsCustomer(customer)}
              >
                <p className="font-semibold">{customer.name}</p>
                <p className="text-sm text-muted-foreground">
                  {customer.company}
                </p>
              </button>

              <Badge variant="secondary">{customer.status}</Badge>
            </div>

            <div className="mt-3 space-y-1 text-sm">
              <p>{customer.email}</p>
              <p>{customer.phone}</p>
              <p>Last contact: {customer.lastContactDate}</p>
            </div>

            <div className="mt-4 flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setDetailsCustomer(customer)}
              >
                <Eye className="mr-2 h-4 w-4" />
                View
              </Button>

              <Button
                size="sm"
                variant="outline"
                onClick={() => startEditing(customer)}
              >
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </Button>

              <Button
                size="sm"
                variant="outline"
                onClick={() => handleDelete(customer.id)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            </div>
          </div>
        ))}

        {displayCustomers.length === 0 && (
          <div className="rounded-lg border p-8 text-center text-muted-foreground">
            No customers found.
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <p className="text-sm text-muted-foreground">
          Showing{" "}
          {filteredCustomers.length === 0
            ? 0
            : (currentPage - 1) * pageSize + 1}{" "}
          to {Math.min(currentPage * pageSize, filteredCustomers.length)} of{" "}
          {filteredCustomers.length}
        </p>

        <div className="flex items-center gap-2">
          <span className="text-sm">Rows:</span>

          {PAGE_SIZES.map((size) => (
            <Button
              key={size}
              size="sm"
              variant={pageSize === size ? "default" : "outline"}
              onClick={() => changePageSize(size)}
            >
              {size}
            </Button>
          ))}

          <Button
            size="icon"
            variant="outline"
            disabled={currentPage === 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            aria-label="Previous page"
          >
            <ChevronLeft />
          </Button>

          <span className="text-sm">
            Page {currentPage} of {totalPages}
          </span>

          <Button
            size="icon"
            variant="outline"
            disabled={currentPage === totalPages}
            onClick={() =>
              setPage((current) => Math.min(totalPages, current + 1))
            }
            aria-label="Next page"
          >
            <ChevronRight />
          </Button>
        </div>
      </div>

      {/* Advanced Filters */}
      <Dialog open={filterOpen} onOpenChange={setFilterOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Advanced Filters</DialogTitle>
          </DialogHeader>

          <div className="space-y-5">
            <div>
              <Label>Status</Label>

              <div className="mt-2 space-y-2">
                {statuses.map((status) => (
                  <label key={status} className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedStatuses.includes(status)}
                      onCheckedChange={() => toggleStatus(status)}
                    />
                    <span className="capitalize">{status}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <Label>Company</Label>

              <div className="mt-2 max-h-32 space-y-2 overflow-y-auto">
                {companies.map((company) => (
                  <label key={company} className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedCompanies.includes(company)}
                      onCheckedChange={() => toggleCompany(company)}
                    />
                    <span>{company}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="filter-email">Email</Label>

              <Input
                id="filter-email"
                value={emailFilter}
                onChange={(e) => {
                  setEmailFilter(e.target.value);
                  setPage(1);
                }}
                placeholder="Filter by email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="filter-phone">Phone</Label>

              <Input
                id="filter-phone"
                value={phoneFilter}
                onChange={(e) => {
                  setPhoneFilter(e.target.value);
                  setPage(1);
                }}
                placeholder="Filter by phone"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="from-date">From Date</Label>

                <Input
                  id="from-date"
                  type="date"
                  value={fromDate}
                  onChange={(e) => {
                    setFromDate(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="to-date">To Date</Label>

                <Input
                  id="to-date"
                  type="date"
                  value={toDate}
                  onChange={(e) => {
                    setToDate(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={applyActiveCustomers}>
                Active Customers
              </Button>

              <Button variant="outline" onClick={applyRecentContacts}>
                Recent Contacts
              </Button>

              <Button variant="outline" onClick={saveCurrentFilters}>
                Save Current Filters
              </Button>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={clearFilters}>
                Clear All
              </Button>

              <Button onClick={() => setFilterOpen(false)}>
                Apply Filters
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Customer Details */}
      <Dialog
        open={detailsCustomer !== null}
        onOpenChange={(open) => {
          if (!open) setDetailsCustomer(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Customer Details</DialogTitle>
          </DialogHeader>

          {detailsCustomer && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Detail label="Name" value={detailsCustomer.name} />
              <Detail label="Email" value={detailsCustomer.email} />
              <Detail label="Phone" value={detailsCustomer.phone} />
              <Detail label="Company" value={detailsCustomer.company} />
              <Detail label="Status" value={detailsCustomer.status} />
              <Detail
                label="Last Contact"
                value={detailsCustomer.lastContactDate}
              />

              <div className="sm:col-span-2">
                <p className="text-sm font-medium">Notes</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {detailsCustomer.notes || "No notes available."}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit */}
      <Dialog
        open={editingCustomer !== null}
        onOpenChange={(open) => {
          if (!open) setEditingCustomer(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit Customer</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="Name"
                value={editForm.name}
                onChange={(value) =>
                  setEditForm({
                    ...editForm,
                    name: value,
                  })
                }
                required
              />

              <Field
                label="Email"
                type="email"
                value={editForm.email}
                onChange={(value) =>
                  setEditForm({
                    ...editForm,
                    email: value,
                  })
                }
                required
              />

              <Field
                label="Phone"
                value={editForm.phone}
                onChange={(value) =>
                  setEditForm({
                    ...editForm,
                    phone: value,
                  })
                }
                required
              />

              <Field
                label="Company"
                value={editForm.company}
                onChange={(value) =>
                  setEditForm({
                    ...editForm,
                    company: value,
                  })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Status</Label>

              <select
                value={editForm.status}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    status: e.target.value as Customer["status"],
                  })
                }
                className="flex h-11 w-full rounded-lg border border-input bg-background px-3 text-base"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="prospect">Prospect</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>Last Contact Date</Label>

              <Input
                type="date"
                value={editForm.lastContactDate}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    lastContactDate: e.target.value,
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Notes</Label>

              <textarea
                value={editForm.notes}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    notes: e.target.value,
                  })
                }
                className="min-h-28 w-full rounded-lg border border-input bg-background px-3 py-3 text-base"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingCustomer(null)}
              >
                Cancel
              </Button>

              <Button type="submit" disabled={updateCustomer.isPending}>
                {updateCustomer.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SortableHeader({
  label,
  active,
  ascending,
  onClick,
}: {
  label: string;
  active: boolean;
  ascending: boolean;
  onClick: () => void;
}) {
  return (
    <th className="px-6 py-5 text-left">
      <button
        onClick={onClick}
        className="flex items-center gap-1 font-medium"
        aria-label={`Sort by ${label}`}
      >
        {label}

        {active &&
          (ascending ? (
            <ArrowUp className="h-4 w-4" />
          ) : (
            <ArrowDown className="h-4 w-4" />
          ))}
      </button>
    </th>
  );
}

function SortableCustomerRow({
  customer,
  onView,
  onEdit,
  onDelete,
}: {
  customer: Customer;
  onView: () => void;
  onEdit: (customer: Customer) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({
      id: customer.id,
    });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      {...attributes}
      className="border-b last:border-0 hover:bg-muted/30"
    >
      <td
        {...listeners}
        className="cursor-grab px-6 py-5 font-medium"
        title="Drag to reorder"
      >
        <button onClick={onView} className="text-left hover:underline">
          {customer.name}
        </button>
      </td>

      <td className="px-6 py-5">{customer.email}</td>

      <td className="px-6 py-5">{customer.phone}</td>

      <td className="px-6 py-5">{customer.company}</td>

      <td className="px-6 py-5">
        <Badge variant="secondary">{customer.status}</Badge>
      </td>

      <td className="px-6 py-5">{customer.lastContactDate}</td>

      <td className="px-6 py-5">
        <div className="flex items-center gap-1">
          <Button
            size="icon-sm"
            variant="ghost"
            title="View customer"
            onClick={onView}
            aria-label="View customer"
          >
            <Eye />
          </Button>

          <Button
            size="icon-sm"
            variant="ghost"
            title="Edit customer"
            onClick={() => onEdit(customer)}
            aria-label="Edit customer"
          >
            <Pencil />
          </Button>

          <Button
            size="icon-sm"
            variant="ghost"
            title="Delete customer"
            onClick={() => onDelete(customer.id)}
            aria-label="Delete customer"
          >
            <Trash2 />
          </Button>
        </div>
      </td>
    </tr>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm font-medium">{label}</p>
      <p className="text-sm text-muted-foreground">{value}</p>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label>
        {label}
        {required ? " *" : ""}
      </Label>

      <Input
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

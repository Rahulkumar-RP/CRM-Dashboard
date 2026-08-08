"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
  Pencil,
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Label } from "@/components/ui/label";

type SortKey = "name" | "email" | "lastContactDate";

const PAGE_SIZES = [10, 25, 50];

export default function CustomerTable() {
  const { data, isLoading, isError } = useCustomers();

  const updateCustomer = useUpdateCustomer();
  const deleteCustomer = useDeleteCustomer();

  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortAsc, setSortAsc] = useState(true);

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

  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const customers = data ?? [];

  const companies = useMemo(() => {
    return [...new Set(customers.map((customer) => customer.company))].sort();
  }, [customers]);

  const statuses = ["active", "inactive", "prospect"];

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

      return matchesSearch && matchesStatus && matchesCompany;
    });

    return [...filtered].sort((a, b) => {
      const first = a[sortKey].toLowerCase();
      const second = b[sortKey].toLowerCase();

      const result = first.localeCompare(second);

      return sortAsc ? result : -result;
    });
  }, [
    customers,
    search,
    selectedStatuses,
    selectedCompanies,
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

  const activeFilterCount = selectedStatuses.length + selectedCompanies.length;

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
    setPage(1);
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

  function handleEditSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!editingCustomer) {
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
        },
      },
    );
  }

  function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this customer?",
    );

    if (!confirmed) {
      return;
    }

    deleteCustomer.mutate(id);
  }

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
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search name, email or company..."
            className="pl-9"
          />
        </div>

        {/* Status Filter */}
        <Popover>
          <PopoverTrigger className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-background px-3 text-sm font-medium hover:bg-muted">
            Status
            {selectedStatuses.length > 0 && (
              <Badge className="ml-2">{selectedStatuses.length}</Badge>
            )}
          </PopoverTrigger>

          <PopoverContent className="w-52">
            <div className="space-y-3">
              <p className="font-medium">Filter by status</p>

              {statuses.map((status) => (
                <label
                  key={status}
                  className="flex cursor-pointer items-center gap-2"
                >
                  <Checkbox
                    checked={selectedStatuses.includes(status)}
                    onCheckedChange={() => toggleStatus(status)}
                  />

                  <span className="capitalize">{status}</span>
                </label>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        {/* Company Filter */}
        <Popover>
          <PopoverTrigger className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-background px-3 text-sm font-medium hover:bg-muted">
            Company
            {selectedCompanies.length > 0 && (
              <Badge className="ml-2">{selectedCompanies.length}</Badge>
            )}
          </PopoverTrigger>

          <PopoverContent className="w-64">
            <div className="space-y-3">
              <p className="font-medium">Filter by company</p>

              {companies.map((company) => (
                <label
                  key={company}
                  className="flex cursor-pointer items-center gap-2"
                >
                  <Checkbox
                    checked={selectedCompanies.includes(company)}
                    onCheckedChange={() => toggleCompany(company)}
                  />

                  <span>{company}</span>
                </label>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        {/* Clear Filters */}
        {activeFilterCount > 0 && (
          <Button variant="ghost" onClick={clearFilters}>
            <SlidersHorizontal className="mr-2 h-4 w-4" />
            Clear filters
          </Button>
        )}
      </div>

      {/* Active Filters */}
      {(activeFilterCount > 0 || search) && (
        <div className="text-sm text-muted-foreground">
          {activeFilterCount > 0 && (
            <span>
              {activeFilterCount} filter
              {activeFilterCount > 1 ? "s" : ""} applied
              {" · "}
            </span>
          )}
          Showing {filteredCustomers.length} customers
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort("name")}
                  className="flex items-center gap-1 font-medium"
                >
                  Name
                  {sortKey === "name" &&
                    (sortAsc ? (
                      <ArrowUp className="h-4 w-4" />
                    ) : (
                      <ArrowDown className="h-4 w-4" />
                    ))}
                </button>
              </th>

              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort("email")}
                  className="flex items-center gap-1 font-medium"
                >
                  Email
                  {sortKey === "email" &&
                    (sortAsc ? (
                      <ArrowUp className="h-4 w-4" />
                    ) : (
                      <ArrowDown className="h-4 w-4" />
                    ))}
                </button>
              </th>

              <th className="px-4 py-3 text-left">Phone</th>

              <th className="px-4 py-3 text-left">Company</th>

              <th className="px-4 py-3 text-left">Status</th>

              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort("lastContactDate")}
                  className="flex items-center gap-1 font-medium"
                >
                  Last Contact
                  {sortKey === "lastContactDate" &&
                    (sortAsc ? (
                      <ArrowUp className="h-4 w-4" />
                    ) : (
                      <ArrowDown className="h-4 w-4" />
                    ))}
                </button>
              </th>

              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>

          <tbody>
            {paginatedCustomers.map((customer) => (
              <CustomerRow
                key={customer.id}
                customer={customer}
                onEdit={startEditing}
                onDelete={handleDelete}
              />
            ))}

            {paginatedCustomers.length === 0 && (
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
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Showing{" "}
          {filteredCustomers.length === 0
            ? 0
            : (currentPage - 1) * pageSize + 1}{" "}
          to {Math.min(currentPage * pageSize, filteredCustomers.length)} of{" "}
          {filteredCustomers.length}
        </p>

        <div className="flex items-center gap-2">
          {/* Page Size */}
          <div className="flex items-center gap-2 text-sm">
            <span>Rows:</span>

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
          </div>

          {/* Previous */}
          <Button
            size="icon"
            variant="outline"
            disabled={currentPage === 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <span className="text-sm">
            Page {currentPage} of {totalPages}
          </span>

          {/* Next */}
          <Button
            size="icon"
            variant="outline"
            disabled={currentPage === totalPages}
            onClick={() =>
              setPage((current) => Math.min(totalPages, current + 1))
            }
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Edit Customer Dialog */}
      <Dialog
        open={editingCustomer !== null}
        onOpenChange={(open) => {
          if (!open) {
            setEditingCustomer(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Customer</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Name *</Label>

                <Input
                  id="edit-name"
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      name: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-email">Email *</Label>

                <Input
                  id="edit-email"
                  type="email"
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      email: e.target.value,
                    })
                  }
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone *</Label>

                <Input
                  id="edit-phone"
                  value={editForm.phone}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      phone: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-company">Company *</Label>

                <Input
                  id="edit-company"
                  value={editForm.company}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      company: e.target.value,
                    })
                  }
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-status">Status</Label>

              <select
                id="edit-status"
                value={editForm.status}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    status: e.target.value as Customer["status"],
                  })
                }
                className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="prospect">Prospect</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-lastContactDate">Last Contact Date</Label>

              <Input
                id="edit-lastContactDate"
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
              <Label htmlFor="edit-notes">Notes</Label>

              <textarea
                id="edit-notes"
                value={editForm.notes}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    notes: e.target.value,
                  })
                }
                className="min-h-20 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none"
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

function CustomerRow({
  customer,
  onEdit,
  onDelete,
}: {
  customer: Customer;
  onEdit: (customer: Customer) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <tr className="border-b last:border-0 hover:bg-muted/30">
      <td className="px-4 py-3 font-medium">{customer.name}</td>

      <td className="px-4 py-3">{customer.email}</td>

      <td className="px-4 py-3">{customer.phone}</td>

      <td className="px-4 py-3">{customer.company}</td>

      <td className="px-4 py-3">
        <Badge variant="secondary">{customer.status}</Badge>
      </td>

      <td className="px-4 py-3">{customer.lastContactDate}</td>

      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <Button
            size="icon-sm"
            variant="ghost"
            title="Edit customer"
            onClick={() => onEdit(customer)}
          >
            <Pencil />
          </Button>

          <Button
            size="icon-sm"
            variant="ghost"
            title="Delete customer"
            onClick={() => onDelete(customer.id)}
          >
            <Trash2 />
          </Button>
        </div>
      </td>
    </tr>
  );
}

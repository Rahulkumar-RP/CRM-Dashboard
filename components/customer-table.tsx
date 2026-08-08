"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
} from "lucide-react";

import { useCustomers } from "@/hooks/use-customers";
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

type SortKey = "name" | "email" | "lastContactDate";

const PAGE_SIZES = [10, 25, 50];

export default function CustomerTable() {
  const { data, isLoading, isError } = useCustomers();

  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortAsc, setSortAsc] = useState(true);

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
            </tr>
          </thead>

          <tbody>
            {paginatedCustomers.map((customer) => (
              <CustomerRow key={customer.id} customer={customer} />
            ))}

            {paginatedCustomers.length === 0 && (
              <tr>
                <td
                  colSpan={6}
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
    </div>
  );
}

function CustomerRow({ customer }: { customer: Customer }) {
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
    </tr>
  );
}

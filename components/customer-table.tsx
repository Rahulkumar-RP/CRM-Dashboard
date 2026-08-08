"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Search } from "lucide-react";

import { useCustomers } from "@/hooks/use-customers";
import type { Customer } from "@/types/customer";

import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

type SortKey = "name" | "email" | "lastContactDate";

export default function CustomerTable() {
  const { data, isLoading, isError } = useCustomers();

  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortAsc, setSortAsc] = useState(true);

  const customers = data ?? [];

  const filteredCustomers = useMemo(() => {
    const searchTerm = search.toLowerCase().trim();

    const filtered = customers.filter((customer) =>
      [customer.name, customer.email, customer.company].some((value) =>
        value.toLowerCase().includes(searchTerm),
      ),
    );

    return [...filtered].sort((a, b) => {
      const first = a[sortKey].toLowerCase();
      const second = b[sortKey].toLowerCase();

      const result = first.localeCompare(second);

      return sortAsc ? result : -result;
    });
  }, [customers, search, sortKey, sortAsc]);

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortAsc((current) => !current);
      return;
    }

    setSortKey(key);
    setSortAsc(true);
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
      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, email or company..."
          className="pl-9"
        />
      </div>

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
            {filteredCustomers.map((customer) => (
              <CustomerRow key={customer.id} customer={customer} />
            ))}

            {filteredCustomers.length === 0 && (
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

      <p className="text-sm text-muted-foreground">
        Showing {filteredCustomers.length} of {customers.length} customers
      </p>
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

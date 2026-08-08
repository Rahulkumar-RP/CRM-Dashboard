"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import CustomerTable from "@/components/customer-table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useCreateCustomer } from "@/hooks/use-customers";
import type { Customer, CustomerStatus } from "@/types/customer";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  company: "",
  status: "prospect" as CustomerStatus,
  lastContactDate: "",
  notes: "",
};

export default function Home() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const createCustomer = useCreateCustomer();

  function updateField(field: keyof typeof emptyForm, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.name || !form.email || !form.phone || !form.company) {
      return;
    }

    const newCustomer: Customer = {
      id: crypto.randomUUID(),
      name: form.name,
      email: form.email,
      phone: form.phone,
      company: form.company,
      status: form.status,
      lastContactDate:
        form.lastContactDate || new Date().toISOString().slice(0, 10),
      notes: form.notes,
      createdAt: new Date().toISOString(),
    };

    createCustomer.mutate(newCustomer, {
      onSuccess: () => {
        setForm(emptyForm);
        setOpen(false);
      },
    });
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b">
        <div className="flex h-16 items-center justify-between px-6">
          <div>
            <h1 className="text-xl font-semibold">CRM Dashboard</h1>

            <p className="text-sm text-muted-foreground">
              Manage your customers
            </p>
          </div>

          <Button onClick={() => setOpen(true)}>Add Customer</Button>
        </div>
      </header>

      <section className="space-y-6 p-6">
        <div>
          <h2 className="text-2xl font-semibold">Customers</h2>

          <p className="text-sm text-muted-foreground">
            Search, sort and manage your customer list.
          </p>
        </div>

        <CustomerTable />
      </section>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Customer</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>

                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="John Doe"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>

                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="john@example.com"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>

                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  placeholder="+1 555-1234"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="company">Company *</Label>

                <Input
                  id="company"
                  value={form.company}
                  onChange={(e) => updateField("company", e.target.value)}
                  placeholder="Acme Corp"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>

              <select
                id="status"
                value={form.status}
                onChange={(e) => updateField("status", e.target.value)}
                className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                <option value="active">Active</option>

                <option value="inactive">Inactive</option>

                <option value="prospect">Prospect</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="lastContactDate">Last Contact Date</Label>

              <Input
                id="lastContactDate"
                type="date"
                value={form.lastContactDate}
                onChange={(e) => updateField("lastContactDate", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>

              <textarea
                id="notes"
                value={form.notes}
                onChange={(e) => updateField("notes", e.target.value)}
                placeholder="Additional notes..."
                className="min-h-20 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>

              <Button type="submit" disabled={createCustomer.isPending}>
                {createCustomer.isPending ? "Adding..." : "Add Customer"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}

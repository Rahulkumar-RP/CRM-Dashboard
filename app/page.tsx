import { Button } from "@/components/ui/button";
import CustomerTable from "@/components/customer-table";

export default function Home() {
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

          <Button>Add Customer</Button>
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
    </main>
  );
}

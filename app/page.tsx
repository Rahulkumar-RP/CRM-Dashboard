import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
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

      {/* Main content */}
      <section className="p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold">Customers</h2>

          <p className="text-sm text-muted-foreground">
            View and manage your customer list.
          </p>
        </div>

        {/* Temporary content */}
        <div className="rounded-lg border p-10 text-center">
          <h3 className="text-lg font-medium">
            Customer list will appear here
          </h3>

          <p className="mt-2 text-sm text-muted-foreground">
            We will build the customer table in the next step.
          </p>
        </div>
      </section>
    </main>
  );
}

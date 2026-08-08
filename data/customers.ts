import type { Customer } from "@/types/customer"

const names = [
  "Alice Green",
  "Bob Ross",
  "Charlie Davis",
  "David Wilson",
  "Emma Brown",
  "Frank Miller",
  "Grace Taylor",
  "Henry Anderson",
  "Ivy Thomas",
  "Jack Jackson",
]

const companies = [
  "Acme Corp",
  "Globex",
  "Stark Industries",
  "Innovatech",
  "Wayne Enterprises",
]

const statuses = [
  "active",
  "inactive",
  "prospect",
] as const

export const customers: Customer[] = Array.from(
  { length: 50 },
  (_, index) => {
    const name = names[index % names.length]

    return {
      id: String(index + 1),
      name,
      email: `${name
        .toLowerCase()
        .replace(" ", ".")}@example.com`,
      phone: `+1 555-${String(
        1000 + index
      ).padStart(4, "0")}`,
      company: companies[index % companies.length],
      status: statuses[index % statuses.length],
      lastContactDate: `2026-07-${String(
        (index % 28) + 1
      ).padStart(2, "0")}`,
      notes: `Notes for ${name}.`,
      createdAt: `2026-01-${String(
        (index % 28) + 1
      ).padStart(2, "0")}`,
    }
  }
)
import type { Customer } from "@/types/customer"
import { customers as initialCustomers } from "@/data/customers"

const STORAGE_KEY = "crm-customers"

export function getCustomers(): Customer[] {
  if (typeof window === "undefined") {
    return initialCustomers
  }

  const storedCustomers = localStorage.getItem(STORAGE_KEY)

  if (!storedCustomers) {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(initialCustomers)
    )

    return initialCustomers
  }

  return JSON.parse(storedCustomers)
}

export function saveCustomers(
  customers: Customer[]
) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(customers)
  )
}
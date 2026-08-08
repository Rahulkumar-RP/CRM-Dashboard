import type { Customer } from "@/types/customer"
import {
  getCustomers,
  saveCustomers,
} from "@/lib/storage"

const delay = (ms = 200) =>
  new Promise((resolve) => setTimeout(resolve, ms))

export async function fetchCustomers() {
  await delay()

  return getCustomers()
}

export async function getCustomer(
  id: string
) {
  await delay()

  const customers = getCustomers()

  return customers.find(
    (customer) => customer.id === id
  ) ?? null
}

export async function createCustomer(
  customer: Customer
) {
  await delay()

  const customers = getCustomers()

  const updatedCustomers = [
    ...customers,
    customer,
  ]

  saveCustomers(updatedCustomers)

  return customer
}

export async function updateCustomer(
  id: string,
  data: Partial<Customer>
) {
  await delay()

  const customers = getCustomers()

  const updatedCustomers = customers.map(
    (customer) =>
      customer.id === id
        ? { ...customer, ...data }
        : customer
  )

  saveCustomers(updatedCustomers)

  return updatedCustomers.find(
    (customer) => customer.id === id
  ) ?? null
}

export async function deleteCustomer(
  id: string
) {
  await delay()

  const customers = getCustomers()

  const updatedCustomers = customers.filter(
    (customer) => customer.id !== id
  )

  saveCustomers(updatedCustomers)

  return true
}
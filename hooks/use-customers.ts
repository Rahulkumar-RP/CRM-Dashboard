"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  fetchCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from "@/lib/api";

import type { Customer } from "@/types/customer";

const CUSTOMER_KEY = ["customers"];

export function useCustomers() {
  return useQuery({
    queryKey: CUSTOMER_KEY,
    queryFn: fetchCustomers,
  });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (customer: Customer) =>
      createCustomer(customer),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CUSTOMER_KEY,
      });
    },
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<Customer>;
    }) => updateCustomer(id, data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CUSTOMER_KEY,
      });
    },
  });
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      deleteCustomer(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CUSTOMER_KEY,
      });
    },
  });
}
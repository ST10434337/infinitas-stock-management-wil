import { useQuery } from "@tanstack/react-query";
import { executeQuery, queryRef } from "firebase/data-connect";
import { dataConnect } from "../../firebase/firebase";

export interface InventoryLookupOption {
  id: string;
  name: string;
  description?: string | null;
}

interface ManufacturerLookupOption extends InventoryLookupOption {
  country?: string | null;
}

interface SupplierLookupOption extends InventoryLookupOption {
  email?: string | null;
  phone?: string | null;
  currency?: string | null;
  manufacturer?: {
    id: string;
    name: string;
  } | null;
}

export function useInventoryLookups() {
  const manufacturers = useQuery({
    queryKey: ["manufacturers"],
    queryFn: async () => {
      const result = await executeQuery(
        queryRef(dataConnect, "ListManufacturers")
      );
      return (result.data as { manufacturers: ManufacturerLookupOption[] })
        .manufacturers;
    },
  });

  const suppliers = useQuery({
    queryKey: ["suppliers"],
    queryFn: async () => {
      const result = await executeQuery(queryRef(dataConnect, "ListSuppliers"));
      return (result.data as { suppliers: SupplierLookupOption[] }).suppliers;
    },
  });

  const locations = useQuery({
    queryKey: ["inventoryLocations"],
    queryFn: async () => {
      const result = await executeQuery(
        queryRef(dataConnect, "ListInventoryLocations")
      );
      return (result.data as { inventoryLocations: InventoryLookupOption[] })
        .inventoryLocations;
    },
  });

  return { manufacturers, suppliers, locations };
}

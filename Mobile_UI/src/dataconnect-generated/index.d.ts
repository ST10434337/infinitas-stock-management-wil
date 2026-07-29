import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, DataConnectSettings } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;
export const dataConnectSettings: DataConnectSettings;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface AuditLog_Key {
  id: UUIDString;
  __typename?: 'AuditLog_Key';
}

export interface BarcodeScan_Key {
  id: UUIDString;
  __typename?: 'BarcodeScan_Key';
}

export interface ExchangeRate_Key {
  id: UUIDString;
  __typename?: 'ExchangeRate_Key';
}

export interface GetProductByGtinData {
  products: ({
    id: UUIDString;
    name: string;
    sku: string;
    gtin?: string | null;
    nappiCode?: string | null;
    category?: string | null;
    unit?: string | null;
    manufacturer: {
      id: UUIDString;
      name: string;
    } & Manufacturer_Key;
  } & Product_Key)[];
}

export interface GetProductByGtinVariables {
  gtin: string;
}

export interface Hospital_Key {
  id: UUIDString;
  __typename?: 'Hospital_Key';
}

export interface InventoryLocation_Key {
  id: UUIDString;
  __typename?: 'InventoryLocation_Key';
}

export interface Inventory_Key {
  batchId: UUIDString;
  locationId: UUIDString;
  __typename?: 'Inventory_Key';
}

export interface Invoice_Key {
  id: UUIDString;
  __typename?: 'Invoice_Key';
}

export interface ListInventoryData {
  inventories: ({
    batch: {
      product: {
        manufacturer: {
          name: string;
          country?: string | null;
          email?: string | null;
          phone?: string | null;
          createdAt: TimestampString;
          updatedAt: TimestampString;
        };
        sku: string;
        nappiCode?: string | null;
        name: string;
        description?: string | null;
        unit?: string | null;
        minimumStock?: number | null;
        active: boolean;
        createdAt: TimestampString;
        updatedAt: TimestampString;
      };
      supplier: {
        manufacturer?: {
          name: string;
          country?: string | null;
          email?: string | null;
          phone?: string | null;
          createdAt: TimestampString;
          updatedAt: TimestampString;
        };
        name: string;
        currency?: string | null;
        email?: string | null;
        phone?: string | null;
        createdAt: TimestampString;
        updatedAt: TimestampString;
      };
      exchangeRate?: {
        currency: string;
        rate: number;
        effectiveDate: DateString;
      };
      batchNumber: string;
      status: BatchStatus;
      manufactureDate?: DateString | null;
      expiryDate?: DateString | null;
      quantityReceived: number;
      purchasePrice: number;
      courierCost?: number | null;
      bankFee?: number | null;
      landedCost?: number | null;
      receivedDate: DateString;
      createdAt: TimestampString;
      updatedAt: TimestampString;
    };
    location: {
      name: string;
      description?: string | null;
    };
    quantity: number;
  })[];
}

export interface Manufacturer_Key {
  id: UUIDString;
  __typename?: 'Manufacturer_Key';
}

export interface OrderItem_Key {
  orderId: UUIDString;
  batchId: UUIDString;
  __typename?: 'OrderItem_Key';
}

export interface Order_Key {
  id: UUIDString;
  __typename?: 'Order_Key';
}

export interface ProductBatch_Key {
  id: UUIDString;
  __typename?: 'ProductBatch_Key';
}

export interface Product_Key {
  id: UUIDString;
  __typename?: 'Product_Key';
}

export interface QuoteItem_Key {
  quoteId: UUIDString;
  productId: UUIDString;
  __typename?: 'QuoteItem_Key';
}

export interface Quote_Key {
  id: UUIDString;
  __typename?: 'Quote_Key';
}

export interface Shipment_Key {
  id: UUIDString;
  __typename?: 'Shipment_Key';
}

export interface StockMovement_Key {
  id: UUIDString;
  __typename?: 'StockMovement_Key';
}

export interface Supplier_Key {
  id: UUIDString;
  __typename?: 'Supplier_Key';
}

export interface User_Key {
  id: string;
  __typename?: 'User_Key';
}

interface ListInventoryRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListInventoryData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListInventoryData, undefined>;
  operationName: string;
}
export const listInventoryRef: ListInventoryRef;

export function listInventory(options?: ExecuteQueryOptions): QueryPromise<ListInventoryData, undefined>;
export function listInventory(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListInventoryData, undefined>;

interface GetProductByGtinRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetProductByGtinVariables): QueryRef<GetProductByGtinData, GetProductByGtinVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetProductByGtinVariables): QueryRef<GetProductByGtinData, GetProductByGtinVariables>;
  operationName: string;
}
export const getProductByGtinRef: GetProductByGtinRef;

export function getProductByGtin(vars: GetProductByGtinVariables, options?: ExecuteQueryOptions): QueryPromise<GetProductByGtinData, GetProductByGtinVariables>;
export function getProductByGtin(dc: DataConnect, vars: GetProductByGtinVariables, options?: ExecuteQueryOptions): QueryPromise<GetProductByGtinData, GetProductByGtinVariables>;


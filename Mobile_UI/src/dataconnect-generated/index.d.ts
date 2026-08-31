import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, MutationRef, MutationPromise, DataConnectSettings } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;
export const dataConnectSettings: DataConnectSettings;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;


export enum BatchStatus {
  AVAILABLE = "AVAILABLE",
  RESERVED = "RESERVED",
  DISPATCHED = "DISPATCHED",
  EXPIRED = "EXPIRED",
  RECALLED = "RECALLED",
};

export enum InvoiceStatus {
  DRAFT = "DRAFT",
  PENDING = "PENDING",
  PAID = "PAID",
  OVERDUE = "OVERDUE",
  CANCELLED = "CANCELLED",
};

export enum OrderStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  SHIPPED = "SHIPPED",
  DELIVERED = "DELIVERED",
  CANCELLED = "CANCELLED",
};

export enum QuoteStatus {
  DRAFT = "DRAFT",
  SENT = "SENT",
  ACCEPTED = "ACCEPTED",
  REJECTED = "REJECTED",
};

export enum ShipmentStatus {
  PREPARING = "PREPARING",
  IN_TRANSIT = "IN_TRANSIT",
  DELIVERED = "DELIVERED",
  DELAYED = "DELAYED",
  CANCELLED = "CANCELLED",
};

export enum UserRole {
  ADMIN = "ADMIN",
  MANAGER = "MANAGER",
  SALES_REP = "SALES_REP",
  INVENTORY_CLERK = "INVENTORY_CLERK",
  SUPPLIER_COORDINATOR = "SUPPLIER_COORDINATOR",
};



export interface AuditLog_Key {
  id: UUIDString;
  __typename?: 'AuditLog_Key';
}

export interface BarcodeScan_Key {
  id: UUIDString;
  __typename?: 'BarcodeScan_Key';
}

export interface CreateInventoryData {
  inventory_insert: Inventory_Key;
}

export interface CreateInventoryVariables {
  batchId: UUIDString;
  locationId: UUIDString;
  quantity: number;
}

export interface CreateInvoiceData {
  invoice_insert: Invoice_Key;
}

export interface CreateInvoiceVariables {
  invoiceNumber: string;
  hospitalId: UUIDString;
  createdById: string;
  status: InvoiceStatus;
  subtotal: number;
  tax: number;
  total: number;
}

export interface CreateManufacturerData {
  manufacturer_insert: Manufacturer_Key;
}

export interface CreateManufacturerVariables {
  name: string;
  country?: string | null;
  email?: string | null;
  phone?: string | null;
}

export interface CreateOrderData {
  order_insert: Order_Key;
}

export interface CreateOrderVariables {
  hospitalId: UUIDString;
  createdById: string;
  orderNumber: string;
  subtotal: number;
  tax: number;
  total: number;
}

export interface CreateProductBatchData {
  productBatch_insert: ProductBatch_Key;
}

export interface CreateProductBatchVariables {
  productId: UUIDString;
  supplierId: UUIDString;
  batchNumber: string;
  quantityReceived: number;
  purchasePrice: number;
  status: BatchStatus;
}

export interface CreateProductData {
  product_insert: Product_Key;
}

export interface CreateProductVariables {
  name: string;
  sku: string;
  manufacturerId: UUIDString;
  category?: string | null;
  nappiCode?: string | null;
  minimumStock?: number | null;
}

export interface CreateQuoteData {
  quote_insert: Quote_Key;
}

export interface CreateQuoteVariables {
  hospitalId: UUIDString;
  createdById: string;
  status: QuoteStatus;
  subtotal: number;
  tax: number;
  total: number;
}

export interface ExchangeRate_Key {
  id: UUIDString;
  __typename?: 'ExchangeRate_Key';
}

export interface GetCurrentUserData {
  users: ({
    id: string;
    firstName: string;
    lastName: string;
    username?: string | null;
    email: string;
    role: UserRole;
    active: boolean;
    createdAt: TimestampString;
    updatedAt: TimestampString;
  } & User_Key)[];
}

export interface GetOrderFormDataData {
  hospitals: ({
    id: UUIDString;
    name: string;
  } & Hospital_Key)[];
  products: ({
    id: UUIDString;
    name: string;
    nappiCode?: string | null;
    unit?: string | null;
    productBatches: ({
      id: UUIDString;
      batchNumber: string;
      lotNumber?: string | null;
      purchasePrice: number;
      landedCost?: number | null;
      status: BatchStatus;
      inventory: ({
        quantity: number;
        location: {
          id: UUIDString;
          name: string;
        } & InventoryLocation_Key;
      })[];
    } & ProductBatch_Key)[];
  } & Product_Key)[];
}

export interface GetProductByBarcodeData {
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
    productBatches: ({
      id: UUIDString;
      batchNumber: string;
      lotNumber?: string | null;
      status: BatchStatus;
      expiryDate?: DateString | null;
      inventory: ({
        quantity: number;
        location: {
          id: UUIDString;
          name: string;
        } & InventoryLocation_Key;
      })[];
    } & ProductBatch_Key)[];
  } & Product_Key)[];
}

export interface GetProductByBarcodeVariables {
  barcode: string;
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
    productBatches: ({
      id: UUIDString;
      batchNumber: string;
      lotNumber?: string | null;
      status: BatchStatus;
      expiryDate?: DateString | null;
      inventory: ({
        quantity: number;
        location: {
          id: UUIDString;
          name: string;
        } & InventoryLocation_Key;
      })[];
    } & ProductBatch_Key)[];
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

export interface ListHospitalsData {
  hospitals: ({
    id: UUIDString;
    customerCode: string;
    name: string;
    address?: string | null;
    phone?: string | null;
    email?: string | null;
  } & Hospital_Key)[];
}

export interface ListInventoryData {
  inventories: ({
    batch: {
      product: {
        id: UUIDString;
        category?: string | null;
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
      } & Product_Key;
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

export interface ListInvoicesData {
  invoices: ({
    id: UUIDString;
    invoiceNumber: string;
    status: InvoiceStatus;
    total: number;
    createdAt: TimestampString;
    dueDate?: DateString | null;
    hospital: {
      name: string;
    };
  } & Invoice_Key)[];
}

export interface ListManufacturersData {
  manufacturers: ({
    id: UUIDString;
    name: string;
    country?: string | null;
  } & Manufacturer_Key)[];
}

export interface ListOrdersData {
  orders: ({
    id: UUIDString;
    orderNumber: string;
    status: OrderStatus;
    contactPerson?: string | null;
    salesRep?: string | null;
    warehouse?: string | null;
    deliveryDate?: DateString | null;
    subtotal: number;
    tax: number;
    total: number;
    notes?: string | null;
    createdAt: TimestampString;
    hospital: {
      name: string;
    };
    createdBy: {
      firstName: string;
      lastName: string;
    };
  } & Order_Key)[];
}

export interface ListProductsData {
  products: ({
    id: UUIDString;
    name: string;
    sku: string;
    gtin?: string | null;
    nappiCode?: string | null;
    category?: string | null;
    unit?: string | null;
    manufacturerReference?: string | null;
    description?: string | null;
    imageUrl?: string | null;
    minimumStock?: number | null;
    active: boolean;
    createdAt: TimestampString;
    manufacturer: {
      name: string;
      country?: string | null;
      email?: string | null;
      phone?: string | null;
      createdAt: TimestampString;
      updatedAt: TimestampString;
    };
    productBatches: ({
      id: UUIDString;
      batchNumber: string;
      lotNumber?: string | null;
      status: BatchStatus;
      serialNumber?: string | null;
      manufactureDate?: DateString | null;
      expiryDate?: DateString | null;
      quantityReceived: number;
      purchasePrice: number;
      landedCost?: number | null;
      receivedDate: DateString;
      supplier: {
        id: UUIDString;
        name: string;
      } & Supplier_Key;
      inventory: ({
        quantity: number;
        location: {
          id: UUIDString;
          name: string;
        } & InventoryLocation_Key;
      })[];
    } & ProductBatch_Key)[];
  } & Product_Key)[];
}

export interface ListQuotesData {
  quotes: ({
    id: UUIDString;
    status: QuoteStatus;
    subtotal: number;
    tax: number;
    total: number;
    createdAt: TimestampString;
    updatedAt: TimestampString;
    hospital: {
      name: string;
    };
    createdBy: {
      firstName: string;
      lastName: string;
    };
  } & Quote_Key)[];
}

export interface ListShipmentsData {
  shipments: ({
    id: UUIDString;
    shipmentNumber: string;
    carrier: string;
    status: ShipmentStatus;
    estimatedDelivery?: DateString | null;
    hospital: {
      name: string;
    };
  } & Shipment_Key)[];
}

export interface ListUsersData {
  users: ({
    id: string;
    firstName: string;
    lastName: string;
    username?: string | null;
    email: string;
    role: UserRole;
    active: boolean;
    createdAt: TimestampString;
    updatedAt: TimestampString;
  } & User_Key)[];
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

export interface SearchProductTraceabilityData {
  productBatches: ({
    id: UUIDString;
    batchNumber: string;
    lotNumber?: string | null;
    status: BatchStatus;
    expiryDate?: DateString | null;
    product: {
      name: string;
      nappiCode?: string | null;
    };
    supplier: {
      name: string;
    };
  } & ProductBatch_Key)[];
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

export interface UpdateInvoiceData {
  invoice_update?: Invoice_Key | null;
}

export interface UpdateInvoiceVariables {
  id: UUIDString;
  status: InvoiceStatus;
}

export interface UpdateOrderData {
  order_update?: Order_Key | null;
}

export interface UpdateOrderStatusData {
  order_update?: Order_Key | null;
}

export interface UpdateOrderStatusVariables {
  id: UUIDString;
  status: OrderStatus;
}

export interface UpdateOrderVariables {
  id: UUIDString;
  subtotal: number;
  tax: number;
  total: number;
}

export interface UpdateQuoteData {
  quote_update?: Quote_Key | null;
}

export interface UpdateQuoteVariables {
  id: UUIDString;
  status: QuoteStatus;
}

export interface UpdateUserData {
  user_update?: User_Key | null;
}

export interface UpdateUserRoleData {
  user_update?: User_Key | null;
}

export interface UpdateUserRoleVariables {
  id: string;
  role: UserRole;
}

export interface UpdateUserStatusData {
  user_update?: User_Key | null;
}

export interface UpdateUserStatusVariables {
  id: string;
  active: boolean;
}

export interface UpdateUserVariables {
  id: string;
  firstName: string;
  lastName: string;
  username?: string | null;
  email: string;
}

export interface UpsertInvoiceData {
  invoice_upsert: Invoice_Key;
}

export interface UpsertInvoiceVariables {
  id: UUIDString;
  invoiceNumber: string;
  hospitalId: UUIDString;
  createdById: string;
  status: InvoiceStatus;
  subtotal: number;
  tax: number;
  total: number;
}

export interface UpsertQuoteData {
  quote_upsert: Quote_Key;
}

export interface UpsertQuoteVariables {
  id: UUIDString;
  hospitalId: UUIDString;
  createdById: string;
  status: QuoteStatus;
  subtotal: number;
  tax: number;
  total: number;
}

export interface User_Key {
  id: string;
  __typename?: 'User_Key';
}

interface ListHospitalsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListHospitalsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListHospitalsData, undefined>;
  operationName: string;
}
export const listHospitalsRef: ListHospitalsRef;

export function listHospitals(options?: ExecuteQueryOptions): QueryPromise<ListHospitalsData, undefined>;
export function listHospitals(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListHospitalsData, undefined>;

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

interface ListInvoicesRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListInvoicesData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListInvoicesData, undefined>;
  operationName: string;
}
export const listInvoicesRef: ListInvoicesRef;

export function listInvoices(options?: ExecuteQueryOptions): QueryPromise<ListInvoicesData, undefined>;
export function listInvoices(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListInvoicesData, undefined>;

interface ListManufacturersRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListManufacturersData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListManufacturersData, undefined>;
  operationName: string;
}
export const listManufacturersRef: ListManufacturersRef;

export function listManufacturers(options?: ExecuteQueryOptions): QueryPromise<ListManufacturersData, undefined>;
export function listManufacturers(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListManufacturersData, undefined>;

interface ListOrdersRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListOrdersData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListOrdersData, undefined>;
  operationName: string;
}
export const listOrdersRef: ListOrdersRef;

export function listOrders(options?: ExecuteQueryOptions): QueryPromise<ListOrdersData, undefined>;
export function listOrders(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListOrdersData, undefined>;

interface GetOrderFormDataRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetOrderFormDataData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetOrderFormDataData, undefined>;
  operationName: string;
}
export const getOrderFormDataRef: GetOrderFormDataRef;

export function getOrderFormData(options?: ExecuteQueryOptions): QueryPromise<GetOrderFormDataData, undefined>;
export function getOrderFormData(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetOrderFormDataData, undefined>;

interface ListQuotesRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListQuotesData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListQuotesData, undefined>;
  operationName: string;
}
export const listQuotesRef: ListQuotesRef;

export function listQuotes(options?: ExecuteQueryOptions): QueryPromise<ListQuotesData, undefined>;
export function listQuotes(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListQuotesData, undefined>;

interface ListShipmentsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListShipmentsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListShipmentsData, undefined>;
  operationName: string;
}
export const listShipmentsRef: ListShipmentsRef;

export function listShipments(options?: ExecuteQueryOptions): QueryPromise<ListShipmentsData, undefined>;
export function listShipments(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListShipmentsData, undefined>;

interface SearchProductTraceabilityRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<SearchProductTraceabilityData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<SearchProductTraceabilityData, undefined>;
  operationName: string;
}
export const searchProductTraceabilityRef: SearchProductTraceabilityRef;

export function searchProductTraceability(options?: ExecuteQueryOptions): QueryPromise<SearchProductTraceabilityData, undefined>;
export function searchProductTraceability(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<SearchProductTraceabilityData, undefined>;

interface GetCurrentUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetCurrentUserData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetCurrentUserData, undefined>;
  operationName: string;
}
export const getCurrentUserRef: GetCurrentUserRef;

export function getCurrentUser(options?: ExecuteQueryOptions): QueryPromise<GetCurrentUserData, undefined>;
export function getCurrentUser(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetCurrentUserData, undefined>;

interface ListUsersRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListUsersData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListUsersData, undefined>;
  operationName: string;
}
export const listUsersRef: ListUsersRef;

export function listUsers(options?: ExecuteQueryOptions): QueryPromise<ListUsersData, undefined>;
export function listUsers(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListUsersData, undefined>;

interface UpdateUserStatusRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateUserStatusVariables): MutationRef<UpdateUserStatusData, UpdateUserStatusVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateUserStatusVariables): MutationRef<UpdateUserStatusData, UpdateUserStatusVariables>;
  operationName: string;
}
export const updateUserStatusRef: UpdateUserStatusRef;

export function updateUserStatus(vars: UpdateUserStatusVariables): MutationPromise<UpdateUserStatusData, UpdateUserStatusVariables>;
export function updateUserStatus(dc: DataConnect, vars: UpdateUserStatusVariables): MutationPromise<UpdateUserStatusData, UpdateUserStatusVariables>;

interface UpdateUserRoleRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateUserRoleVariables): MutationRef<UpdateUserRoleData, UpdateUserRoleVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateUserRoleVariables): MutationRef<UpdateUserRoleData, UpdateUserRoleVariables>;
  operationName: string;
}
export const updateUserRoleRef: UpdateUserRoleRef;

export function updateUserRole(vars: UpdateUserRoleVariables): MutationPromise<UpdateUserRoleData, UpdateUserRoleVariables>;
export function updateUserRole(dc: DataConnect, vars: UpdateUserRoleVariables): MutationPromise<UpdateUserRoleData, UpdateUserRoleVariables>;

interface UpdateUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateUserVariables): MutationRef<UpdateUserData, UpdateUserVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateUserVariables): MutationRef<UpdateUserData, UpdateUserVariables>;
  operationName: string;
}
export const updateUserRef: UpdateUserRef;

export function updateUser(vars: UpdateUserVariables): MutationPromise<UpdateUserData, UpdateUserVariables>;
export function updateUser(dc: DataConnect, vars: UpdateUserVariables): MutationPromise<UpdateUserData, UpdateUserVariables>;

interface CreateManufacturerRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateManufacturerVariables): MutationRef<CreateManufacturerData, CreateManufacturerVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateManufacturerVariables): MutationRef<CreateManufacturerData, CreateManufacturerVariables>;
  operationName: string;
}
export const createManufacturerRef: CreateManufacturerRef;

export function createManufacturer(vars: CreateManufacturerVariables): MutationPromise<CreateManufacturerData, CreateManufacturerVariables>;
export function createManufacturer(dc: DataConnect, vars: CreateManufacturerVariables): MutationPromise<CreateManufacturerData, CreateManufacturerVariables>;

interface CreateProductRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateProductVariables): MutationRef<CreateProductData, CreateProductVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateProductVariables): MutationRef<CreateProductData, CreateProductVariables>;
  operationName: string;
}
export const createProductRef: CreateProductRef;

export function createProduct(vars: CreateProductVariables): MutationPromise<CreateProductData, CreateProductVariables>;
export function createProduct(dc: DataConnect, vars: CreateProductVariables): MutationPromise<CreateProductData, CreateProductVariables>;

interface CreateProductBatchRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateProductBatchVariables): MutationRef<CreateProductBatchData, CreateProductBatchVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateProductBatchVariables): MutationRef<CreateProductBatchData, CreateProductBatchVariables>;
  operationName: string;
}
export const createProductBatchRef: CreateProductBatchRef;

export function createProductBatch(vars: CreateProductBatchVariables): MutationPromise<CreateProductBatchData, CreateProductBatchVariables>;
export function createProductBatch(dc: DataConnect, vars: CreateProductBatchVariables): MutationPromise<CreateProductBatchData, CreateProductBatchVariables>;

interface CreateInventoryRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateInventoryVariables): MutationRef<CreateInventoryData, CreateInventoryVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateInventoryVariables): MutationRef<CreateInventoryData, CreateInventoryVariables>;
  operationName: string;
}
export const createInventoryRef: CreateInventoryRef;

export function createInventory(vars: CreateInventoryVariables): MutationPromise<CreateInventoryData, CreateInventoryVariables>;
export function createInventory(dc: DataConnect, vars: CreateInventoryVariables): MutationPromise<CreateInventoryData, CreateInventoryVariables>;

interface UpsertInvoiceRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpsertInvoiceVariables): MutationRef<UpsertInvoiceData, UpsertInvoiceVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpsertInvoiceVariables): MutationRef<UpsertInvoiceData, UpsertInvoiceVariables>;
  operationName: string;
}
export const upsertInvoiceRef: UpsertInvoiceRef;

export function upsertInvoice(vars: UpsertInvoiceVariables): MutationPromise<UpsertInvoiceData, UpsertInvoiceVariables>;
export function upsertInvoice(dc: DataConnect, vars: UpsertInvoiceVariables): MutationPromise<UpsertInvoiceData, UpsertInvoiceVariables>;

interface CreateInvoiceRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateInvoiceVariables): MutationRef<CreateInvoiceData, CreateInvoiceVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateInvoiceVariables): MutationRef<CreateInvoiceData, CreateInvoiceVariables>;
  operationName: string;
}
export const createInvoiceRef: CreateInvoiceRef;

export function createInvoice(vars: CreateInvoiceVariables): MutationPromise<CreateInvoiceData, CreateInvoiceVariables>;
export function createInvoice(dc: DataConnect, vars: CreateInvoiceVariables): MutationPromise<CreateInvoiceData, CreateInvoiceVariables>;

interface UpdateInvoiceRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateInvoiceVariables): MutationRef<UpdateInvoiceData, UpdateInvoiceVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateInvoiceVariables): MutationRef<UpdateInvoiceData, UpdateInvoiceVariables>;
  operationName: string;
}
export const updateInvoiceRef: UpdateInvoiceRef;

export function updateInvoice(vars: UpdateInvoiceVariables): MutationPromise<UpdateInvoiceData, UpdateInvoiceVariables>;
export function updateInvoice(dc: DataConnect, vars: UpdateInvoiceVariables): MutationPromise<UpdateInvoiceData, UpdateInvoiceVariables>;

interface CreateOrderRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateOrderVariables): MutationRef<CreateOrderData, CreateOrderVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateOrderVariables): MutationRef<CreateOrderData, CreateOrderVariables>;
  operationName: string;
}
export const createOrderRef: CreateOrderRef;

export function createOrder(vars: CreateOrderVariables): MutationPromise<CreateOrderData, CreateOrderVariables>;
export function createOrder(dc: DataConnect, vars: CreateOrderVariables): MutationPromise<CreateOrderData, CreateOrderVariables>;

interface UpdateOrderStatusRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateOrderStatusVariables): MutationRef<UpdateOrderStatusData, UpdateOrderStatusVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateOrderStatusVariables): MutationRef<UpdateOrderStatusData, UpdateOrderStatusVariables>;
  operationName: string;
}
export const updateOrderStatusRef: UpdateOrderStatusRef;

export function updateOrderStatus(vars: UpdateOrderStatusVariables): MutationPromise<UpdateOrderStatusData, UpdateOrderStatusVariables>;
export function updateOrderStatus(dc: DataConnect, vars: UpdateOrderStatusVariables): MutationPromise<UpdateOrderStatusData, UpdateOrderStatusVariables>;

interface UpdateOrderRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateOrderVariables): MutationRef<UpdateOrderData, UpdateOrderVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateOrderVariables): MutationRef<UpdateOrderData, UpdateOrderVariables>;
  operationName: string;
}
export const updateOrderRef: UpdateOrderRef;

export function updateOrder(vars: UpdateOrderVariables): MutationPromise<UpdateOrderData, UpdateOrderVariables>;
export function updateOrder(dc: DataConnect, vars: UpdateOrderVariables): MutationPromise<UpdateOrderData, UpdateOrderVariables>;

interface UpsertQuoteRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpsertQuoteVariables): MutationRef<UpsertQuoteData, UpsertQuoteVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpsertQuoteVariables): MutationRef<UpsertQuoteData, UpsertQuoteVariables>;
  operationName: string;
}
export const upsertQuoteRef: UpsertQuoteRef;

export function upsertQuote(vars: UpsertQuoteVariables): MutationPromise<UpsertQuoteData, UpsertQuoteVariables>;
export function upsertQuote(dc: DataConnect, vars: UpsertQuoteVariables): MutationPromise<UpsertQuoteData, UpsertQuoteVariables>;

interface CreateQuoteRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateQuoteVariables): MutationRef<CreateQuoteData, CreateQuoteVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateQuoteVariables): MutationRef<CreateQuoteData, CreateQuoteVariables>;
  operationName: string;
}
export const createQuoteRef: CreateQuoteRef;

export function createQuote(vars: CreateQuoteVariables): MutationPromise<CreateQuoteData, CreateQuoteVariables>;
export function createQuote(dc: DataConnect, vars: CreateQuoteVariables): MutationPromise<CreateQuoteData, CreateQuoteVariables>;

interface UpdateQuoteRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateQuoteVariables): MutationRef<UpdateQuoteData, UpdateQuoteVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateQuoteVariables): MutationRef<UpdateQuoteData, UpdateQuoteVariables>;
  operationName: string;
}
export const updateQuoteRef: UpdateQuoteRef;

export function updateQuote(vars: UpdateQuoteVariables): MutationPromise<UpdateQuoteData, UpdateQuoteVariables>;
export function updateQuote(dc: DataConnect, vars: UpdateQuoteVariables): MutationPromise<UpdateQuoteData, UpdateQuoteVariables>;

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

interface ListProductsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListProductsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListProductsData, undefined>;
  operationName: string;
}
export const listProductsRef: ListProductsRef;

export function listProducts(options?: ExecuteQueryOptions): QueryPromise<ListProductsData, undefined>;
export function listProducts(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListProductsData, undefined>;

interface GetProductByBarcodeRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetProductByBarcodeVariables): QueryRef<GetProductByBarcodeData, GetProductByBarcodeVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetProductByBarcodeVariables): QueryRef<GetProductByBarcodeData, GetProductByBarcodeVariables>;
  operationName: string;
}
export const getProductByBarcodeRef: GetProductByBarcodeRef;

export function getProductByBarcode(vars: GetProductByBarcodeVariables, options?: ExecuteQueryOptions): QueryPromise<GetProductByBarcodeData, GetProductByBarcodeVariables>;
export function getProductByBarcode(dc: DataConnect, vars: GetProductByBarcodeVariables, options?: ExecuteQueryOptions): QueryPromise<GetProductByBarcodeData, GetProductByBarcodeVariables>;


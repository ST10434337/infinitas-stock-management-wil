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

export enum EntityType {
  PRODUCT = "PRODUCT",
  PRODUCT_BATCH = "PRODUCT_BATCH",
  INVENTORY = "INVENTORY",
  ORDER = "ORDER",
  QUOTE = "QUOTE",
  USER = "USER",
  HOSPITAL = "HOSPITAL",
  SUPPLIER = "SUPPLIER",
  MANUFACTURER = "MANUFACTURER",
  BARCODE_SCAN = "BARCODE_SCAN",
  INVOICE = "INVOICE",
  SHIPMENT = "SHIPMENT",
};

export enum InvoiceStatus {
  DRAFT = "DRAFT",
  PENDING = "PENDING",
  PAID = "PAID",
  OVERDUE = "OVERDUE",
  CANCELLED = "CANCELLED",
};

export enum MovementType {
  INTAKE = "INTAKE",
  ADJUSTMENT = "ADJUSTMENT",
  SHIPMENT = "SHIPMENT",
  RETURN = "RETURN",
  EXPIRED = "EXPIRED",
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

export interface CreateAuditLogData {
  auditLog_insert: AuditLog_Key;
}

export interface CreateAuditLogVariables {
  entity: EntityType;
  entityId?: UUIDString | null;
  action: string;
  details?: string | null;
}

export interface CreateBarcodeScanData {
  barcodeScan_insert: BarcodeScan_Key;
}

export interface CreateBarcodeScanVariables {
  batchId?: UUIDString | null;
  rawBarcode?: string;
  gtin?: string | null;
  batchNumber?: string | null;
  serialNumber?: string | null;
  lotNumber?: string | null;
  scanner?: string | null;
  deviceName?: string | null;
  successful?: boolean | null;
}

export interface CreateCapturedInventoryReceiptData {
  product_insert: Product_Key;
  productBatch_insert: ProductBatch_Key;
  inventory_insert: Inventory_Key;
  stockMovement_insert: StockMovement_Key;
  auditLog_insert: AuditLog_Key;
  barcodeScan_updateMany: number;
}

export interface CreateCapturedInventoryReceiptVariables {
  name: string;
  sku: string;
  manufacturerId: UUIDString;
  gtin: string;
  manufacturerReference?: string | null;
  category?: string | null;
  supplierId: UUIDString;
  locationId: UUIDString;
  batchNumber: string;
  serialNumber?: string | null;
  manufactureDate?: DateString | null;
  expiryDate?: DateString | null;
  quantityReceived: number;
  purchasePrice: number;
  scanIds: UUIDString[];
}

export interface CreateFullInventoryRecordData {
  productBatch_insert: ProductBatch_Key;
}

export interface CreateFullInventoryRecordVariables {
  productId: UUIDString;
  supplierId: UUIDString;
  batchNumber: string;
  quantityReceived: number;
  purchasePrice: number;
  landedCost?: number | null;
  status: BatchStatus;
  manufactureDate?: DateString | null;
  expiryDate?: DateString | null;
  locationId: UUIDString;
  inventoryQuantity: number;
}

export interface CreateHospitalRecordData {
  hospital_insert: Hospital_Key;
}

export interface CreateHospitalRecordVariables {
  customerCode: string;
  name: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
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

export interface CreateInvoiceItemData {
  invoiceItem_insert: InvoiceItem_Key;
}

export interface CreateInvoiceItemVariables {
  invoiceId: UUIDString;
  productId: UUIDString;
  quantity: number;
  unitPrice: number;
}

export interface CreateInvoiceVariables {
  invoiceNumber: string;
  hospitalId: UUIDString;
  orderId?: UUIDString | null;
  status: InvoiceStatus;
  dueDate?: DateString | null;
  subtotal: number;
  tax: number;
  total: number;
}

export interface CreateLocationRecordData {
  inventoryLocation_insert: InventoryLocation_Key;
}

export interface CreateLocationRecordVariables {
  name: string;
  description?: string | null;
}

export interface CreateManufacturerData {
  manufacturer_insert: Manufacturer_Key;
}

export interface CreateManufacturerRecordData {
  manufacturer_insert: Manufacturer_Key;
}

export interface CreateManufacturerRecordVariables {
  name: string;
  country?: string | null;
  email?: string | null;
  phone?: string | null;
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

export interface CreateOrderItemData {
  orderItem_insert: OrderItem_Key;
}

export interface CreateOrderItemVariables {
  orderId: UUIDString;
  batchId: UUIDString;
  quantity: number;
  unitPrice: number;
}

export interface CreateOrderVariables {
  hospitalId: UUIDString;
  orderNumber: string;
  subtotal: number;
  tax: number;
  total: number;
  salesRep?: string | null;
  salesRepUserId?: string | null;
  deliveryDate?: DateString | null;
  notes?: string | null;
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
  landedCost?: number | null;
  status: BatchStatus;
  manufactureDate?: DateString | null;
  expiryDate?: DateString | null;
}

export interface CreateProductData {
  product_insert: Product_Key;
}

export interface CreateProductVariables {
  name: string;
  sku: string;
  manufacturerId: UUIDString;
  gtin?: string | null;
  nappiCode?: string | null;
  description?: string | null;
  category?: string | null;
  unit?: string | null;
  landedCost?: number | null;
  minimumStock?: number | null;
}

export interface CreateProductWithInventoryData {
  product_insert: Product_Key;
  productBatch_insert: ProductBatch_Key;
  inventory_insert: Inventory_Key;
}

export interface CreateProductWithInventoryVariables {
  name: string;
  sku: string;
  manufacturerId: UUIDString;
  gtin?: string | null;
  nappiCode?: string | null;
  description?: string | null;
  category?: string | null;
  unit?: string | null;
  minimumStock?: number | null;
  supplierId: UUIDString;
  batchNumber: string;
  serialNumber?: string | null;
  quantityReceived: number;
  purchasePrice: number;
  expiryDate?: DateString | null;
  locationId: UUIDString;
}

export interface CreateQuoteData {
  quote_insert: Quote_Key;
}

export interface CreateQuoteItemData {
  quoteItem_insert: QuoteItem_Key;
}

export interface CreateQuoteItemVariables {
  quoteId: UUIDString;
  productId: UUIDString;
  quantity: number;
  unitPrice: number;
}

export interface CreateQuoteVariables {
  quoteNumber?: string | null;
  hospitalId: UUIDString;
  status: QuoteStatus;
  subtotal: number;
  tax: number;
  total: number;
}

export interface CreateSupplierRecordData {
  supplier_insert: Supplier_Key;
}

export interface CreateSupplierRecordVariables {
  name: string;
  manufacturerId?: UUIDString | null;
  email?: string | null;
  phone?: string | null;
  currency?: string | null;
}

export interface CreateUserData {
  user_insert: User_Key;
}

export interface CreateUserVariables {
  id: string;
  firstName: string;
  lastName: string;
  username?: string | null;
  email: string;
  role: UserRole;
}

export interface DeleteDraftInvoiceData {
  invoiceItem_deleteMany: number;
  invoice_deleteMany: number;
}

export interface DeleteDraftInvoiceVariables {
  id: UUIDString;
}

export interface DeleteDraftQuoteData {
  quoteItem_deleteMany: number;
  quote_deleteMany: number;
}

export interface DeleteDraftQuoteVariables {
  id: UUIDString;
}

export interface DeleteHospitalRecordData {
  hospital_delete?: Hospital_Key | null;
}

export interface DeleteHospitalRecordVariables {
  id: UUIDString;
}

export interface DeleteLocationRecordData {
  inventoryLocation_delete?: InventoryLocation_Key | null;
}

export interface DeleteLocationRecordVariables {
  id: UUIDString;
}

export interface DeleteManufacturerRecordData {
  manufacturer_delete?: Manufacturer_Key | null;
}

export interface DeleteManufacturerRecordVariables {
  id: UUIDString;
}

export interface DeleteSupplierRecordData {
  supplier_delete?: Supplier_Key | null;
}

export interface DeleteSupplierRecordVariables {
  id: UUIDString;
}

export interface DeleteUserRecordData {
  user_delete?: User_Key | null;
}

export interface DeleteUserRecordVariables {
  id: string;
}

export interface ExchangeRate_Key {
  id: UUIDString;
  __typename?: 'ExchangeRate_Key';
}

export interface FindCaptureDuplicatesData {
  gtinMatches: ({
    id: UUIDString;
    name: string;
    sku: string;
    gtin?: string | null;
  } & Product_Key)[];
  skuMatches: ({
    id: UUIDString;
    name: string;
    sku: string;
  } & Product_Key)[];
  serialMatches: ({
    id: UUIDString;
    batchNumber: string;
    serialNumber?: string | null;
    product: {
      id: UUIDString;
      name: string;
      sku: string;
    } & Product_Key;
  } & ProductBatch_Key)[];
}

export interface FindCaptureDuplicatesVariables {
  gtins: string[];
  skus: string[];
  serialNumbers: string[];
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

export interface GetInvoiceByIdData {
  invoice?: {
    id: UUIDString;
    invoiceNumber: string;
    status: InvoiceStatus;
    subtotal: number;
    tax: number;
    total: number;
    createdAt: TimestampString;
    dueDate?: DateString | null;
    hospital: {
      id: UUIDString;
      name: string;
    } & Hospital_Key;
    order?: {
      id: UUIDString;
      orderNumber: string;
      items: ({
        quantity: number;
        batch: {
          id: UUIDString;
          serialNumber?: string | null;
          expiryDate?: DateString | null;
          product: {
            id: UUIDString;
          } & Product_Key;
        } & ProductBatch_Key;
      })[];
    } & Order_Key;
    createdBy: {
      id: string;
      firstName: string;
      lastName: string;
    } & User_Key;
    items: ({
      product: {
        id: UUIDString;
        name: string;
        sku: string;
        nappiCode?: string | null;
      } & Product_Key;
      quantity: number;
      unitPrice: number;
    })[];
  } & Invoice_Key;
}

export interface GetInvoiceByIdVariables {
  id: UUIDString;
}

export interface GetInvoiceByNumberData {
  invoices: ({
    id: UUIDString;
    invoiceNumber: string;
  } & Invoice_Key)[];
}

export interface GetInvoiceByNumberVariables {
  invoiceNumber: string;
}

export interface GetInvoiceFormDataData {
  hospitals: ({
    id: UUIDString;
    name: string;
    customerCode: string;
  } & Hospital_Key)[];
  orders: ({
    id: UUIDString;
    orderNumber: string;
    status: OrderStatus;
    total: number;
    hospital: {
      id: UUIDString;
      name: string;
    } & Hospital_Key;
  } & Order_Key)[];
  products: ({
    id: UUIDString;
    name: string;
    sku: string;
    nappiCode?: string | null;
    unit?: string | null;
    landedCost?: number | null;
  } & Product_Key)[];
}

export interface GetOrderByIdData {
  order?: {
    id: UUIDString;
    orderNumber: string;
    status: OrderStatus;
    createdAt: TimestampString;
    deliveryDate?: DateString | null;
    salesRep?: string | null;
    notes?: string | null;
    subtotal: number;
    tax: number;
    total: number;
    hospital: {
      id: UUIDString;
      name: string;
    } & Hospital_Key;
    createdBy: {
      id: string;
      firstName: string;
      lastName: string;
    } & User_Key;
    salesRepUser?: {
      id: string;
      firstName: string;
      lastName: string;
    } & User_Key;
    items: ({
      quantity: number;
      unitPrice: number;
      batch: {
        id: UUIDString;
        serialNumber?: string | null;
        expiryDate?: DateString | null;
        product: {
          id: UUIDString;
          name: string;
          sku: string;
          nappiCode?: string | null;
        } & Product_Key;
      } & ProductBatch_Key;
    })[];
  } & Order_Key;
}

export interface GetOrderByIdVariables {
  id: UUIDString;
}

export interface GetOrderByOrderNumberData {
  orders: ({
    id: UUIDString;
    orderNumber: string;
    status: OrderStatus;
    subtotal: number;
    tax: number;
    total: number;
    createdAt: TimestampString;
    hospital: {
      id: UUIDString;
      name: string;
    } & Hospital_Key;
  } & Order_Key)[];
}

export interface GetOrderByOrderNumberVariables {
  orderNumber: string;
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

export interface GetProductByBarcodeData {
  products: ({
    id: UUIDString;
    name: string;
    sku: string;
    gtin?: string | null;
    nappiCode?: string | null;
    description?: string | null;
    category?: string | null;
    unit?: string | null;
    landedCost?: number | null;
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
    description?: string | null;
    category?: string | null;
    unit?: string | null;
    landedCost?: number | null;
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

export interface GetProductByNappiData {
  products: ({
    id: UUIDString;
    name: string;
    sku: string;
    gtin?: string | null;
    nappiCode?: string | null;
    description?: string | null;
    category?: string | null;
    unit?: string | null;
    landedCost?: number | null;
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

export interface GetProductByNappiVariables {
  nappiCode: string;
}

export interface GetProductBySkuData {
  products: ({
    id: UUIDString;
    name: string;
    sku: string;
    gtin?: string | null;
    nappiCode?: string | null;
    description?: string | null;
    category?: string | null;
    unit?: string | null;
    landedCost?: number | null;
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

export interface GetProductBySkuVariables {
  sku: string;
}

export interface GetQuoteByIdData {
  quote?: {
    id: UUIDString;
    quoteNumber?: string | null;
    status: QuoteStatus;
    subtotal: number;
    tax: number;
    total: number;
    createdAt: TimestampString;
    updatedAt: TimestampString;
    hospital: {
      id: UUIDString;
      name: string;
    } & Hospital_Key;
    createdBy: {
      id: string;
      firstName: string;
      lastName: string;
    } & User_Key;
    items: ({
      product: {
        id: UUIDString;
        name: string;
        sku: string;
        nappiCode?: string | null;
      } & Product_Key;
      quantity: number;
      unitPrice: number;
    })[];
  } & Quote_Key;
}

export interface GetQuoteByIdVariables {
  id: UUIDString;
}

export interface GetQuoteByNumberData {
  quotes: ({
    id: UUIDString;
    quoteNumber?: string | null;
  } & Quote_Key)[];
}

export interface GetQuoteByNumberVariables {
  quoteNumber: string;
}

export interface GetQuoteFormDataData {
  hospitals: ({
    id: UUIDString;
    name: string;
    customerCode: string;
  } & Hospital_Key)[];
  products: ({
    id: UUIDString;
    name: string;
    sku: string;
    nappiCode?: string | null;
    unit?: string | null;
    landedCost?: number | null;
    productBatches: ({
      landedCost?: number | null;
      purchasePrice: number;
      supplier: {
        currency?: string | null;
      };
    })[];
  } & Product_Key)[];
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

export interface InvoiceItem_Key {
  invoiceId: UUIDString;
  productId: UUIDString;
  __typename?: 'InvoiceItem_Key';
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
      id: UUIDString;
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
        gtin?: string | null;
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
    } & ProductBatch_Key;
    location: {
      id: UUIDString;
      name: string;
      description?: string | null;
    } & InventoryLocation_Key;
    quantity: number;
  })[];
}

export interface ListInventoryLocationsData {
  inventoryLocations: ({
    id: UUIDString;
    name: string;
    description?: string | null;
  } & InventoryLocation_Key)[];
}

export interface ListInvoicesData {
  invoices: ({
    id: UUIDString;
    invoiceNumber: string;
    status: InvoiceStatus;
    subtotal: number;
    tax: number;
    total: number;
    createdAt: TimestampString;
    dueDate?: DateString | null;
    hospital: {
      id: UUIDString;
      name: string;
    } & Hospital_Key;
    order?: {
      id: UUIDString;
      orderNumber: string;
    } & Order_Key;
    createdBy: {
      id: string;
      firstName: string;
      lastName: string;
    } & User_Key;
    items: ({
      product: {
        id: UUIDString;
        name: string;
        sku: string;
      } & Product_Key;
      quantity: number;
      unitPrice: number;
    })[];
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
      id: UUIDString;
      name: string;
    } & Hospital_Key;
    createdBy: {
      id: string;
      firstName: string;
      lastName: string;
    } & User_Key;
    salesRepUser?: {
      id: string;
      firstName: string;
      lastName: string;
    } & User_Key;
    items: ({
      quantity: number;
    })[];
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
    landedCost?: number | null;
    manufacturerReference?: string | null;
    description?: string | null;
    imageUrl?: string | null;
    minimumStock?: number | null;
    active: boolean;
    createdAt: TimestampString;
    manufacturer: {
      id: UUIDString;
      name: string;
      country?: string | null;
      email?: string | null;
      phone?: string | null;
      createdAt: TimestampString;
      updatedAt: TimestampString;
    } & Manufacturer_Key;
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
    quoteNumber?: string | null;
    status: QuoteStatus;
    subtotal: number;
    tax: number;
    total: number;
    createdAt: TimestampString;
    updatedAt: TimestampString;
    hospital: {
      id: UUIDString;
      name: string;
    } & Hospital_Key;
    createdBy: {
      id: string;
      firstName: string;
      lastName: string;
    } & User_Key;
    items: ({
      product: {
        id: UUIDString;
        name: string;
        sku: string;
      } & Product_Key;
      quantity: number;
      unitPrice: number;
    })[];
  } & Quote_Key)[];
}

export interface ListSalesRepsData {
  users: ({
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    username?: string | null;
    active: boolean;
  } & User_Key)[];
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

export interface ListSuppliersData {
  suppliers: ({
    id: UUIDString;
    name: string;
    email?: string | null;
    phone?: string | null;
    currency?: string | null;
    manufacturer?: {
      id: UUIDString;
      name: string;
    } & Manufacturer_Key;
  } & Supplier_Key)[];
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

export interface RecordCaptureScanData {
  barcodeScan_upsert: BarcodeScan_Key;
}

export interface RecordCaptureScanVariables {
  id: UUIDString;
  captureSessionId: UUIDString;
  rawBarcode: string;
  rawValue?: string | null;
  symbology?: string | null;
  successful: boolean;
  parseError?: string | null;
  gtin?: string | null;
  batchNumber?: string | null;
  lotNumber?: string | null;
  serialNumber?: string | null;
  deviceName?: string | null;
}

export interface RecordStockMovementData {
  stockMovement_insert: StockMovement_Key;
}

export interface RecordStockMovementVariables {
  batchId: UUIDString;
  locationId?: UUIDString | null;
  movementType: MovementType;
  quantity: number;
  notes?: string | null;
}

export interface SearchProductTraceabilityData {
  productBatches: ({
    id: UUIDString;
    batchNumber: string;
    lotNumber?: string | null;
    serialNumber?: string | null;
    status: BatchStatus;
    expiryDate?: DateString | null;
    product: {
      id: UUIDString;
      name: string;
      gtin?: string | null;
      nappiCode?: string | null;
    } & Product_Key;
    supplier: {
      id: UUIDString;
      name: string;
    } & Supplier_Key;
    stockMovements: ({
      movementType: MovementType;
      quantity: number;
      createdAt: TimestampString;
      order?: {
        id: UUIDString;
        orderNumber: string;
        status: OrderStatus;
        createdAt: TimestampString;
        hospital: {
          id: UUIDString;
          name: string;
          customerCode: string;
        } & Hospital_Key;
        shipments: ({
          shipmentNumber: string;
          carrier: string;
          trackingNumber?: string | null;
          status: ShipmentStatus;
          hospital: {
            id: UUIDString;
            name: string;
          } & Hospital_Key;
        })[];
      } & Order_Key;
    })[];
    stockMovents: ({
      id: UUIDString;
      movementType: MovementType;
      quantity: number;
      createdAt: TimestampString;
      order?: {
        id: UUIDString;
        orderNumber: string;
        status: OrderStatus;
        createdAt: TimestampString;
        hospital: {
          id: UUIDString;
          name: string;
          customerCode: string;
        } & Hospital_Key;
        shipments: ({
          shipmentNumber: string;
          carrier: string;
          trackingNumber?: string | null;
          status: ShipmentStatus;
          hospital: {
            id: UUIDString;
            name: string;
          } & Hospital_Key;
        })[];
      } & Order_Key;
    } & StockMovement_Key)[];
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

export interface TakeStockForOrderData {
  inventory_updateMany: number;
  stockMovement_insert: StockMovement_Key;
}

export interface TakeStockForOrderVariables {
  batchId: UUIDString;
  locationId: UUIDString;
  quantity: number;
  notes?: string | null;
}

export interface UpdateInventoryItemData {
  product_update?: Product_Key | null;
  productBatch_update?: ProductBatch_Key | null;
  inventory_deleteMany: number;
  inventory_upsert: Inventory_Key;
  auditLog_insert: AuditLog_Key;
}

export interface UpdateInventoryItemVariables {
  productId: UUIDString;
  name: string;
  sku: string;
  manufacturerId: UUIDString;
  gtin?: string | null;
  nappiCode?: string | null;
  manufacturerReference?: string | null;
  description?: string | null;
  category?: string | null;
  unit?: string | null;
  minimumStock?: number | null;
  productLandedCost?: number | null;
  active: boolean;
  batchId: UUIDString;
  supplierId: UUIDString;
  batchNumber: string;
  lotNumber?: string | null;
  serialNumber?: string | null;
  status: BatchStatus;
  manufactureDate?: DateString | null;
  expiryDate?: DateString | null;
  receivedDate: DateString;
  quantityReceived: number;
  purchasePrice: number;
  batchLandedCost?: number | null;
  originalLocationId?: UUIDString | null;
  locationId: UUIDString;
  quantity: number;
  expectedQuantity: number;
}

export interface UpdateInventoryProductData {
  product_update?: Product_Key | null;
}

export interface UpdateInventoryProductVariables {
  productId: UUIDString;
  name: string;
  sku: string;
  manufacturerId: UUIDString;
  gtin?: string | null;
  nappiCode?: string | null;
  manufacturerReference?: string | null;
  description?: string | null;
  category?: string | null;
  unit?: string | null;
  minimumStock?: number | null;
  productLandedCost?: number | null;
  active: boolean;
}

export interface UpdateInventoryQuantityData {
  inventory_update?: Inventory_Key | null;
}

export interface UpdateInventoryQuantityVariables {
  batchId: UUIDString;
  locationId: UUIDString;
  quantity: number;
}

export interface UpdateInvoiceData {
  invoice_update?: Invoice_Key | null;
}

export interface UpdateInvoiceVariables {
  id: UUIDString;
  status?: InvoiceStatus | null;
  dueDate?: DateString | null;
  orderId?: UUIDString | null;
}

export interface UpdateOrderData {
  order_update?: Order_Key | null;
}

export interface UpdateOrderDetailsData {
  order_update?: Order_Key | null;
}

export interface UpdateOrderDetailsVariables {
  id: UUIDString;
  status: OrderStatus;
  salesRepUserId: string;
  salesRep?: string | null;
  deliveryDate?: DateString | null;
  notes?: string | null;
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
  orderId?: UUIDString | null;
  status: InvoiceStatus;
  dueDate?: DateString | null;
  subtotal: number;
  tax: number;
  total: number;
}

export interface UpsertQuoteData {
  quote_upsert: Quote_Key;
}

export interface UpsertQuoteVariables {
  id: UUIDString;
  quoteNumber?: string | null;
  hospitalId: UUIDString;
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

interface ListInventoryLocationsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListInventoryLocationsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListInventoryLocationsData, undefined>;
  operationName: string;
}
export const listInventoryLocationsRef: ListInventoryLocationsRef;

export function listInventoryLocations(options?: ExecuteQueryOptions): QueryPromise<ListInventoryLocationsData, undefined>;
export function listInventoryLocations(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListInventoryLocationsData, undefined>;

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

interface GetInvoiceFormDataRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetInvoiceFormDataData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetInvoiceFormDataData, undefined>;
  operationName: string;
}
export const getInvoiceFormDataRef: GetInvoiceFormDataRef;

export function getInvoiceFormData(options?: ExecuteQueryOptions): QueryPromise<GetInvoiceFormDataData, undefined>;
export function getInvoiceFormData(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetInvoiceFormDataData, undefined>;

interface GetInvoiceByNumberRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetInvoiceByNumberVariables): QueryRef<GetInvoiceByNumberData, GetInvoiceByNumberVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetInvoiceByNumberVariables): QueryRef<GetInvoiceByNumberData, GetInvoiceByNumberVariables>;
  operationName: string;
}
export const getInvoiceByNumberRef: GetInvoiceByNumberRef;

export function getInvoiceByNumber(vars: GetInvoiceByNumberVariables, options?: ExecuteQueryOptions): QueryPromise<GetInvoiceByNumberData, GetInvoiceByNumberVariables>;
export function getInvoiceByNumber(dc: DataConnect, vars: GetInvoiceByNumberVariables, options?: ExecuteQueryOptions): QueryPromise<GetInvoiceByNumberData, GetInvoiceByNumberVariables>;

interface GetInvoiceByIdRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetInvoiceByIdVariables): QueryRef<GetInvoiceByIdData, GetInvoiceByIdVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetInvoiceByIdVariables): QueryRef<GetInvoiceByIdData, GetInvoiceByIdVariables>;
  operationName: string;
}
export const getInvoiceByIdRef: GetInvoiceByIdRef;

export function getInvoiceById(vars: GetInvoiceByIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetInvoiceByIdData, GetInvoiceByIdVariables>;
export function getInvoiceById(dc: DataConnect, vars: GetInvoiceByIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetInvoiceByIdData, GetInvoiceByIdVariables>;

interface CreateManufacturerRecordRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateManufacturerRecordVariables): MutationRef<CreateManufacturerRecordData, CreateManufacturerRecordVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateManufacturerRecordVariables): MutationRef<CreateManufacturerRecordData, CreateManufacturerRecordVariables>;
  operationName: string;
}
export const createManufacturerRecordRef: CreateManufacturerRecordRef;

export function createManufacturerRecord(vars: CreateManufacturerRecordVariables): MutationPromise<CreateManufacturerRecordData, CreateManufacturerRecordVariables>;
export function createManufacturerRecord(dc: DataConnect, vars: CreateManufacturerRecordVariables): MutationPromise<CreateManufacturerRecordData, CreateManufacturerRecordVariables>;

interface DeleteManufacturerRecordRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteManufacturerRecordVariables): MutationRef<DeleteManufacturerRecordData, DeleteManufacturerRecordVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteManufacturerRecordVariables): MutationRef<DeleteManufacturerRecordData, DeleteManufacturerRecordVariables>;
  operationName: string;
}
export const deleteManufacturerRecordRef: DeleteManufacturerRecordRef;

export function deleteManufacturerRecord(vars: DeleteManufacturerRecordVariables): MutationPromise<DeleteManufacturerRecordData, DeleteManufacturerRecordVariables>;
export function deleteManufacturerRecord(dc: DataConnect, vars: DeleteManufacturerRecordVariables): MutationPromise<DeleteManufacturerRecordData, DeleteManufacturerRecordVariables>;

interface CreateSupplierRecordRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateSupplierRecordVariables): MutationRef<CreateSupplierRecordData, CreateSupplierRecordVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateSupplierRecordVariables): MutationRef<CreateSupplierRecordData, CreateSupplierRecordVariables>;
  operationName: string;
}
export const createSupplierRecordRef: CreateSupplierRecordRef;

export function createSupplierRecord(vars: CreateSupplierRecordVariables): MutationPromise<CreateSupplierRecordData, CreateSupplierRecordVariables>;
export function createSupplierRecord(dc: DataConnect, vars: CreateSupplierRecordVariables): MutationPromise<CreateSupplierRecordData, CreateSupplierRecordVariables>;

interface DeleteSupplierRecordRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteSupplierRecordVariables): MutationRef<DeleteSupplierRecordData, DeleteSupplierRecordVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteSupplierRecordVariables): MutationRef<DeleteSupplierRecordData, DeleteSupplierRecordVariables>;
  operationName: string;
}
export const deleteSupplierRecordRef: DeleteSupplierRecordRef;

export function deleteSupplierRecord(vars: DeleteSupplierRecordVariables): MutationPromise<DeleteSupplierRecordData, DeleteSupplierRecordVariables>;
export function deleteSupplierRecord(dc: DataConnect, vars: DeleteSupplierRecordVariables): MutationPromise<DeleteSupplierRecordData, DeleteSupplierRecordVariables>;

interface CreateLocationRecordRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateLocationRecordVariables): MutationRef<CreateLocationRecordData, CreateLocationRecordVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateLocationRecordVariables): MutationRef<CreateLocationRecordData, CreateLocationRecordVariables>;
  operationName: string;
}
export const createLocationRecordRef: CreateLocationRecordRef;

export function createLocationRecord(vars: CreateLocationRecordVariables): MutationPromise<CreateLocationRecordData, CreateLocationRecordVariables>;
export function createLocationRecord(dc: DataConnect, vars: CreateLocationRecordVariables): MutationPromise<CreateLocationRecordData, CreateLocationRecordVariables>;

interface DeleteLocationRecordRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteLocationRecordVariables): MutationRef<DeleteLocationRecordData, DeleteLocationRecordVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteLocationRecordVariables): MutationRef<DeleteLocationRecordData, DeleteLocationRecordVariables>;
  operationName: string;
}
export const deleteLocationRecordRef: DeleteLocationRecordRef;

export function deleteLocationRecord(vars: DeleteLocationRecordVariables): MutationPromise<DeleteLocationRecordData, DeleteLocationRecordVariables>;
export function deleteLocationRecord(dc: DataConnect, vars: DeleteLocationRecordVariables): MutationPromise<DeleteLocationRecordData, DeleteLocationRecordVariables>;

interface CreateHospitalRecordRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateHospitalRecordVariables): MutationRef<CreateHospitalRecordData, CreateHospitalRecordVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateHospitalRecordVariables): MutationRef<CreateHospitalRecordData, CreateHospitalRecordVariables>;
  operationName: string;
}
export const createHospitalRecordRef: CreateHospitalRecordRef;

export function createHospitalRecord(vars: CreateHospitalRecordVariables): MutationPromise<CreateHospitalRecordData, CreateHospitalRecordVariables>;
export function createHospitalRecord(dc: DataConnect, vars: CreateHospitalRecordVariables): MutationPromise<CreateHospitalRecordData, CreateHospitalRecordVariables>;

interface DeleteHospitalRecordRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteHospitalRecordVariables): MutationRef<DeleteHospitalRecordData, DeleteHospitalRecordVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteHospitalRecordVariables): MutationRef<DeleteHospitalRecordData, DeleteHospitalRecordVariables>;
  operationName: string;
}
export const deleteHospitalRecordRef: DeleteHospitalRecordRef;

export function deleteHospitalRecord(vars: DeleteHospitalRecordVariables): MutationPromise<DeleteHospitalRecordData, DeleteHospitalRecordVariables>;
export function deleteHospitalRecord(dc: DataConnect, vars: DeleteHospitalRecordVariables): MutationPromise<DeleteHospitalRecordData, DeleteHospitalRecordVariables>;

interface DeleteUserRecordRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteUserRecordVariables): MutationRef<DeleteUserRecordData, DeleteUserRecordVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteUserRecordVariables): MutationRef<DeleteUserRecordData, DeleteUserRecordVariables>;
  operationName: string;
}
export const deleteUserRecordRef: DeleteUserRecordRef;

export function deleteUserRecord(vars: DeleteUserRecordVariables): MutationPromise<DeleteUserRecordData, DeleteUserRecordVariables>;
export function deleteUserRecord(dc: DataConnect, vars: DeleteUserRecordVariables): MutationPromise<DeleteUserRecordData, DeleteUserRecordVariables>;

interface ListSalesRepsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListSalesRepsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListSalesRepsData, undefined>;
  operationName: string;
}
export const listSalesRepsRef: ListSalesRepsRef;

export function listSalesReps(options?: ExecuteQueryOptions): QueryPromise<ListSalesRepsData, undefined>;
export function listSalesReps(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListSalesRepsData, undefined>;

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

interface GetOrderByIdRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetOrderByIdVariables): QueryRef<GetOrderByIdData, GetOrderByIdVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetOrderByIdVariables): QueryRef<GetOrderByIdData, GetOrderByIdVariables>;
  operationName: string;
}
export const getOrderByIdRef: GetOrderByIdRef;

export function getOrderById(vars: GetOrderByIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetOrderByIdData, GetOrderByIdVariables>;
export function getOrderById(dc: DataConnect, vars: GetOrderByIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetOrderByIdData, GetOrderByIdVariables>;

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

interface GetOrderByOrderNumberRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetOrderByOrderNumberVariables): QueryRef<GetOrderByOrderNumberData, GetOrderByOrderNumberVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetOrderByOrderNumberVariables): QueryRef<GetOrderByOrderNumberData, GetOrderByOrderNumberVariables>;
  operationName: string;
}
export const getOrderByOrderNumberRef: GetOrderByOrderNumberRef;

export function getOrderByOrderNumber(vars: GetOrderByOrderNumberVariables, options?: ExecuteQueryOptions): QueryPromise<GetOrderByOrderNumberData, GetOrderByOrderNumberVariables>;
export function getOrderByOrderNumber(dc: DataConnect, vars: GetOrderByOrderNumberVariables, options?: ExecuteQueryOptions): QueryPromise<GetOrderByOrderNumberData, GetOrderByOrderNumberVariables>;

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

interface GetQuoteFormDataRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetQuoteFormDataData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetQuoteFormDataData, undefined>;
  operationName: string;
}
export const getQuoteFormDataRef: GetQuoteFormDataRef;

export function getQuoteFormData(options?: ExecuteQueryOptions): QueryPromise<GetQuoteFormDataData, undefined>;
export function getQuoteFormData(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetQuoteFormDataData, undefined>;

interface GetQuoteByIdRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetQuoteByIdVariables): QueryRef<GetQuoteByIdData, GetQuoteByIdVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetQuoteByIdVariables): QueryRef<GetQuoteByIdData, GetQuoteByIdVariables>;
  operationName: string;
}
export const getQuoteByIdRef: GetQuoteByIdRef;

export function getQuoteById(vars: GetQuoteByIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetQuoteByIdData, GetQuoteByIdVariables>;
export function getQuoteById(dc: DataConnect, vars: GetQuoteByIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetQuoteByIdData, GetQuoteByIdVariables>;

interface GetQuoteByNumberRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetQuoteByNumberVariables): QueryRef<GetQuoteByNumberData, GetQuoteByNumberVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetQuoteByNumberVariables): QueryRef<GetQuoteByNumberData, GetQuoteByNumberVariables>;
  operationName: string;
}
export const getQuoteByNumberRef: GetQuoteByNumberRef;

export function getQuoteByNumber(vars: GetQuoteByNumberVariables, options?: ExecuteQueryOptions): QueryPromise<GetQuoteByNumberData, GetQuoteByNumberVariables>;
export function getQuoteByNumber(dc: DataConnect, vars: GetQuoteByNumberVariables, options?: ExecuteQueryOptions): QueryPromise<GetQuoteByNumberData, GetQuoteByNumberVariables>;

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

interface ListSuppliersRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListSuppliersData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListSuppliersData, undefined>;
  operationName: string;
}
export const listSuppliersRef: ListSuppliersRef;

export function listSuppliers(options?: ExecuteQueryOptions): QueryPromise<ListSuppliersData, undefined>;
export function listSuppliers(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListSuppliersData, undefined>;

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

interface CreateUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateUserVariables): MutationRef<CreateUserData, CreateUserVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateUserVariables): MutationRef<CreateUserData, CreateUserVariables>;
  operationName: string;
}
export const createUserRef: CreateUserRef;

export function createUser(vars: CreateUserVariables): MutationPromise<CreateUserData, CreateUserVariables>;
export function createUser(dc: DataConnect, vars: CreateUserVariables): MutationPromise<CreateUserData, CreateUserVariables>;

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

interface CreateAuditLogRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateAuditLogVariables): MutationRef<CreateAuditLogData, CreateAuditLogVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateAuditLogVariables): MutationRef<CreateAuditLogData, CreateAuditLogVariables>;
  operationName: string;
}
export const createAuditLogRef: CreateAuditLogRef;

export function createAuditLog(vars: CreateAuditLogVariables): MutationPromise<CreateAuditLogData, CreateAuditLogVariables>;
export function createAuditLog(dc: DataConnect, vars: CreateAuditLogVariables): MutationPromise<CreateAuditLogData, CreateAuditLogVariables>;

interface CreateBarcodeScanRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: CreateBarcodeScanVariables): MutationRef<CreateBarcodeScanData, CreateBarcodeScanVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: CreateBarcodeScanVariables): MutationRef<CreateBarcodeScanData, CreateBarcodeScanVariables>;
  operationName: string;
}
export const createBarcodeScanRef: CreateBarcodeScanRef;

export function createBarcodeScan(vars?: CreateBarcodeScanVariables): MutationPromise<CreateBarcodeScanData, CreateBarcodeScanVariables>;
export function createBarcodeScan(dc: DataConnect, vars?: CreateBarcodeScanVariables): MutationPromise<CreateBarcodeScanData, CreateBarcodeScanVariables>;

interface RecordCaptureScanRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RecordCaptureScanVariables): MutationRef<RecordCaptureScanData, RecordCaptureScanVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RecordCaptureScanVariables): MutationRef<RecordCaptureScanData, RecordCaptureScanVariables>;
  operationName: string;
}
export const recordCaptureScanRef: RecordCaptureScanRef;

export function recordCaptureScan(vars: RecordCaptureScanVariables): MutationPromise<RecordCaptureScanData, RecordCaptureScanVariables>;
export function recordCaptureScan(dc: DataConnect, vars: RecordCaptureScanVariables): MutationPromise<RecordCaptureScanData, RecordCaptureScanVariables>;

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

interface CreateFullInventoryRecordRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateFullInventoryRecordVariables): MutationRef<CreateFullInventoryRecordData, CreateFullInventoryRecordVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateFullInventoryRecordVariables): MutationRef<CreateFullInventoryRecordData, CreateFullInventoryRecordVariables>;
  operationName: string;
}
export const createFullInventoryRecordRef: CreateFullInventoryRecordRef;

export function createFullInventoryRecord(vars: CreateFullInventoryRecordVariables): MutationPromise<CreateFullInventoryRecordData, CreateFullInventoryRecordVariables>;
export function createFullInventoryRecord(dc: DataConnect, vars: CreateFullInventoryRecordVariables): MutationPromise<CreateFullInventoryRecordData, CreateFullInventoryRecordVariables>;

interface CreateProductWithInventoryRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateProductWithInventoryVariables): MutationRef<CreateProductWithInventoryData, CreateProductWithInventoryVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateProductWithInventoryVariables): MutationRef<CreateProductWithInventoryData, CreateProductWithInventoryVariables>;
  operationName: string;
}
export const createProductWithInventoryRef: CreateProductWithInventoryRef;

export function createProductWithInventory(vars: CreateProductWithInventoryVariables): MutationPromise<CreateProductWithInventoryData, CreateProductWithInventoryVariables>;
export function createProductWithInventory(dc: DataConnect, vars: CreateProductWithInventoryVariables): MutationPromise<CreateProductWithInventoryData, CreateProductWithInventoryVariables>;

interface CreateCapturedInventoryReceiptRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateCapturedInventoryReceiptVariables): MutationRef<CreateCapturedInventoryReceiptData, CreateCapturedInventoryReceiptVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateCapturedInventoryReceiptVariables): MutationRef<CreateCapturedInventoryReceiptData, CreateCapturedInventoryReceiptVariables>;
  operationName: string;
}
export const createCapturedInventoryReceiptRef: CreateCapturedInventoryReceiptRef;

export function createCapturedInventoryReceipt(vars: CreateCapturedInventoryReceiptVariables): MutationPromise<CreateCapturedInventoryReceiptData, CreateCapturedInventoryReceiptVariables>;
export function createCapturedInventoryReceipt(dc: DataConnect, vars: CreateCapturedInventoryReceiptVariables): MutationPromise<CreateCapturedInventoryReceiptData, CreateCapturedInventoryReceiptVariables>;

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

interface UpdateInventoryProductRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateInventoryProductVariables): MutationRef<UpdateInventoryProductData, UpdateInventoryProductVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateInventoryProductVariables): MutationRef<UpdateInventoryProductData, UpdateInventoryProductVariables>;
  operationName: string;
}
export const updateInventoryProductRef: UpdateInventoryProductRef;

export function updateInventoryProduct(vars: UpdateInventoryProductVariables): MutationPromise<UpdateInventoryProductData, UpdateInventoryProductVariables>;
export function updateInventoryProduct(dc: DataConnect, vars: UpdateInventoryProductVariables): MutationPromise<UpdateInventoryProductData, UpdateInventoryProductVariables>;

interface UpdateInventoryItemRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateInventoryItemVariables): MutationRef<UpdateInventoryItemData, UpdateInventoryItemVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateInventoryItemVariables): MutationRef<UpdateInventoryItemData, UpdateInventoryItemVariables>;
  operationName: string;
}
export const updateInventoryItemRef: UpdateInventoryItemRef;

export function updateInventoryItem(vars: UpdateInventoryItemVariables): MutationPromise<UpdateInventoryItemData, UpdateInventoryItemVariables>;
export function updateInventoryItem(dc: DataConnect, vars: UpdateInventoryItemVariables): MutationPromise<UpdateInventoryItemData, UpdateInventoryItemVariables>;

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

interface CreateInvoiceItemRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateInvoiceItemVariables): MutationRef<CreateInvoiceItemData, CreateInvoiceItemVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateInvoiceItemVariables): MutationRef<CreateInvoiceItemData, CreateInvoiceItemVariables>;
  operationName: string;
}
export const createInvoiceItemRef: CreateInvoiceItemRef;

export function createInvoiceItem(vars: CreateInvoiceItemVariables): MutationPromise<CreateInvoiceItemData, CreateInvoiceItemVariables>;
export function createInvoiceItem(dc: DataConnect, vars: CreateInvoiceItemVariables): MutationPromise<CreateInvoiceItemData, CreateInvoiceItemVariables>;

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

interface DeleteDraftInvoiceRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteDraftInvoiceVariables): MutationRef<DeleteDraftInvoiceData, DeleteDraftInvoiceVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteDraftInvoiceVariables): MutationRef<DeleteDraftInvoiceData, DeleteDraftInvoiceVariables>;
  operationName: string;
}
export const deleteDraftInvoiceRef: DeleteDraftInvoiceRef;

export function deleteDraftInvoice(vars: DeleteDraftInvoiceVariables): MutationPromise<DeleteDraftInvoiceData, DeleteDraftInvoiceVariables>;
export function deleteDraftInvoice(dc: DataConnect, vars: DeleteDraftInvoiceVariables): MutationPromise<DeleteDraftInvoiceData, DeleteDraftInvoiceVariables>;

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

interface CreateOrderItemRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateOrderItemVariables): MutationRef<CreateOrderItemData, CreateOrderItemVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateOrderItemVariables): MutationRef<CreateOrderItemData, CreateOrderItemVariables>;
  operationName: string;
}
export const createOrderItemRef: CreateOrderItemRef;

export function createOrderItem(vars: CreateOrderItemVariables): MutationPromise<CreateOrderItemData, CreateOrderItemVariables>;
export function createOrderItem(dc: DataConnect, vars: CreateOrderItemVariables): MutationPromise<CreateOrderItemData, CreateOrderItemVariables>;

interface UpdateInventoryQuantityRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateInventoryQuantityVariables): MutationRef<UpdateInventoryQuantityData, UpdateInventoryQuantityVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateInventoryQuantityVariables): MutationRef<UpdateInventoryQuantityData, UpdateInventoryQuantityVariables>;
  operationName: string;
}
export const updateInventoryQuantityRef: UpdateInventoryQuantityRef;

export function updateInventoryQuantity(vars: UpdateInventoryQuantityVariables): MutationPromise<UpdateInventoryQuantityData, UpdateInventoryQuantityVariables>;
export function updateInventoryQuantity(dc: DataConnect, vars: UpdateInventoryQuantityVariables): MutationPromise<UpdateInventoryQuantityData, UpdateInventoryQuantityVariables>;

interface RecordStockMovementRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RecordStockMovementVariables): MutationRef<RecordStockMovementData, RecordStockMovementVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RecordStockMovementVariables): MutationRef<RecordStockMovementData, RecordStockMovementVariables>;
  operationName: string;
}
export const recordStockMovementRef: RecordStockMovementRef;

export function recordStockMovement(vars: RecordStockMovementVariables): MutationPromise<RecordStockMovementData, RecordStockMovementVariables>;
export function recordStockMovement(dc: DataConnect, vars: RecordStockMovementVariables): MutationPromise<RecordStockMovementData, RecordStockMovementVariables>;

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

interface TakeStockForOrderRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: TakeStockForOrderVariables): MutationRef<TakeStockForOrderData, TakeStockForOrderVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: TakeStockForOrderVariables): MutationRef<TakeStockForOrderData, TakeStockForOrderVariables>;
  operationName: string;
}
export const takeStockForOrderRef: TakeStockForOrderRef;

export function takeStockForOrder(vars: TakeStockForOrderVariables): MutationPromise<TakeStockForOrderData, TakeStockForOrderVariables>;
export function takeStockForOrder(dc: DataConnect, vars: TakeStockForOrderVariables): MutationPromise<TakeStockForOrderData, TakeStockForOrderVariables>;

interface UpdateOrderDetailsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateOrderDetailsVariables): MutationRef<UpdateOrderDetailsData, UpdateOrderDetailsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateOrderDetailsVariables): MutationRef<UpdateOrderDetailsData, UpdateOrderDetailsVariables>;
  operationName: string;
}
export const updateOrderDetailsRef: UpdateOrderDetailsRef;

export function updateOrderDetails(vars: UpdateOrderDetailsVariables): MutationPromise<UpdateOrderDetailsData, UpdateOrderDetailsVariables>;
export function updateOrderDetails(dc: DataConnect, vars: UpdateOrderDetailsVariables): MutationPromise<UpdateOrderDetailsData, UpdateOrderDetailsVariables>;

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

interface CreateQuoteItemRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateQuoteItemVariables): MutationRef<CreateQuoteItemData, CreateQuoteItemVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateQuoteItemVariables): MutationRef<CreateQuoteItemData, CreateQuoteItemVariables>;
  operationName: string;
}
export const createQuoteItemRef: CreateQuoteItemRef;

export function createQuoteItem(vars: CreateQuoteItemVariables): MutationPromise<CreateQuoteItemData, CreateQuoteItemVariables>;
export function createQuoteItem(dc: DataConnect, vars: CreateQuoteItemVariables): MutationPromise<CreateQuoteItemData, CreateQuoteItemVariables>;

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

interface DeleteDraftQuoteRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteDraftQuoteVariables): MutationRef<DeleteDraftQuoteData, DeleteDraftQuoteVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteDraftQuoteVariables): MutationRef<DeleteDraftQuoteData, DeleteDraftQuoteVariables>;
  operationName: string;
}
export const deleteDraftQuoteRef: DeleteDraftQuoteRef;

export function deleteDraftQuote(vars: DeleteDraftQuoteVariables): MutationPromise<DeleteDraftQuoteData, DeleteDraftQuoteVariables>;
export function deleteDraftQuote(dc: DataConnect, vars: DeleteDraftQuoteVariables): MutationPromise<DeleteDraftQuoteData, DeleteDraftQuoteVariables>;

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

interface GetProductBySkuRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetProductBySkuVariables): QueryRef<GetProductBySkuData, GetProductBySkuVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetProductBySkuVariables): QueryRef<GetProductBySkuData, GetProductBySkuVariables>;
  operationName: string;
}
export const getProductBySkuRef: GetProductBySkuRef;

export function getProductBySku(vars: GetProductBySkuVariables, options?: ExecuteQueryOptions): QueryPromise<GetProductBySkuData, GetProductBySkuVariables>;
export function getProductBySku(dc: DataConnect, vars: GetProductBySkuVariables, options?: ExecuteQueryOptions): QueryPromise<GetProductBySkuData, GetProductBySkuVariables>;

interface GetProductByNappiRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetProductByNappiVariables): QueryRef<GetProductByNappiData, GetProductByNappiVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetProductByNappiVariables): QueryRef<GetProductByNappiData, GetProductByNappiVariables>;
  operationName: string;
}
export const getProductByNappiRef: GetProductByNappiRef;

export function getProductByNappi(vars: GetProductByNappiVariables, options?: ExecuteQueryOptions): QueryPromise<GetProductByNappiData, GetProductByNappiVariables>;
export function getProductByNappi(dc: DataConnect, vars: GetProductByNappiVariables, options?: ExecuteQueryOptions): QueryPromise<GetProductByNappiData, GetProductByNappiVariables>;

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

interface FindCaptureDuplicatesRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: FindCaptureDuplicatesVariables): QueryRef<FindCaptureDuplicatesData, FindCaptureDuplicatesVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: FindCaptureDuplicatesVariables): QueryRef<FindCaptureDuplicatesData, FindCaptureDuplicatesVariables>;
  operationName: string;
}
export const findCaptureDuplicatesRef: FindCaptureDuplicatesRef;

export function findCaptureDuplicates(vars: FindCaptureDuplicatesVariables, options?: ExecuteQueryOptions): QueryPromise<FindCaptureDuplicatesData, FindCaptureDuplicatesVariables>;
export function findCaptureDuplicates(dc: DataConnect, vars: FindCaptureDuplicatesVariables, options?: ExecuteQueryOptions): QueryPromise<FindCaptureDuplicatesData, FindCaptureDuplicatesVariables>;


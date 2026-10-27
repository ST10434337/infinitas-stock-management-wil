import { ListHospitalsData, ListInventoryLocationsData, ListInventoryData, ListInvoicesData, GetInvoiceFormDataData, GetInvoiceByNumberData, GetInvoiceByNumberVariables, GetInvoiceByIdData, GetInvoiceByIdVariables, CreateManufacturerRecordData, CreateManufacturerRecordVariables, DeleteManufacturerRecordData, DeleteManufacturerRecordVariables, CreateSupplierRecordData, CreateSupplierRecordVariables, DeleteSupplierRecordData, DeleteSupplierRecordVariables, CreateLocationRecordData, CreateLocationRecordVariables, DeleteLocationRecordData, DeleteLocationRecordVariables, CreateHospitalRecordData, CreateHospitalRecordVariables, DeleteHospitalRecordData, DeleteHospitalRecordVariables, DeleteUserRecordData, DeleteUserRecordVariables, ListSalesRepsData, ListManufacturersData, GetOrderByIdData, GetOrderByIdVariables, ListOrdersData, GetOrderByOrderNumberData, GetOrderByOrderNumberVariables, GetOrderFormDataData, ListQuotesData, GetQuoteFormDataData, GetQuoteByIdData, GetQuoteByIdVariables, GetQuoteByNumberData, GetQuoteByNumberVariables, ListShipmentsData, ListSuppliersData, SearchProductTraceabilityData, GetCurrentUserData, ListUsersData, UpdateUserStatusData, UpdateUserStatusVariables, CreateUserData, CreateUserVariables, UpdateUserRoleData, UpdateUserRoleVariables, UpdateUserData, UpdateUserVariables, CreateAuditLogData, CreateAuditLogVariables, CreateBarcodeScanData, CreateBarcodeScanVariables, RecordCaptureScanData, RecordCaptureScanVariables, CreateManufacturerData, CreateManufacturerVariables, CreateProductData, CreateProductVariables, CreateProductBatchData, CreateProductBatchVariables, CreateFullInventoryRecordData, CreateFullInventoryRecordVariables, CreateProductWithInventoryData, CreateProductWithInventoryVariables, CreateCapturedInventoryReceiptData, CreateCapturedInventoryReceiptVariables, CreateInventoryData, CreateInventoryVariables, UpdateInventoryProductData, UpdateInventoryProductVariables, UpdateInventoryItemData, UpdateInventoryItemVariables, UpsertInvoiceData, UpsertInvoiceVariables, CreateInvoiceData, CreateInvoiceVariables, CreateInvoiceItemData, CreateInvoiceItemVariables, UpdateInvoiceData, UpdateInvoiceVariables, DeleteDraftInvoiceData, DeleteDraftInvoiceVariables, CreateOrderData, CreateOrderVariables, CreateOrderItemData, CreateOrderItemVariables, UpdateInventoryQuantityData, UpdateInventoryQuantityVariables, RecordStockMovementData, RecordStockMovementVariables, UpdateOrderStatusData, UpdateOrderStatusVariables, UpdateOrderData, UpdateOrderVariables, TakeStockForOrderData, TakeStockForOrderVariables, UpdateOrderDetailsData, UpdateOrderDetailsVariables, UpsertQuoteData, UpsertQuoteVariables, CreateQuoteData, CreateQuoteVariables, CreateQuoteItemData, CreateQuoteItemVariables, UpdateQuoteData, UpdateQuoteVariables, DeleteDraftQuoteData, DeleteDraftQuoteVariables, GetProductByGtinData, GetProductByGtinVariables, GetProductBySkuData, GetProductBySkuVariables, GetProductByNappiData, GetProductByNappiVariables, ListProductsData, GetProductByBarcodeData, GetProductByBarcodeVariables, FindCaptureDuplicatesData, FindCaptureDuplicatesVariables } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions, UseDataConnectMutationResult, useDataConnectMutationOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult, UseMutationResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useListHospitals(options?: useDataConnectQueryOptions<ListHospitalsData>): UseDataConnectQueryResult<ListHospitalsData, undefined>;
export function useListHospitals(dc: DataConnect, options?: useDataConnectQueryOptions<ListHospitalsData>): UseDataConnectQueryResult<ListHospitalsData, undefined>;

export function useListInventoryLocations(options?: useDataConnectQueryOptions<ListInventoryLocationsData>): UseDataConnectQueryResult<ListInventoryLocationsData, undefined>;
export function useListInventoryLocations(dc: DataConnect, options?: useDataConnectQueryOptions<ListInventoryLocationsData>): UseDataConnectQueryResult<ListInventoryLocationsData, undefined>;

export function useListInventory(options?: useDataConnectQueryOptions<ListInventoryData>): UseDataConnectQueryResult<ListInventoryData, undefined>;
export function useListInventory(dc: DataConnect, options?: useDataConnectQueryOptions<ListInventoryData>): UseDataConnectQueryResult<ListInventoryData, undefined>;

export function useListInvoices(options?: useDataConnectQueryOptions<ListInvoicesData>): UseDataConnectQueryResult<ListInvoicesData, undefined>;
export function useListInvoices(dc: DataConnect, options?: useDataConnectQueryOptions<ListInvoicesData>): UseDataConnectQueryResult<ListInvoicesData, undefined>;

export function useGetInvoiceFormData(options?: useDataConnectQueryOptions<GetInvoiceFormDataData>): UseDataConnectQueryResult<GetInvoiceFormDataData, undefined>;
export function useGetInvoiceFormData(dc: DataConnect, options?: useDataConnectQueryOptions<GetInvoiceFormDataData>): UseDataConnectQueryResult<GetInvoiceFormDataData, undefined>;

export function useGetInvoiceByNumber(vars: GetInvoiceByNumberVariables, options?: useDataConnectQueryOptions<GetInvoiceByNumberData>): UseDataConnectQueryResult<GetInvoiceByNumberData, GetInvoiceByNumberVariables>;
export function useGetInvoiceByNumber(dc: DataConnect, vars: GetInvoiceByNumberVariables, options?: useDataConnectQueryOptions<GetInvoiceByNumberData>): UseDataConnectQueryResult<GetInvoiceByNumberData, GetInvoiceByNumberVariables>;

export function useGetInvoiceById(vars: GetInvoiceByIdVariables, options?: useDataConnectQueryOptions<GetInvoiceByIdData>): UseDataConnectQueryResult<GetInvoiceByIdData, GetInvoiceByIdVariables>;
export function useGetInvoiceById(dc: DataConnect, vars: GetInvoiceByIdVariables, options?: useDataConnectQueryOptions<GetInvoiceByIdData>): UseDataConnectQueryResult<GetInvoiceByIdData, GetInvoiceByIdVariables>;

export function useCreateManufacturerRecord(options?: useDataConnectMutationOptions<CreateManufacturerRecordData, FirebaseError, CreateManufacturerRecordVariables>): UseDataConnectMutationResult<CreateManufacturerRecordData, CreateManufacturerRecordVariables>;
export function useCreateManufacturerRecord(dc: DataConnect, options?: useDataConnectMutationOptions<CreateManufacturerRecordData, FirebaseError, CreateManufacturerRecordVariables>): UseDataConnectMutationResult<CreateManufacturerRecordData, CreateManufacturerRecordVariables>;

export function useDeleteManufacturerRecord(options?: useDataConnectMutationOptions<DeleteManufacturerRecordData, FirebaseError, DeleteManufacturerRecordVariables>): UseDataConnectMutationResult<DeleteManufacturerRecordData, DeleteManufacturerRecordVariables>;
export function useDeleteManufacturerRecord(dc: DataConnect, options?: useDataConnectMutationOptions<DeleteManufacturerRecordData, FirebaseError, DeleteManufacturerRecordVariables>): UseDataConnectMutationResult<DeleteManufacturerRecordData, DeleteManufacturerRecordVariables>;

export function useCreateSupplierRecord(options?: useDataConnectMutationOptions<CreateSupplierRecordData, FirebaseError, CreateSupplierRecordVariables>): UseDataConnectMutationResult<CreateSupplierRecordData, CreateSupplierRecordVariables>;
export function useCreateSupplierRecord(dc: DataConnect, options?: useDataConnectMutationOptions<CreateSupplierRecordData, FirebaseError, CreateSupplierRecordVariables>): UseDataConnectMutationResult<CreateSupplierRecordData, CreateSupplierRecordVariables>;

export function useDeleteSupplierRecord(options?: useDataConnectMutationOptions<DeleteSupplierRecordData, FirebaseError, DeleteSupplierRecordVariables>): UseDataConnectMutationResult<DeleteSupplierRecordData, DeleteSupplierRecordVariables>;
export function useDeleteSupplierRecord(dc: DataConnect, options?: useDataConnectMutationOptions<DeleteSupplierRecordData, FirebaseError, DeleteSupplierRecordVariables>): UseDataConnectMutationResult<DeleteSupplierRecordData, DeleteSupplierRecordVariables>;

export function useCreateLocationRecord(options?: useDataConnectMutationOptions<CreateLocationRecordData, FirebaseError, CreateLocationRecordVariables>): UseDataConnectMutationResult<CreateLocationRecordData, CreateLocationRecordVariables>;
export function useCreateLocationRecord(dc: DataConnect, options?: useDataConnectMutationOptions<CreateLocationRecordData, FirebaseError, CreateLocationRecordVariables>): UseDataConnectMutationResult<CreateLocationRecordData, CreateLocationRecordVariables>;

export function useDeleteLocationRecord(options?: useDataConnectMutationOptions<DeleteLocationRecordData, FirebaseError, DeleteLocationRecordVariables>): UseDataConnectMutationResult<DeleteLocationRecordData, DeleteLocationRecordVariables>;
export function useDeleteLocationRecord(dc: DataConnect, options?: useDataConnectMutationOptions<DeleteLocationRecordData, FirebaseError, DeleteLocationRecordVariables>): UseDataConnectMutationResult<DeleteLocationRecordData, DeleteLocationRecordVariables>;

export function useCreateHospitalRecord(options?: useDataConnectMutationOptions<CreateHospitalRecordData, FirebaseError, CreateHospitalRecordVariables>): UseDataConnectMutationResult<CreateHospitalRecordData, CreateHospitalRecordVariables>;
export function useCreateHospitalRecord(dc: DataConnect, options?: useDataConnectMutationOptions<CreateHospitalRecordData, FirebaseError, CreateHospitalRecordVariables>): UseDataConnectMutationResult<CreateHospitalRecordData, CreateHospitalRecordVariables>;

export function useDeleteHospitalRecord(options?: useDataConnectMutationOptions<DeleteHospitalRecordData, FirebaseError, DeleteHospitalRecordVariables>): UseDataConnectMutationResult<DeleteHospitalRecordData, DeleteHospitalRecordVariables>;
export function useDeleteHospitalRecord(dc: DataConnect, options?: useDataConnectMutationOptions<DeleteHospitalRecordData, FirebaseError, DeleteHospitalRecordVariables>): UseDataConnectMutationResult<DeleteHospitalRecordData, DeleteHospitalRecordVariables>;

export function useDeleteUserRecord(options?: useDataConnectMutationOptions<DeleteUserRecordData, FirebaseError, DeleteUserRecordVariables>): UseDataConnectMutationResult<DeleteUserRecordData, DeleteUserRecordVariables>;
export function useDeleteUserRecord(dc: DataConnect, options?: useDataConnectMutationOptions<DeleteUserRecordData, FirebaseError, DeleteUserRecordVariables>): UseDataConnectMutationResult<DeleteUserRecordData, DeleteUserRecordVariables>;

export function useListSalesReps(options?: useDataConnectQueryOptions<ListSalesRepsData>): UseDataConnectQueryResult<ListSalesRepsData, undefined>;
export function useListSalesReps(dc: DataConnect, options?: useDataConnectQueryOptions<ListSalesRepsData>): UseDataConnectQueryResult<ListSalesRepsData, undefined>;

export function useListManufacturers(options?: useDataConnectQueryOptions<ListManufacturersData>): UseDataConnectQueryResult<ListManufacturersData, undefined>;
export function useListManufacturers(dc: DataConnect, options?: useDataConnectQueryOptions<ListManufacturersData>): UseDataConnectQueryResult<ListManufacturersData, undefined>;

export function useGetOrderById(vars: GetOrderByIdVariables, options?: useDataConnectQueryOptions<GetOrderByIdData>): UseDataConnectQueryResult<GetOrderByIdData, GetOrderByIdVariables>;
export function useGetOrderById(dc: DataConnect, vars: GetOrderByIdVariables, options?: useDataConnectQueryOptions<GetOrderByIdData>): UseDataConnectQueryResult<GetOrderByIdData, GetOrderByIdVariables>;

export function useListOrders(options?: useDataConnectQueryOptions<ListOrdersData>): UseDataConnectQueryResult<ListOrdersData, undefined>;
export function useListOrders(dc: DataConnect, options?: useDataConnectQueryOptions<ListOrdersData>): UseDataConnectQueryResult<ListOrdersData, undefined>;

export function useGetOrderByOrderNumber(vars: GetOrderByOrderNumberVariables, options?: useDataConnectQueryOptions<GetOrderByOrderNumberData>): UseDataConnectQueryResult<GetOrderByOrderNumberData, GetOrderByOrderNumberVariables>;
export function useGetOrderByOrderNumber(dc: DataConnect, vars: GetOrderByOrderNumberVariables, options?: useDataConnectQueryOptions<GetOrderByOrderNumberData>): UseDataConnectQueryResult<GetOrderByOrderNumberData, GetOrderByOrderNumberVariables>;

export function useGetOrderFormData(options?: useDataConnectQueryOptions<GetOrderFormDataData>): UseDataConnectQueryResult<GetOrderFormDataData, undefined>;
export function useGetOrderFormData(dc: DataConnect, options?: useDataConnectQueryOptions<GetOrderFormDataData>): UseDataConnectQueryResult<GetOrderFormDataData, undefined>;

export function useListQuotes(options?: useDataConnectQueryOptions<ListQuotesData>): UseDataConnectQueryResult<ListQuotesData, undefined>;
export function useListQuotes(dc: DataConnect, options?: useDataConnectQueryOptions<ListQuotesData>): UseDataConnectQueryResult<ListQuotesData, undefined>;

export function useGetQuoteFormData(options?: useDataConnectQueryOptions<GetQuoteFormDataData>): UseDataConnectQueryResult<GetQuoteFormDataData, undefined>;
export function useGetQuoteFormData(dc: DataConnect, options?: useDataConnectQueryOptions<GetQuoteFormDataData>): UseDataConnectQueryResult<GetQuoteFormDataData, undefined>;

export function useGetQuoteById(vars: GetQuoteByIdVariables, options?: useDataConnectQueryOptions<GetQuoteByIdData>): UseDataConnectQueryResult<GetQuoteByIdData, GetQuoteByIdVariables>;
export function useGetQuoteById(dc: DataConnect, vars: GetQuoteByIdVariables, options?: useDataConnectQueryOptions<GetQuoteByIdData>): UseDataConnectQueryResult<GetQuoteByIdData, GetQuoteByIdVariables>;

export function useGetQuoteByNumber(vars: GetQuoteByNumberVariables, options?: useDataConnectQueryOptions<GetQuoteByNumberData>): UseDataConnectQueryResult<GetQuoteByNumberData, GetQuoteByNumberVariables>;
export function useGetQuoteByNumber(dc: DataConnect, vars: GetQuoteByNumberVariables, options?: useDataConnectQueryOptions<GetQuoteByNumberData>): UseDataConnectQueryResult<GetQuoteByNumberData, GetQuoteByNumberVariables>;

export function useListShipments(options?: useDataConnectQueryOptions<ListShipmentsData>): UseDataConnectQueryResult<ListShipmentsData, undefined>;
export function useListShipments(dc: DataConnect, options?: useDataConnectQueryOptions<ListShipmentsData>): UseDataConnectQueryResult<ListShipmentsData, undefined>;

export function useListSuppliers(options?: useDataConnectQueryOptions<ListSuppliersData>): UseDataConnectQueryResult<ListSuppliersData, undefined>;
export function useListSuppliers(dc: DataConnect, options?: useDataConnectQueryOptions<ListSuppliersData>): UseDataConnectQueryResult<ListSuppliersData, undefined>;

export function useSearchProductTraceability(options?: useDataConnectQueryOptions<SearchProductTraceabilityData>): UseDataConnectQueryResult<SearchProductTraceabilityData, undefined>;
export function useSearchProductTraceability(dc: DataConnect, options?: useDataConnectQueryOptions<SearchProductTraceabilityData>): UseDataConnectQueryResult<SearchProductTraceabilityData, undefined>;

export function useGetCurrentUser(options?: useDataConnectQueryOptions<GetCurrentUserData>): UseDataConnectQueryResult<GetCurrentUserData, undefined>;
export function useGetCurrentUser(dc: DataConnect, options?: useDataConnectQueryOptions<GetCurrentUserData>): UseDataConnectQueryResult<GetCurrentUserData, undefined>;

export function useListUsers(options?: useDataConnectQueryOptions<ListUsersData>): UseDataConnectQueryResult<ListUsersData, undefined>;
export function useListUsers(dc: DataConnect, options?: useDataConnectQueryOptions<ListUsersData>): UseDataConnectQueryResult<ListUsersData, undefined>;

export function useUpdateUserStatus(options?: useDataConnectMutationOptions<UpdateUserStatusData, FirebaseError, UpdateUserStatusVariables>): UseDataConnectMutationResult<UpdateUserStatusData, UpdateUserStatusVariables>;
export function useUpdateUserStatus(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateUserStatusData, FirebaseError, UpdateUserStatusVariables>): UseDataConnectMutationResult<UpdateUserStatusData, UpdateUserStatusVariables>;

export function useCreateUser(options?: useDataConnectMutationOptions<CreateUserData, FirebaseError, CreateUserVariables>): UseDataConnectMutationResult<CreateUserData, CreateUserVariables>;
export function useCreateUser(dc: DataConnect, options?: useDataConnectMutationOptions<CreateUserData, FirebaseError, CreateUserVariables>): UseDataConnectMutationResult<CreateUserData, CreateUserVariables>;

export function useUpdateUserRole(options?: useDataConnectMutationOptions<UpdateUserRoleData, FirebaseError, UpdateUserRoleVariables>): UseDataConnectMutationResult<UpdateUserRoleData, UpdateUserRoleVariables>;
export function useUpdateUserRole(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateUserRoleData, FirebaseError, UpdateUserRoleVariables>): UseDataConnectMutationResult<UpdateUserRoleData, UpdateUserRoleVariables>;

export function useUpdateUser(options?: useDataConnectMutationOptions<UpdateUserData, FirebaseError, UpdateUserVariables>): UseDataConnectMutationResult<UpdateUserData, UpdateUserVariables>;
export function useUpdateUser(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateUserData, FirebaseError, UpdateUserVariables>): UseDataConnectMutationResult<UpdateUserData, UpdateUserVariables>;

export function useCreateAuditLog(options?: useDataConnectMutationOptions<CreateAuditLogData, FirebaseError, CreateAuditLogVariables>): UseDataConnectMutationResult<CreateAuditLogData, CreateAuditLogVariables>;
export function useCreateAuditLog(dc: DataConnect, options?: useDataConnectMutationOptions<CreateAuditLogData, FirebaseError, CreateAuditLogVariables>): UseDataConnectMutationResult<CreateAuditLogData, CreateAuditLogVariables>;

export function useCreateBarcodeScan(options?: useDataConnectMutationOptions<CreateBarcodeScanData, FirebaseError, CreateBarcodeScanVariables | void>): UseDataConnectMutationResult<CreateBarcodeScanData, CreateBarcodeScanVariables>;
export function useCreateBarcodeScan(dc: DataConnect, options?: useDataConnectMutationOptions<CreateBarcodeScanData, FirebaseError, CreateBarcodeScanVariables | void>): UseDataConnectMutationResult<CreateBarcodeScanData, CreateBarcodeScanVariables>;

export function useRecordCaptureScan(options?: useDataConnectMutationOptions<RecordCaptureScanData, FirebaseError, RecordCaptureScanVariables>): UseDataConnectMutationResult<RecordCaptureScanData, RecordCaptureScanVariables>;
export function useRecordCaptureScan(dc: DataConnect, options?: useDataConnectMutationOptions<RecordCaptureScanData, FirebaseError, RecordCaptureScanVariables>): UseDataConnectMutationResult<RecordCaptureScanData, RecordCaptureScanVariables>;

export function useCreateManufacturer(options?: useDataConnectMutationOptions<CreateManufacturerData, FirebaseError, CreateManufacturerVariables>): UseDataConnectMutationResult<CreateManufacturerData, CreateManufacturerVariables>;
export function useCreateManufacturer(dc: DataConnect, options?: useDataConnectMutationOptions<CreateManufacturerData, FirebaseError, CreateManufacturerVariables>): UseDataConnectMutationResult<CreateManufacturerData, CreateManufacturerVariables>;

export function useCreateProduct(options?: useDataConnectMutationOptions<CreateProductData, FirebaseError, CreateProductVariables>): UseDataConnectMutationResult<CreateProductData, CreateProductVariables>;
export function useCreateProduct(dc: DataConnect, options?: useDataConnectMutationOptions<CreateProductData, FirebaseError, CreateProductVariables>): UseDataConnectMutationResult<CreateProductData, CreateProductVariables>;

export function useCreateProductBatch(options?: useDataConnectMutationOptions<CreateProductBatchData, FirebaseError, CreateProductBatchVariables>): UseDataConnectMutationResult<CreateProductBatchData, CreateProductBatchVariables>;
export function useCreateProductBatch(dc: DataConnect, options?: useDataConnectMutationOptions<CreateProductBatchData, FirebaseError, CreateProductBatchVariables>): UseDataConnectMutationResult<CreateProductBatchData, CreateProductBatchVariables>;

export function useCreateFullInventoryRecord(options?: useDataConnectMutationOptions<CreateFullInventoryRecordData, FirebaseError, CreateFullInventoryRecordVariables>): UseDataConnectMutationResult<CreateFullInventoryRecordData, CreateFullInventoryRecordVariables>;
export function useCreateFullInventoryRecord(dc: DataConnect, options?: useDataConnectMutationOptions<CreateFullInventoryRecordData, FirebaseError, CreateFullInventoryRecordVariables>): UseDataConnectMutationResult<CreateFullInventoryRecordData, CreateFullInventoryRecordVariables>;

export function useCreateProductWithInventory(options?: useDataConnectMutationOptions<CreateProductWithInventoryData, FirebaseError, CreateProductWithInventoryVariables>): UseDataConnectMutationResult<CreateProductWithInventoryData, CreateProductWithInventoryVariables>;
export function useCreateProductWithInventory(dc: DataConnect, options?: useDataConnectMutationOptions<CreateProductWithInventoryData, FirebaseError, CreateProductWithInventoryVariables>): UseDataConnectMutationResult<CreateProductWithInventoryData, CreateProductWithInventoryVariables>;

export function useCreateCapturedInventoryReceipt(options?: useDataConnectMutationOptions<CreateCapturedInventoryReceiptData, FirebaseError, CreateCapturedInventoryReceiptVariables>): UseDataConnectMutationResult<CreateCapturedInventoryReceiptData, CreateCapturedInventoryReceiptVariables>;
export function useCreateCapturedInventoryReceipt(dc: DataConnect, options?: useDataConnectMutationOptions<CreateCapturedInventoryReceiptData, FirebaseError, CreateCapturedInventoryReceiptVariables>): UseDataConnectMutationResult<CreateCapturedInventoryReceiptData, CreateCapturedInventoryReceiptVariables>;

export function useCreateInventory(options?: useDataConnectMutationOptions<CreateInventoryData, FirebaseError, CreateInventoryVariables>): UseDataConnectMutationResult<CreateInventoryData, CreateInventoryVariables>;
export function useCreateInventory(dc: DataConnect, options?: useDataConnectMutationOptions<CreateInventoryData, FirebaseError, CreateInventoryVariables>): UseDataConnectMutationResult<CreateInventoryData, CreateInventoryVariables>;

export function useUpdateInventoryProduct(options?: useDataConnectMutationOptions<UpdateInventoryProductData, FirebaseError, UpdateInventoryProductVariables>): UseDataConnectMutationResult<UpdateInventoryProductData, UpdateInventoryProductVariables>;
export function useUpdateInventoryProduct(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateInventoryProductData, FirebaseError, UpdateInventoryProductVariables>): UseDataConnectMutationResult<UpdateInventoryProductData, UpdateInventoryProductVariables>;

export function useUpdateInventoryItem(options?: useDataConnectMutationOptions<UpdateInventoryItemData, FirebaseError, UpdateInventoryItemVariables>): UseDataConnectMutationResult<UpdateInventoryItemData, UpdateInventoryItemVariables>;
export function useUpdateInventoryItem(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateInventoryItemData, FirebaseError, UpdateInventoryItemVariables>): UseDataConnectMutationResult<UpdateInventoryItemData, UpdateInventoryItemVariables>;

export function useUpsertInvoice(options?: useDataConnectMutationOptions<UpsertInvoiceData, FirebaseError, UpsertInvoiceVariables>): UseDataConnectMutationResult<UpsertInvoiceData, UpsertInvoiceVariables>;
export function useUpsertInvoice(dc: DataConnect, options?: useDataConnectMutationOptions<UpsertInvoiceData, FirebaseError, UpsertInvoiceVariables>): UseDataConnectMutationResult<UpsertInvoiceData, UpsertInvoiceVariables>;

export function useCreateInvoice(options?: useDataConnectMutationOptions<CreateInvoiceData, FirebaseError, CreateInvoiceVariables>): UseDataConnectMutationResult<CreateInvoiceData, CreateInvoiceVariables>;
export function useCreateInvoice(dc: DataConnect, options?: useDataConnectMutationOptions<CreateInvoiceData, FirebaseError, CreateInvoiceVariables>): UseDataConnectMutationResult<CreateInvoiceData, CreateInvoiceVariables>;

export function useCreateInvoiceItem(options?: useDataConnectMutationOptions<CreateInvoiceItemData, FirebaseError, CreateInvoiceItemVariables>): UseDataConnectMutationResult<CreateInvoiceItemData, CreateInvoiceItemVariables>;
export function useCreateInvoiceItem(dc: DataConnect, options?: useDataConnectMutationOptions<CreateInvoiceItemData, FirebaseError, CreateInvoiceItemVariables>): UseDataConnectMutationResult<CreateInvoiceItemData, CreateInvoiceItemVariables>;

export function useUpdateInvoice(options?: useDataConnectMutationOptions<UpdateInvoiceData, FirebaseError, UpdateInvoiceVariables>): UseDataConnectMutationResult<UpdateInvoiceData, UpdateInvoiceVariables>;
export function useUpdateInvoice(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateInvoiceData, FirebaseError, UpdateInvoiceVariables>): UseDataConnectMutationResult<UpdateInvoiceData, UpdateInvoiceVariables>;

export function useDeleteDraftInvoice(options?: useDataConnectMutationOptions<DeleteDraftInvoiceData, FirebaseError, DeleteDraftInvoiceVariables>): UseDataConnectMutationResult<DeleteDraftInvoiceData, DeleteDraftInvoiceVariables>;
export function useDeleteDraftInvoice(dc: DataConnect, options?: useDataConnectMutationOptions<DeleteDraftInvoiceData, FirebaseError, DeleteDraftInvoiceVariables>): UseDataConnectMutationResult<DeleteDraftInvoiceData, DeleteDraftInvoiceVariables>;

export function useCreateOrder(options?: useDataConnectMutationOptions<CreateOrderData, FirebaseError, CreateOrderVariables>): UseDataConnectMutationResult<CreateOrderData, CreateOrderVariables>;
export function useCreateOrder(dc: DataConnect, options?: useDataConnectMutationOptions<CreateOrderData, FirebaseError, CreateOrderVariables>): UseDataConnectMutationResult<CreateOrderData, CreateOrderVariables>;

export function useCreateOrderItem(options?: useDataConnectMutationOptions<CreateOrderItemData, FirebaseError, CreateOrderItemVariables>): UseDataConnectMutationResult<CreateOrderItemData, CreateOrderItemVariables>;
export function useCreateOrderItem(dc: DataConnect, options?: useDataConnectMutationOptions<CreateOrderItemData, FirebaseError, CreateOrderItemVariables>): UseDataConnectMutationResult<CreateOrderItemData, CreateOrderItemVariables>;

export function useUpdateInventoryQuantity(options?: useDataConnectMutationOptions<UpdateInventoryQuantityData, FirebaseError, UpdateInventoryQuantityVariables>): UseDataConnectMutationResult<UpdateInventoryQuantityData, UpdateInventoryQuantityVariables>;
export function useUpdateInventoryQuantity(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateInventoryQuantityData, FirebaseError, UpdateInventoryQuantityVariables>): UseDataConnectMutationResult<UpdateInventoryQuantityData, UpdateInventoryQuantityVariables>;

export function useRecordStockMovement(options?: useDataConnectMutationOptions<RecordStockMovementData, FirebaseError, RecordStockMovementVariables>): UseDataConnectMutationResult<RecordStockMovementData, RecordStockMovementVariables>;
export function useRecordStockMovement(dc: DataConnect, options?: useDataConnectMutationOptions<RecordStockMovementData, FirebaseError, RecordStockMovementVariables>): UseDataConnectMutationResult<RecordStockMovementData, RecordStockMovementVariables>;

export function useUpdateOrderStatus(options?: useDataConnectMutationOptions<UpdateOrderStatusData, FirebaseError, UpdateOrderStatusVariables>): UseDataConnectMutationResult<UpdateOrderStatusData, UpdateOrderStatusVariables>;
export function useUpdateOrderStatus(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateOrderStatusData, FirebaseError, UpdateOrderStatusVariables>): UseDataConnectMutationResult<UpdateOrderStatusData, UpdateOrderStatusVariables>;

export function useUpdateOrder(options?: useDataConnectMutationOptions<UpdateOrderData, FirebaseError, UpdateOrderVariables>): UseDataConnectMutationResult<UpdateOrderData, UpdateOrderVariables>;
export function useUpdateOrder(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateOrderData, FirebaseError, UpdateOrderVariables>): UseDataConnectMutationResult<UpdateOrderData, UpdateOrderVariables>;

export function useTakeStockForOrder(options?: useDataConnectMutationOptions<TakeStockForOrderData, FirebaseError, TakeStockForOrderVariables>): UseDataConnectMutationResult<TakeStockForOrderData, TakeStockForOrderVariables>;
export function useTakeStockForOrder(dc: DataConnect, options?: useDataConnectMutationOptions<TakeStockForOrderData, FirebaseError, TakeStockForOrderVariables>): UseDataConnectMutationResult<TakeStockForOrderData, TakeStockForOrderVariables>;

export function useUpdateOrderDetails(options?: useDataConnectMutationOptions<UpdateOrderDetailsData, FirebaseError, UpdateOrderDetailsVariables>): UseDataConnectMutationResult<UpdateOrderDetailsData, UpdateOrderDetailsVariables>;
export function useUpdateOrderDetails(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateOrderDetailsData, FirebaseError, UpdateOrderDetailsVariables>): UseDataConnectMutationResult<UpdateOrderDetailsData, UpdateOrderDetailsVariables>;

export function useUpsertQuote(options?: useDataConnectMutationOptions<UpsertQuoteData, FirebaseError, UpsertQuoteVariables>): UseDataConnectMutationResult<UpsertQuoteData, UpsertQuoteVariables>;
export function useUpsertQuote(dc: DataConnect, options?: useDataConnectMutationOptions<UpsertQuoteData, FirebaseError, UpsertQuoteVariables>): UseDataConnectMutationResult<UpsertQuoteData, UpsertQuoteVariables>;

export function useCreateQuote(options?: useDataConnectMutationOptions<CreateQuoteData, FirebaseError, CreateQuoteVariables>): UseDataConnectMutationResult<CreateQuoteData, CreateQuoteVariables>;
export function useCreateQuote(dc: DataConnect, options?: useDataConnectMutationOptions<CreateQuoteData, FirebaseError, CreateQuoteVariables>): UseDataConnectMutationResult<CreateQuoteData, CreateQuoteVariables>;

export function useCreateQuoteItem(options?: useDataConnectMutationOptions<CreateQuoteItemData, FirebaseError, CreateQuoteItemVariables>): UseDataConnectMutationResult<CreateQuoteItemData, CreateQuoteItemVariables>;
export function useCreateQuoteItem(dc: DataConnect, options?: useDataConnectMutationOptions<CreateQuoteItemData, FirebaseError, CreateQuoteItemVariables>): UseDataConnectMutationResult<CreateQuoteItemData, CreateQuoteItemVariables>;

export function useUpdateQuote(options?: useDataConnectMutationOptions<UpdateQuoteData, FirebaseError, UpdateQuoteVariables>): UseDataConnectMutationResult<UpdateQuoteData, UpdateQuoteVariables>;
export function useUpdateQuote(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateQuoteData, FirebaseError, UpdateQuoteVariables>): UseDataConnectMutationResult<UpdateQuoteData, UpdateQuoteVariables>;

export function useDeleteDraftQuote(options?: useDataConnectMutationOptions<DeleteDraftQuoteData, FirebaseError, DeleteDraftQuoteVariables>): UseDataConnectMutationResult<DeleteDraftQuoteData, DeleteDraftQuoteVariables>;
export function useDeleteDraftQuote(dc: DataConnect, options?: useDataConnectMutationOptions<DeleteDraftQuoteData, FirebaseError, DeleteDraftQuoteVariables>): UseDataConnectMutationResult<DeleteDraftQuoteData, DeleteDraftQuoteVariables>;

export function useGetProductByGtin(vars: GetProductByGtinVariables, options?: useDataConnectQueryOptions<GetProductByGtinData>): UseDataConnectQueryResult<GetProductByGtinData, GetProductByGtinVariables>;
export function useGetProductByGtin(dc: DataConnect, vars: GetProductByGtinVariables, options?: useDataConnectQueryOptions<GetProductByGtinData>): UseDataConnectQueryResult<GetProductByGtinData, GetProductByGtinVariables>;

export function useGetProductBySku(vars: GetProductBySkuVariables, options?: useDataConnectQueryOptions<GetProductBySkuData>): UseDataConnectQueryResult<GetProductBySkuData, GetProductBySkuVariables>;
export function useGetProductBySku(dc: DataConnect, vars: GetProductBySkuVariables, options?: useDataConnectQueryOptions<GetProductBySkuData>): UseDataConnectQueryResult<GetProductBySkuData, GetProductBySkuVariables>;

export function useGetProductByNappi(vars: GetProductByNappiVariables, options?: useDataConnectQueryOptions<GetProductByNappiData>): UseDataConnectQueryResult<GetProductByNappiData, GetProductByNappiVariables>;
export function useGetProductByNappi(dc: DataConnect, vars: GetProductByNappiVariables, options?: useDataConnectQueryOptions<GetProductByNappiData>): UseDataConnectQueryResult<GetProductByNappiData, GetProductByNappiVariables>;

export function useListProducts(options?: useDataConnectQueryOptions<ListProductsData>): UseDataConnectQueryResult<ListProductsData, undefined>;
export function useListProducts(dc: DataConnect, options?: useDataConnectQueryOptions<ListProductsData>): UseDataConnectQueryResult<ListProductsData, undefined>;

export function useGetProductByBarcode(vars: GetProductByBarcodeVariables, options?: useDataConnectQueryOptions<GetProductByBarcodeData>): UseDataConnectQueryResult<GetProductByBarcodeData, GetProductByBarcodeVariables>;
export function useGetProductByBarcode(dc: DataConnect, vars: GetProductByBarcodeVariables, options?: useDataConnectQueryOptions<GetProductByBarcodeData>): UseDataConnectQueryResult<GetProductByBarcodeData, GetProductByBarcodeVariables>;

export function useFindCaptureDuplicates(vars: FindCaptureDuplicatesVariables, options?: useDataConnectQueryOptions<FindCaptureDuplicatesData>): UseDataConnectQueryResult<FindCaptureDuplicatesData, FindCaptureDuplicatesVariables>;
export function useFindCaptureDuplicates(dc: DataConnect, vars: FindCaptureDuplicatesVariables, options?: useDataConnectQueryOptions<FindCaptureDuplicatesData>): UseDataConnectQueryResult<FindCaptureDuplicatesData, FindCaptureDuplicatesVariables>;

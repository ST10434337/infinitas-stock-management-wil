import { ListHospitalsData, ListInventoryData, ListInvoicesData, ListManufacturersData, ListOrdersData, GetOrderFormDataData, ListQuotesData, ListShipmentsData, SearchProductTraceabilityData, GetCurrentUserData, ListUsersData, UpdateUserStatusData, UpdateUserStatusVariables, UpdateUserRoleData, UpdateUserRoleVariables, UpdateUserData, UpdateUserVariables, CreateManufacturerData, CreateManufacturerVariables, CreateProductData, CreateProductVariables, CreateProductBatchData, CreateProductBatchVariables, CreateInventoryData, CreateInventoryVariables, UpsertInvoiceData, UpsertInvoiceVariables, CreateInvoiceData, CreateInvoiceVariables, UpdateInvoiceData, UpdateInvoiceVariables, CreateOrderData, CreateOrderVariables, UpdateOrderStatusData, UpdateOrderStatusVariables, UpdateOrderData, UpdateOrderVariables, UpsertQuoteData, UpsertQuoteVariables, CreateQuoteData, CreateQuoteVariables, UpdateQuoteData, UpdateQuoteVariables, GetProductByGtinData, GetProductByGtinVariables, ListProductsData, GetProductByBarcodeData, GetProductByBarcodeVariables } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions, UseDataConnectMutationResult, useDataConnectMutationOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult, UseMutationResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useListHospitals(options?: useDataConnectQueryOptions<ListHospitalsData>): UseDataConnectQueryResult<ListHospitalsData, undefined>;
export function useListHospitals(dc: DataConnect, options?: useDataConnectQueryOptions<ListHospitalsData>): UseDataConnectQueryResult<ListHospitalsData, undefined>;

export function useListInventory(options?: useDataConnectQueryOptions<ListInventoryData>): UseDataConnectQueryResult<ListInventoryData, undefined>;
export function useListInventory(dc: DataConnect, options?: useDataConnectQueryOptions<ListInventoryData>): UseDataConnectQueryResult<ListInventoryData, undefined>;

export function useListInvoices(options?: useDataConnectQueryOptions<ListInvoicesData>): UseDataConnectQueryResult<ListInvoicesData, undefined>;
export function useListInvoices(dc: DataConnect, options?: useDataConnectQueryOptions<ListInvoicesData>): UseDataConnectQueryResult<ListInvoicesData, undefined>;

export function useListManufacturers(options?: useDataConnectQueryOptions<ListManufacturersData>): UseDataConnectQueryResult<ListManufacturersData, undefined>;
export function useListManufacturers(dc: DataConnect, options?: useDataConnectQueryOptions<ListManufacturersData>): UseDataConnectQueryResult<ListManufacturersData, undefined>;

export function useListOrders(options?: useDataConnectQueryOptions<ListOrdersData>): UseDataConnectQueryResult<ListOrdersData, undefined>;
export function useListOrders(dc: DataConnect, options?: useDataConnectQueryOptions<ListOrdersData>): UseDataConnectQueryResult<ListOrdersData, undefined>;

export function useGetOrderFormData(options?: useDataConnectQueryOptions<GetOrderFormDataData>): UseDataConnectQueryResult<GetOrderFormDataData, undefined>;
export function useGetOrderFormData(dc: DataConnect, options?: useDataConnectQueryOptions<GetOrderFormDataData>): UseDataConnectQueryResult<GetOrderFormDataData, undefined>;

export function useListQuotes(options?: useDataConnectQueryOptions<ListQuotesData>): UseDataConnectQueryResult<ListQuotesData, undefined>;
export function useListQuotes(dc: DataConnect, options?: useDataConnectQueryOptions<ListQuotesData>): UseDataConnectQueryResult<ListQuotesData, undefined>;

export function useListShipments(options?: useDataConnectQueryOptions<ListShipmentsData>): UseDataConnectQueryResult<ListShipmentsData, undefined>;
export function useListShipments(dc: DataConnect, options?: useDataConnectQueryOptions<ListShipmentsData>): UseDataConnectQueryResult<ListShipmentsData, undefined>;

export function useSearchProductTraceability(options?: useDataConnectQueryOptions<SearchProductTraceabilityData>): UseDataConnectQueryResult<SearchProductTraceabilityData, undefined>;
export function useSearchProductTraceability(dc: DataConnect, options?: useDataConnectQueryOptions<SearchProductTraceabilityData>): UseDataConnectQueryResult<SearchProductTraceabilityData, undefined>;

export function useGetCurrentUser(options?: useDataConnectQueryOptions<GetCurrentUserData>): UseDataConnectQueryResult<GetCurrentUserData, undefined>;
export function useGetCurrentUser(dc: DataConnect, options?: useDataConnectQueryOptions<GetCurrentUserData>): UseDataConnectQueryResult<GetCurrentUserData, undefined>;

export function useListUsers(options?: useDataConnectQueryOptions<ListUsersData>): UseDataConnectQueryResult<ListUsersData, undefined>;
export function useListUsers(dc: DataConnect, options?: useDataConnectQueryOptions<ListUsersData>): UseDataConnectQueryResult<ListUsersData, undefined>;

export function useUpdateUserStatus(options?: useDataConnectMutationOptions<UpdateUserStatusData, FirebaseError, UpdateUserStatusVariables>): UseDataConnectMutationResult<UpdateUserStatusData, UpdateUserStatusVariables>;
export function useUpdateUserStatus(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateUserStatusData, FirebaseError, UpdateUserStatusVariables>): UseDataConnectMutationResult<UpdateUserStatusData, UpdateUserStatusVariables>;

export function useUpdateUserRole(options?: useDataConnectMutationOptions<UpdateUserRoleData, FirebaseError, UpdateUserRoleVariables>): UseDataConnectMutationResult<UpdateUserRoleData, UpdateUserRoleVariables>;
export function useUpdateUserRole(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateUserRoleData, FirebaseError, UpdateUserRoleVariables>): UseDataConnectMutationResult<UpdateUserRoleData, UpdateUserRoleVariables>;

export function useUpdateUser(options?: useDataConnectMutationOptions<UpdateUserData, FirebaseError, UpdateUserVariables>): UseDataConnectMutationResult<UpdateUserData, UpdateUserVariables>;
export function useUpdateUser(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateUserData, FirebaseError, UpdateUserVariables>): UseDataConnectMutationResult<UpdateUserData, UpdateUserVariables>;

export function useCreateManufacturer(options?: useDataConnectMutationOptions<CreateManufacturerData, FirebaseError, CreateManufacturerVariables>): UseDataConnectMutationResult<CreateManufacturerData, CreateManufacturerVariables>;
export function useCreateManufacturer(dc: DataConnect, options?: useDataConnectMutationOptions<CreateManufacturerData, FirebaseError, CreateManufacturerVariables>): UseDataConnectMutationResult<CreateManufacturerData, CreateManufacturerVariables>;

export function useCreateProduct(options?: useDataConnectMutationOptions<CreateProductData, FirebaseError, CreateProductVariables>): UseDataConnectMutationResult<CreateProductData, CreateProductVariables>;
export function useCreateProduct(dc: DataConnect, options?: useDataConnectMutationOptions<CreateProductData, FirebaseError, CreateProductVariables>): UseDataConnectMutationResult<CreateProductData, CreateProductVariables>;

export function useCreateProductBatch(options?: useDataConnectMutationOptions<CreateProductBatchData, FirebaseError, CreateProductBatchVariables>): UseDataConnectMutationResult<CreateProductBatchData, CreateProductBatchVariables>;
export function useCreateProductBatch(dc: DataConnect, options?: useDataConnectMutationOptions<CreateProductBatchData, FirebaseError, CreateProductBatchVariables>): UseDataConnectMutationResult<CreateProductBatchData, CreateProductBatchVariables>;

export function useCreateInventory(options?: useDataConnectMutationOptions<CreateInventoryData, FirebaseError, CreateInventoryVariables>): UseDataConnectMutationResult<CreateInventoryData, CreateInventoryVariables>;
export function useCreateInventory(dc: DataConnect, options?: useDataConnectMutationOptions<CreateInventoryData, FirebaseError, CreateInventoryVariables>): UseDataConnectMutationResult<CreateInventoryData, CreateInventoryVariables>;

export function useUpsertInvoice(options?: useDataConnectMutationOptions<UpsertInvoiceData, FirebaseError, UpsertInvoiceVariables>): UseDataConnectMutationResult<UpsertInvoiceData, UpsertInvoiceVariables>;
export function useUpsertInvoice(dc: DataConnect, options?: useDataConnectMutationOptions<UpsertInvoiceData, FirebaseError, UpsertInvoiceVariables>): UseDataConnectMutationResult<UpsertInvoiceData, UpsertInvoiceVariables>;

export function useCreateInvoice(options?: useDataConnectMutationOptions<CreateInvoiceData, FirebaseError, CreateInvoiceVariables>): UseDataConnectMutationResult<CreateInvoiceData, CreateInvoiceVariables>;
export function useCreateInvoice(dc: DataConnect, options?: useDataConnectMutationOptions<CreateInvoiceData, FirebaseError, CreateInvoiceVariables>): UseDataConnectMutationResult<CreateInvoiceData, CreateInvoiceVariables>;

export function useUpdateInvoice(options?: useDataConnectMutationOptions<UpdateInvoiceData, FirebaseError, UpdateInvoiceVariables>): UseDataConnectMutationResult<UpdateInvoiceData, UpdateInvoiceVariables>;
export function useUpdateInvoice(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateInvoiceData, FirebaseError, UpdateInvoiceVariables>): UseDataConnectMutationResult<UpdateInvoiceData, UpdateInvoiceVariables>;

export function useCreateOrder(options?: useDataConnectMutationOptions<CreateOrderData, FirebaseError, CreateOrderVariables>): UseDataConnectMutationResult<CreateOrderData, CreateOrderVariables>;
export function useCreateOrder(dc: DataConnect, options?: useDataConnectMutationOptions<CreateOrderData, FirebaseError, CreateOrderVariables>): UseDataConnectMutationResult<CreateOrderData, CreateOrderVariables>;

export function useUpdateOrderStatus(options?: useDataConnectMutationOptions<UpdateOrderStatusData, FirebaseError, UpdateOrderStatusVariables>): UseDataConnectMutationResult<UpdateOrderStatusData, UpdateOrderStatusVariables>;
export function useUpdateOrderStatus(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateOrderStatusData, FirebaseError, UpdateOrderStatusVariables>): UseDataConnectMutationResult<UpdateOrderStatusData, UpdateOrderStatusVariables>;

export function useUpdateOrder(options?: useDataConnectMutationOptions<UpdateOrderData, FirebaseError, UpdateOrderVariables>): UseDataConnectMutationResult<UpdateOrderData, UpdateOrderVariables>;
export function useUpdateOrder(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateOrderData, FirebaseError, UpdateOrderVariables>): UseDataConnectMutationResult<UpdateOrderData, UpdateOrderVariables>;

export function useUpsertQuote(options?: useDataConnectMutationOptions<UpsertQuoteData, FirebaseError, UpsertQuoteVariables>): UseDataConnectMutationResult<UpsertQuoteData, UpsertQuoteVariables>;
export function useUpsertQuote(dc: DataConnect, options?: useDataConnectMutationOptions<UpsertQuoteData, FirebaseError, UpsertQuoteVariables>): UseDataConnectMutationResult<UpsertQuoteData, UpsertQuoteVariables>;

export function useCreateQuote(options?: useDataConnectMutationOptions<CreateQuoteData, FirebaseError, CreateQuoteVariables>): UseDataConnectMutationResult<CreateQuoteData, CreateQuoteVariables>;
export function useCreateQuote(dc: DataConnect, options?: useDataConnectMutationOptions<CreateQuoteData, FirebaseError, CreateQuoteVariables>): UseDataConnectMutationResult<CreateQuoteData, CreateQuoteVariables>;

export function useUpdateQuote(options?: useDataConnectMutationOptions<UpdateQuoteData, FirebaseError, UpdateQuoteVariables>): UseDataConnectMutationResult<UpdateQuoteData, UpdateQuoteVariables>;
export function useUpdateQuote(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateQuoteData, FirebaseError, UpdateQuoteVariables>): UseDataConnectMutationResult<UpdateQuoteData, UpdateQuoteVariables>;

export function useGetProductByGtin(vars: GetProductByGtinVariables, options?: useDataConnectQueryOptions<GetProductByGtinData>): UseDataConnectQueryResult<GetProductByGtinData, GetProductByGtinVariables>;
export function useGetProductByGtin(dc: DataConnect, vars: GetProductByGtinVariables, options?: useDataConnectQueryOptions<GetProductByGtinData>): UseDataConnectQueryResult<GetProductByGtinData, GetProductByGtinVariables>;

export function useListProducts(options?: useDataConnectQueryOptions<ListProductsData>): UseDataConnectQueryResult<ListProductsData, undefined>;
export function useListProducts(dc: DataConnect, options?: useDataConnectQueryOptions<ListProductsData>): UseDataConnectQueryResult<ListProductsData, undefined>;

export function useGetProductByBarcode(vars: GetProductByBarcodeVariables, options?: useDataConnectQueryOptions<GetProductByBarcodeData>): UseDataConnectQueryResult<GetProductByBarcodeData, GetProductByBarcodeVariables>;
export function useGetProductByBarcode(dc: DataConnect, vars: GetProductByBarcodeVariables, options?: useDataConnectQueryOptions<GetProductByBarcodeData>): UseDataConnectQueryResult<GetProductByBarcodeData, GetProductByBarcodeVariables>;

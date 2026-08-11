import { ListInventoryData, ListInvoicesData, ListOrdersData, ListQuotesData, ListShipmentsData, SearchProductTraceabilityData, GetCurrentUserData, ListUsersData, UpdateUserStatusData, UpdateUserStatusVariables, GetProductByGtinData, GetProductByGtinVariables } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions, UseDataConnectMutationResult, useDataConnectMutationOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult, UseMutationResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useListInventory(options?: useDataConnectQueryOptions<ListInventoryData>): UseDataConnectQueryResult<ListInventoryData, undefined>;
export function useListInventory(dc: DataConnect, options?: useDataConnectQueryOptions<ListInventoryData>): UseDataConnectQueryResult<ListInventoryData, undefined>;

export function useListInvoices(options?: useDataConnectQueryOptions<ListInvoicesData>): UseDataConnectQueryResult<ListInvoicesData, undefined>;
export function useListInvoices(dc: DataConnect, options?: useDataConnectQueryOptions<ListInvoicesData>): UseDataConnectQueryResult<ListInvoicesData, undefined>;

export function useListOrders(options?: useDataConnectQueryOptions<ListOrdersData>): UseDataConnectQueryResult<ListOrdersData, undefined>;
export function useListOrders(dc: DataConnect, options?: useDataConnectQueryOptions<ListOrdersData>): UseDataConnectQueryResult<ListOrdersData, undefined>;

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

export function useGetProductByGtin(vars: GetProductByGtinVariables, options?: useDataConnectQueryOptions<GetProductByGtinData>): UseDataConnectQueryResult<GetProductByGtinData, GetProductByGtinVariables>;
export function useGetProductByGtin(dc: DataConnect, vars: GetProductByGtinVariables, options?: useDataConnectQueryOptions<GetProductByGtinData>): UseDataConnectQueryResult<GetProductByGtinData, GetProductByGtinVariables>;

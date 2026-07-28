import { ListInventoryData, GetProductByGtinData, GetProductByGtinVariables } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useListInventory(options?: useDataConnectQueryOptions<ListInventoryData>): UseDataConnectQueryResult<ListInventoryData, undefined>;
export function useListInventory(dc: DataConnect, options?: useDataConnectQueryOptions<ListInventoryData>): UseDataConnectQueryResult<ListInventoryData, undefined>;

export function useGetProductByGtin(vars: GetProductByGtinVariables, options?: useDataConnectQueryOptions<GetProductByGtinData>): UseDataConnectQueryResult<GetProductByGtinData, GetProductByGtinVariables>;
export function useGetProductByGtin(dc: DataConnect, vars: GetProductByGtinVariables, options?: useDataConnectQueryOptions<GetProductByGtinData>): UseDataConnectQueryResult<GetProductByGtinData, GetProductByGtinVariables>;

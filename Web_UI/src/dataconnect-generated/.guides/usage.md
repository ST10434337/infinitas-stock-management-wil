# Basic Usage

Always prioritize using a supported framework over using the generated SDK
directly. Supported frameworks simplify the developer experience and help ensure
best practices are followed.




### React
For each operation, there is a wrapper hook that can be used to call the operation.

Here are all of the hooks that get generated:
```ts
import { useListHospitals, useListInventoryLocations, useListInventory, useListInvoices, useGetInvoiceFormData, useGetInvoiceByNumber, useGetInvoiceById, useCreateManufacturerRecord, useDeleteManufacturerRecord, useCreateSupplierRecord } from '@dataconnect/generated/react';
// The types of these hooks are available in react/index.d.ts

const { data, isPending, isSuccess, isError, error } = useListHospitals();

const { data, isPending, isSuccess, isError, error } = useListInventoryLocations();

const { data, isPending, isSuccess, isError, error } = useListInventory();

const { data, isPending, isSuccess, isError, error } = useListInvoices();

const { data, isPending, isSuccess, isError, error } = useGetInvoiceFormData();

const { data, isPending, isSuccess, isError, error } = useGetInvoiceByNumber(getInvoiceByNumberVars);

const { data, isPending, isSuccess, isError, error } = useGetInvoiceById(getInvoiceByIdVars);

const { data, isPending, isSuccess, isError, error } = useCreateManufacturerRecord(createManufacturerRecordVars);

const { data, isPending, isSuccess, isError, error } = useDeleteManufacturerRecord(deleteManufacturerRecordVars);

const { data, isPending, isSuccess, isError, error } = useCreateSupplierRecord(createSupplierRecordVars);

```

Here's an example from a different generated SDK:

```ts
import { useListAllMovies } from '@dataconnect/generated/react';

function MyComponent() {
  const { isLoading, data, error } = useListAllMovies();
  if(isLoading) {
    return <div>Loading...</div>
  }
  if(error) {
    return <div> An Error Occurred: {error} </div>
  }
}

// App.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MyComponent from './my-component';

function App() {
  const queryClient = new QueryClient();
  return <QueryClientProvider client={queryClient}>
    <MyComponent />
  </QueryClientProvider>
}
```



## Advanced Usage
If a user is not using a supported framework, they can use the generated SDK directly.

Here's an example of how to use it with the first 5 operations:

```js
import { listHospitals, listInventoryLocations, listInventory, listInvoices, getInvoiceFormData, getInvoiceByNumber, getInvoiceById, createManufacturerRecord, deleteManufacturerRecord, createSupplierRecord } from '@dataconnect/generated';


// Operation ListHospitals: 
const { data } = await ListHospitals(dataConnect);

// Operation ListInventoryLocations: 
const { data } = await ListInventoryLocations(dataConnect);

// Operation ListInventory: 
const { data } = await ListInventory(dataConnect);

// Operation ListInvoices: 
const { data } = await ListInvoices(dataConnect);

// Operation GetInvoiceFormData: 
const { data } = await GetInvoiceFormData(dataConnect);

// Operation GetInvoiceByNumber:  For variables, look at type GetInvoiceByNumberVars in ../index.d.ts
const { data } = await GetInvoiceByNumber(dataConnect, getInvoiceByNumberVars);

// Operation GetInvoiceById:  For variables, look at type GetInvoiceByIdVars in ../index.d.ts
const { data } = await GetInvoiceById(dataConnect, getInvoiceByIdVars);

// Operation CreateManufacturerRecord:  For variables, look at type CreateManufacturerRecordVars in ../index.d.ts
const { data } = await CreateManufacturerRecord(dataConnect, createManufacturerRecordVars);

// Operation DeleteManufacturerRecord:  For variables, look at type DeleteManufacturerRecordVars in ../index.d.ts
const { data } = await DeleteManufacturerRecord(dataConnect, deleteManufacturerRecordVars);

// Operation CreateSupplierRecord:  For variables, look at type CreateSupplierRecordVars in ../index.d.ts
const { data } = await CreateSupplierRecord(dataConnect, createSupplierRecordVars);


```
# Basic Usage

Always prioritize using a supported framework over using the generated SDK
directly. Supported frameworks simplify the developer experience and help ensure
best practices are followed.




### React
For each operation, there is a wrapper hook that can be used to call the operation.

Here are all of the hooks that get generated:
```ts
import { useListInventory, useListInvoices, useListOrders, useListQuotes, useListShipments, useSearchProductTraceability, useGetCurrentUser, useListUsers, useUpdateUserStatus, useCreateManufacturer } from '@dataconnect/generated/react';
// The types of these hooks are available in react/index.d.ts

const { data, isPending, isSuccess, isError, error } = useListInventory();

const { data, isPending, isSuccess, isError, error } = useListInvoices();

const { data, isPending, isSuccess, isError, error } = useListOrders();

const { data, isPending, isSuccess, isError, error } = useListQuotes();

const { data, isPending, isSuccess, isError, error } = useListShipments();

const { data, isPending, isSuccess, isError, error } = useSearchProductTraceability();

const { data, isPending, isSuccess, isError, error } = useGetCurrentUser();

const { data, isPending, isSuccess, isError, error } = useListUsers();

const { data, isPending, isSuccess, isError, error } = useUpdateUserStatus(updateUserStatusVars);

const { data, isPending, isSuccess, isError, error } = useCreateManufacturer(createManufacturerVars);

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
import { listInventory, listInvoices, listOrders, listQuotes, listShipments, searchProductTraceability, getCurrentUser, listUsers, updateUserStatus, createManufacturer } from '@dataconnect/generated';


// Operation ListInventory: 
const { data } = await ListInventory(dataConnect);

// Operation ListInvoices: 
const { data } = await ListInvoices(dataConnect);

// Operation ListOrders: 
const { data } = await ListOrders(dataConnect);

// Operation ListQuotes: 
const { data } = await ListQuotes(dataConnect);

// Operation ListShipments: 
const { data } = await ListShipments(dataConnect);

// Operation SearchProductTraceability: 
const { data } = await SearchProductTraceability(dataConnect);

// Operation GetCurrentUser: 
const { data } = await GetCurrentUser(dataConnect);

// Operation ListUsers: 
const { data } = await ListUsers(dataConnect);

// Operation UpdateUserStatus:  For variables, look at type UpdateUserStatusVars in ../index.d.ts
const { data } = await UpdateUserStatus(dataConnect, updateUserStatusVars);

// Operation CreateManufacturer:  For variables, look at type CreateManufacturerVars in ../index.d.ts
const { data } = await CreateManufacturer(dataConnect, createManufacturerVars);


```
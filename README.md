# Healthcare Doctor Dashboard

A robust and highly optimized Patient Management Dashboard built using **React**, **Redux**, and **Redux-Saga**. This application is designed for real-world scenarios where doctors manage patients efficiently, handling data through reliable side-effect modeling.

## 🚀 Features

### 1. Performance Optimized Pagination
Instead of fetching data from the server every time a user changes the page, the application fetches 10 records initially via Redux-Saga. The Redux state caches all 10 records, but the UI component (`PatientList.js`) only slices and displays 5 patients per page. Navigating explicitly reads from the cached store, completely eliminating unnecessary API overhead.

### 2. Offline Patient Registration Queue
The dashboard gracefully handles network drops via LocalStorage integration.
- **Online:** Form submissions instantly trigger the API and successfully save the patient.
- **Offline:** The requested payload is queued natively into Redux State and persisted in `localStorage`. 
- **Auto-Sync:** The app listens for the `window.online` event. Upon internet connection restoration, Redux-Saga dispatches a worker to systematically process the `offlineQueue`, syncing all backlog sequentially until cleared.

### 3. API Request Cancellation 
Navigating quickly between patients could cause race conditions where older API requests resolve after newer ones. We use `takeLatest(FETCH_PATIENT_DETAILS)` in Redux-Saga. If a doctor clicks "Patient A" and then immediately "Patient B", Redux-Saga will intrinsically *cancel* the "Patient A" API task and only yield the results of the newly requested "Patient B".

## 🏗 Redux Saga Architecture

The project splits state management logically:
* **`actions.js`**: Standard synchronous action creators.
* **`reducer.js`**: Pure functions reacting to Actions containing `payloads` (e.g. updating patient array, pagination pointer, offline queue list).
* **`saga.js`**: The asynchronous heart.
    * `takeLatest` avoids race-conditions for single-shot updates or queries.
    * `takeEvery` combined with sequential `yield call()` ensures queues are processed reliably without missing items. 
* **`store.js`**: Combines the reducer and Saga middleware.

## 💻 Project Setup Instructions

1. **Install Dependencies**
   Navigate to the project root and install:
   ```bash
   npm install
   ```

2. **Start the Application**
   Run the local development server:
   ```bash
   npm start
   ```

3. **Verify Functionality:**
    - Examine Redux DevTools to see exactly 10 patients fetched.
    - Click "Next Page" and observe no network requests.
    - Go to DevTools -> Network -> Offiline. Register a patient and see them added to the local queue. Turn Network Online and observe the queue process.
    - Click rapidly on different patients in the list and watch the Saga cancel older specific `takeLatest` requests.

## Tech Stack
* React 19 / Functional Components
* Redux
* Redux-Saga
* Axios
* DummyJSON API
* CSS Variables & Glassmorphism Aesthetics

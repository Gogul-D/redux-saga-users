import {
  call, put, takeLatest, takeEvery,
  delay, cancelled, select, race, fork, debounce
} from 'redux-saga/effects';
import axios from 'axios';
import {
  setPatients, setPrefetch, setTotalPatientsCount,
  queuePatientForm, clearOfflineQueue,
  setPatientDetails, setLoading, setError,
  nextPage, previousPage,
  cachePageData,
  setSearchResults, setSearchQuery, clearSearch,
} from './patientSlice';
import { withRetry } from '../utils/sagaHelpers';

// ─── Action Type Constants ────────────────────────────────────────────────────
export const FETCH_PATIENTS          = 'FETCH_PATIENTS';
export const FETCH_NEXT_PAGE         = 'FETCH_NEXT_PAGE';
export const FETCH_PREVIOUS_PAGE     = 'FETCH_PREVIOUS_PAGE';
export const SUBMIT_PATIENT_FORM     = 'SUBMIT_PATIENT_FORM';
export const PROCESS_OFFLINE_QUEUE   = 'PROCESS_OFFLINE_QUEUE';
export const FETCH_PATIENT_DETAILS   = 'FETCH_PATIENT_DETAILS';
export const SEARCH_PATIENTS         = 'SEARCH_PATIENTS';
export const CLEAR_SEARCH            = 'CLEAR_SEARCH';

// ─── Action Creators ──────────────────────────────────────────────────────────
export const fetchPatients         = ()       => ({ type: FETCH_PATIENTS });
export const fetchNextPageAction   = ()       => ({ type: FETCH_NEXT_PAGE });
export const fetchPreviousPageAction = ()     => ({ type: FETCH_PREVIOUS_PAGE });
export const submitPatientForm     = (data)   => ({ type: SUBMIT_PATIENT_FORM, payload: data });
export const fetchPatientDetails   = (id)     => ({ type: FETCH_PATIENT_DETAILS, payload: id });

// ─── API Layer ────────────────────────────────────────────────────────────────
const api = {
  fetchPatients:      (limit, skip, signal) =>
    axios.get(`https://dummyjson.com/users?limit=${limit}&skip=${skip}`, { signal }),
  submitPatient:      (data, signal) =>
    axios.post('https://dummyjson.com/users/add', data, { signal }),
  fetchPatientDetails:(id, signal) =>
    axios.get(`https://dummyjson.com/users/${id}`, { signal }),
  searchPatients:     (query, signal) =>
    axios.get(`https://dummyjson.com/users/search?q=${query}`, { signal }),
};

// ─── Helper: map raw user → patient ──────────────────────────────────────────
const mapUser = (u) => ({
  id: u.id,
  name: `${u.firstName} ${u.lastName}`,
  age: u.age,
  disease: 'Diagnosing...',
  doctorAssigned: 'Dr. Smith',
});

// ─── Saga: Initial fetch ──────────────────────────────────────────────────────
export function* fetchPatientsSaga() {
  try {
    yield put(setLoading(true));
    yield delay(300);

    const response = yield* withRetry(() => api.fetchPatients(10, 0));

    const mappedData = response.data.users.map(mapUser);

    yield put(setTotalPatientsCount(response.data.total));

    const firstPage = mappedData.slice(0, 5);
    const secondPage = mappedData.slice(5, 10);

    yield put(setPatients(firstPage));
    yield put(setPrefetch(secondPage));

    // Cache page 1 and page 2 immediately
    yield put(cachePageData({ page: 1, data: firstPage }));
    yield put(cachePageData({ page: 2, data: secondPage }));

    yield put(setLoading(false));
  } catch (error) {
    yield put(setError(error.message));
  }
}

// ─── Saga: Background prefetch worker ────────────────────────────────────────
function* fetchAndStorePrefetch(page, skip) {
  try {
    const { response, timeout } = yield race({
      response: call(() => api.fetchPatients(5, skip)),
      timeout:  delay(5000),
    });

    if (timeout) {
      console.warn('[Prefetch] Timed out — next page may load slower.');
      return;
    }

    const mappedData = response.data.users.map(mapUser);
    yield put(setPrefetch(mappedData));
    yield put(cachePageData({ page, data: mappedData }));
  } catch (error) {
    console.error('[Prefetch] Background fetch failed:', error);
  }
}

// ─── Saga: Next page ──────────────────────────────────────────────────────────
export function* handleNextPageSaga() {
  try {
    const { prefetch, currentPage, pageCache } = yield select((s) => s.patients);
    const nextPageNum = currentPage + 1;

    // Cache hit? Instant — no API call needed
    if (pageCache[nextPageNum]) {
      yield put(setPatients(pageCache[nextPageNum]));
      yield put(nextPage());

      // Still prefetch the page after next if not cached
      const afterNext = nextPageNum + 1;
      if (!pageCache[afterNext]) {
        yield fork(fetchAndStorePrefetch, afterNext, (afterNext - 1) * 5);
      }
      return;
    }

    // Use already-prefetched data (instant UI update)
    yield put(setPatients(prefetch));
    yield put(nextPage());

    // Background: fetch the page after next
    const afterNext = nextPageNum + 1;
    if (!pageCache[afterNext]) {
      yield fork(fetchAndStorePrefetch, afterNext, (afterNext - 1) * 5);
    }
  } catch (error) {
    yield put(setError(error.message));
  }
}

// ─── Saga: Previous page ──────────────────────────────────────────────────────
export function* handlePreviousPageSaga() {
  try {
    const { currentPage, patients, pageCache } = yield select((s) => s.patients);
    const prevPageNum = currentPage - 1;

    yield put(previousPage());

    // Cache hit? Instant — no API call
    if (pageCache[prevPageNum]) {
      yield put(setPatients(pageCache[prevPageNum]));
      // Keep current page data as prefetch (going forward will be instant too)
      yield put(setPrefetch(patients));
      return;
    }

    // Cache miss — fetch from API
    yield put(setLoading(true));

    const response = yield* withRetry(
      () => api.fetchPatients(5, (prevPageNum - 1) * 5)
    );

    const mappedData = response.data.users.map(mapUser);
    yield put(setPatients(mappedData));
    yield put(cachePageData({ page: prevPageNum, data: mappedData }));
    yield put(setPrefetch(patients)); // current page becomes prefetch
    yield put(setLoading(false));
  } catch (error) {
    yield put(setError(error.message));
  }
}

// ─── Saga: Submit patient form ────────────────────────────────────────────────
export function* submitPatientFormSaga(action) {
  try {
    if (!navigator.onLine) {
      yield put(queuePatientForm(action.payload));
      return;
    }

    yield put(setLoading(true));
    yield delay(300);
    yield* withRetry(() => api.submitPatient(action.payload));
    yield put(setLoading(false));
  } catch (error) {
    yield put(setError(error.message));
  }
}

// ─── Saga: Process offline queue ─────────────────────────────────────────────
export function* processOfflineQueueSaga() {
  try {
    const queueString = localStorage.getItem('offlineQueue');
    if (!queueString) return;

    const queue = JSON.parse(queueString) || [];
    if (queue.length === 0) return;

    yield put(setLoading(true));

    for (const patient of queue) {
      yield delay(200);
      yield* withRetry(() => api.submitPatient(patient));
    }

    yield put(clearOfflineQueue());
    yield put(setLoading(false));
  } catch (error) {
    yield put(setError('Failed to sync offline queue'));
  }
}

// ─── Saga: Fetch patient details (with AbortController + retry) ───────────────
export function* fetchPatientDetailsSaga(action) {
  const controller = new AbortController();

  try {
    yield put(setLoading(true));
    yield delay(500);

    const { response, timeout } = yield race({
      response: call(() => api.fetchPatientDetails(action.payload, controller.signal)),
      timeout:  delay(5000),
    });

    if (timeout) {
      controller.abort();
      throw new Error('Fetching patient details timed out.');
    }

    const u = response.data;
    yield put(setPatientDetails({
      id:         u.id,
      name:       `${u.firstName} ${u.lastName}`,
      age:        u.age,
      email:      u.email,
      phone:      u.phone,
      bloodGroup: u.bloodGroup,
      image:      u.image,
    }));
  } catch (error) {
    if (!axios.isCancel(error)) {
      yield put(setError(error.message));
    }
  } finally {
    if (yield cancelled()) {
      controller.abort(); // True network-level cancel
      console.log(`[SAGA] Request for patient ${action.payload} cancelled at network level.`);
    }
  }
}

// ─── Saga: Debounced search ───────────────────────────────────────────────────
function* searchPatientsSaga(action) {
  const query = action.payload?.trim();
  if (!query) return;

  try {
    yield put(setSearchQuery(query));
    yield put(setLoading(true));

    const { response, timeout } = yield race({
      response: call(() => api.searchPatients(query)),
      timeout:  delay(5000),
    });

    if (timeout) {
      throw new Error('Search timed out. Please try again.');
    }

    const mappedData = response.data.users.map(mapUser);
    yield put(setSearchResults(mappedData));
  } catch (error) {
    if (!axios.isCancel(error)) {
      yield put(setError(error.message));
    }
  }
}

function* clearSearchSaga() {
  yield put(clearSearch());
}

// ─── Root Saga ────────────────────────────────────────────────────────────────
export function* rootSaga() {
  yield takeLatest(FETCH_PATIENTS,        fetchPatientsSaga);
  yield takeLatest(FETCH_NEXT_PAGE,       handleNextPageSaga);
  yield takeLatest(FETCH_PREVIOUS_PAGE,   handlePreviousPageSaga);
  yield takeLatest(SUBMIT_PATIENT_FORM,   submitPatientFormSaga);
  yield takeLatest(FETCH_PATIENT_DETAILS, fetchPatientDetailsSaga);
  yield takeEvery('TRY_PROCESS_OFFLINE_QUEUE', processOfflineQueueSaga);

  // Debounced search — waits 400ms after last keystroke before calling API
  yield debounce(400, SEARCH_PATIENTS, searchPatientsSaga);
  yield takeEvery(CLEAR_SEARCH, clearSearchSaga);
}

import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  patients: [],
  prefetch: [],
  currentPage: 1,
  totalPatientsCount: 0,
  patientDetails: null,
  offlineQueue: JSON.parse(localStorage.getItem('offlineQueue')) || [],
  loading: false,
  error: null,
  // Page cache — stores fetched pages so we don't re-fetch visited pages
  pageCache: {},
  // Search state
  searchResults: [],
  isSearching: false,
  searchQuery: '',
};

const patientSlice = createSlice({
  name: 'patients',
  initialState,
  reducers: {
    setPatients(state, action) {
      state.patients = action.payload;
      state.loading = false;
      state.error = null;
    },
    setPrefetch(state, action) {
      state.prefetch = action.payload;
      state.loading = false;
    },
    setTotalPatientsCount(state, action) {
      state.totalPatientsCount = action.payload;
    },
    nextPage(state) {
      state.currentPage += 1;
    },
    previousPage(state) {
      state.currentPage -= 1;
    },
    queuePatientForm(state, action) {
      state.offlineQueue.push(action.payload);
      localStorage.setItem('offlineQueue', JSON.stringify(state.offlineQueue));
    },
    clearOfflineQueue(state) {
      state.offlineQueue = [];
      localStorage.removeItem('offlineQueue');
    },
    setPatientDetails(state, action) {
      state.patientDetails = action.payload;
      state.loading = false;
      state.error = null;
    },
    setLoading(state, action) {
      state.loading = action.payload;
    },
    setError(state, action) {
      state.error = action.payload;
      state.loading = false;
    },
    // Cache a page's patient data by page number
    cachePageData(state, action) {
      const { page, data } = action.payload;
      state.pageCache[page] = data;
    },
    // Search reducers
    setSearchResults(state, action) {
      state.searchResults = action.payload;
      state.isSearching = true;
      state.loading = false;
    },
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
    },
    clearSearch(state) {
      state.searchResults = [];
      state.isSearching = false;
      state.searchQuery = '';
    },
  }
});

export const {
  setPatients,
  setPrefetch,
  setTotalPatientsCount,
  nextPage,
  previousPage,
  queuePatientForm,
  clearOfflineQueue,
  setPatientDetails,
  setLoading,
  setError,
  cachePageData,
  setSearchResults,
  setSearchQuery,
  clearSearch,
} = patientSlice.actions;

export default patientSlice.reducer;

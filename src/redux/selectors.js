import { createSelector } from '@reduxjs/toolkit';

const selectPatientsState = (state) => state.patients;

export const selectCurrentPatients = createSelector(
  selectPatientsState,
  (state) => state.patients
);

export const selectPrefetch = createSelector(
  selectPatientsState,
  (state) => state.prefetch
);

export const selectCurrentPage = createSelector(
  selectPatientsState,
  (state) => state.currentPage
);

export const selectTotalPatientsCount = createSelector(
  selectPatientsState,
  (state) => state.totalPatientsCount
);

export const selectPatientDetails = createSelector(
  selectPatientsState,
  (state) => state.patientDetails
);

export const selectIsLoading = createSelector(
  selectPatientsState,
  (state) => state.loading
);

export const selectError = createSelector(
  selectPatientsState,
  (state) => state.error
);

export const selectOfflineQueue = createSelector(
  selectPatientsState,
  (state) => state.offlineQueue
);

export const selectPageCache = createSelector(
  selectPatientsState,
  (state) => state.pageCache
);

export const selectSearchResults = createSelector(
  selectPatientsState,
  (state) => state.searchResults
);

export const selectIsSearching = createSelector(
  selectPatientsState,
  (state) => state.isSearching
);

export const selectSearchQuery = createSelector(
  selectPatientsState,
  (state) => state.searchQuery
);

// Derived selector — total pages count
export const selectTotalPages = createSelector(
  selectTotalPatientsCount,
  (total) => Math.ceil((total || 1) / 5)
);

// Derived selector — displayed patients (search results or normal list)
export const selectDisplayedPatients = createSelector(
  selectCurrentPatients,
  selectSearchResults,
  selectIsSearching,
  (patients, searchResults, isSearching) =>
    isSearching ? searchResults : patients
);

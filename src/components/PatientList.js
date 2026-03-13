import { useEffect, useCallback, memo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPatients, fetchPatientDetails, fetchNextPageAction, fetchPreviousPageAction } from '../redux/saga';
import { SEARCH_PATIENTS, CLEAR_SEARCH } from '../redux/saga';
import {
  selectDisplayedPatients,
  selectCurrentPage,
  selectIsLoading,
  selectPatientDetails,
  selectTotalPages,
  selectIsSearching,
  selectSearchQuery,
} from '../redux/selectors';

const PatientItem = memo(({ patient, isActive, onSelect }) => (
  <div
    className={`patient-item ${isActive ? 'active' : ''}`}
    onClick={() => onSelect(patient.id)}
  >
    <div className="avatar">{patient.name.charAt(0)}</div>
    <div className="patient-info">
      <h3>{patient.name}</h3>
      <p>Assigned to {patient.doctorAssigned}</p>
    </div>
    <div className="patient-meta">
      <span className="badge">{patient.disease}</span>
    </div>
  </div>
));

const PatientList = memo(() => {
  const dispatch = useDispatch();

  const patients    = useSelector(selectDisplayedPatients);
  const currentPage = useSelector(selectCurrentPage);
  const loading     = useSelector(selectIsLoading);
  const selected    = useSelector(selectPatientDetails);
  const totalPages  = useSelector(selectTotalPages);
  const isSearching = useSelector(selectIsSearching);
  const searchQuery = useSelector(selectSearchQuery);

  useEffect(() => {
    if (patients.length === 0 && !isSearching) {
      dispatch(fetchPatients());
    }
  }, [dispatch, patients.length, isSearching]);

  const handleNext     = useCallback(() => dispatch(fetchNextPageAction()),     [dispatch]);
  const handlePrev     = useCallback(() => dispatch(fetchPreviousPageAction()), [dispatch]);
  const handleSelect   = useCallback((id) => dispatch(fetchPatientDetails(id)), [dispatch]);
  const handleClear    = useCallback(() => dispatch({ type: CLEAR_SEARCH }),    [dispatch]);

  const handleSearch = useCallback((e) => {
    const q = e.target.value;
    if (q.trim() === '') {
      dispatch({ type: CLEAR_SEARCH });
    } else {
      dispatch({ type: SEARCH_PATIENTS, payload: q });
    }
  }, [dispatch]);

  return (
    <div className="card list-card">
      {/* Header */}
      <div className="card-header">
        <h2 className="title">
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
          Patient Directory
        </h2>
        {loading && <div className="spinner-small" />}
      </div>

      {/* Search */}
      <div className="search-wrapper">
        <svg className="search-icon" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          className="search-input"
          type="text"
          placeholder="Search patients..."
          defaultValue={searchQuery}
          onChange={handleSearch}
        />
        {isSearching && (
          <button className="search-clear" onClick={handleClear} title="Clear search">✕</button>
        )}
      </div>

      {/* Body */}
      {patients.length === 0 && loading ? (
        <div className="loading-state">
          <div className="spinner" />
          <p>Fetching patient records…</p>
        </div>
      ) : patients.length === 0 && isSearching ? (
        <div className="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <p>No patients found for <strong>"{searchQuery}"</strong></p>
          <button className="btn-outline" onClick={handleClear}>Clear Search</button>
        </div>
      ) : (
        <>
          <div className="patient-list">
            {patients.map((p) => (
              <PatientItem
                key={p.id}
                patient={p}
                isActive={selected?.id === p.id}
                onSelect={handleSelect}
              />
            ))}
          </div>

          {!isSearching && (
            <div className="pagination">
              <button className="btn-outline" onClick={handlePrev} disabled={currentPage === 1}>
                ← Prev
              </button>
              <span className="page-indicator">
                {currentPage} / {totalPages}
              </span>
              <button className="btn-outline" onClick={handleNext} disabled={currentPage >= totalPages}>
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
});

export default PatientList;

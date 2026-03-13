import { memo } from 'react';
import { useSelector } from 'react-redux';
import { selectPatientDetails, selectIsLoading } from '../redux/selectors';

const PatientDetails = memo(() => {
  const patientDetails = useSelector(selectPatientDetails);
  const loading        = useSelector(selectIsLoading);

  return (
    <div className="card details-card">
      {/* Header */}
      <div className="card-header">
        <h2 className="title">
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
          </svg>
          Patient Overview
        </h2>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="spinner" />
          <p>Loading patient details…</p>
        </div>
      ) : !patientDetails ? (
        <div className="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
          <p>Select a patient from the directory to view their full medical profile.</p>
        </div>
      ) : (
        <div className="details-content">
          {/* Hero section */}
          <div className="details-hero">
            {patientDetails.image ? (
              <img
                src={patientDetails.image}
                alt={patientDetails.name}
                className="large-avatar"
              />
            ) : (
              <div
                className="large-avatar"
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '2.5rem', fontWeight: '800',
                  background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                  color: 'white',
                }}
              >
                {patientDetails.name.charAt(0)}
              </div>
            )}
            <div className="details-hero-text">
              <h3>{patientDetails.name}</h3>
              <span className="badge">
                ID #{String(patientDetails.id).padStart(4, '0')}
              </span>
            </div>
          </div>

          {/* Info grid */}
          <div className="details-grid">
            <div className="detail-item">
              <strong>Age</strong>
              <p>{patientDetails.age} yrs</p>
            </div>
            <div className="detail-item">
              <strong>Blood Group</strong>
              <p>{patientDetails.bloodGroup || '—'}</p>
            </div>
            <div className="detail-item">
              <strong>Email</strong>
              <p>{patientDetails.email || '—'}</p>
            </div>
            <div className="detail-item">
              <strong>Phone</strong>
              <p>{patientDetails.phone || '—'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default PatientDetails;

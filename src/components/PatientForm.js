import { useState, useCallback, memo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { submitPatientForm } from '../redux/saga';
import { selectOfflineQueue } from '../redux/selectors';

const PatientForm = memo(() => {
  const dispatch = useDispatch();
  const offlineQueue = useSelector(selectOfflineQueue);

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    disease: '',
    doctorAssigned: ''
  });

  const handleChange = useCallback((e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }, []);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    if (!formData.name || !formData.age) return;
    dispatch(submitPatientForm(formData));
    setFormData({ name: '', age: '', disease: '', doctorAssigned: '' });
  }, [dispatch, formData]);

  return (
    <div className="card form-card">
      <div className="card-header">
        <h2 className="title">
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--accent-primary)' }}>
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
          Register Appointment
        </h2>
      </div>

      {offlineQueue && offlineQueue.length > 0 && (
        <div className="alert-warning">
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
            <line x1="12" y1="9" x2="12" y2="13"></line>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
          <span><strong>Offline Queue:</strong> {offlineQueue.length} appointment(s) waiting to sync.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="patient-form">
        <div className="form-group">
          <label>Full Patient Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. John Doe"
            required
          />
        </div>
        <div className="form-group">
          <label>Age</label>
          <input
            type="number"
            name="age"
            value={formData.age}
            onChange={handleChange}
            placeholder="e.g. 45"
            required
          />
        </div>
        <div className="form-group">
          <label>Primary Diagnosis / Disease</label>
          <input
            type="text"
            name="disease"
            value={formData.disease}
            onChange={handleChange}
            placeholder="e.g. Type 2 Diabetes"
            required
          />
        </div>
        <div className="form-group">
          <label>Doctor Assigned</label>
          <select
            name="doctorAssigned"
            value={formData.doctorAssigned}
            onChange={handleChange}
            required
          >
            <option value="" disabled>Select a doctor...</option>
            <option value="Dr. Gregory House">Dr. Gregory House</option>
            <option value="Dr. Meredith Grey">Dr. Meredith Grey</option>
            <option value="Dr. John Dorian">Dr. John Dorian</option>
            <option value="Dr. Allison Cameron">Dr. Allison Cameron</option>
            <option value="Dr. Shaun Murphy">Dr. Shaun Murphy</option>
          </select>
        </div>

        <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
          Submit Appointment
        </button>
      </form>
    </div>
  );
});

export default PatientForm;

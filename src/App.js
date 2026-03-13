import { lazy, Suspense, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';

const PatientList = lazy(() => import('./components/PatientList'));
const PatientForm = lazy(() => import('./components/PatientForm'));
const PatientDetails = lazy(() => import('./components/PatientDetails'));

const PageSpinner = () => (
  <div className="loading-state">
    <div className="spinner"></div>
    <p>Loading...</p>
  </div>
);

function App() {
  const dispatch = useDispatch();
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      dispatch({ type: 'TRY_PROCESS_OFFLINE_QUEUE' });
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (navigator.onLine) {
      dispatch({ type: 'TRY_PROCESS_OFFLINE_QUEUE' });
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [dispatch]);

  return (
    <Router>
      <div className="layout">
        <div className="blobs">
          <div className="blob-1"></div>
          <div className="blob-2"></div>
        </div>

        <div className="app-container">
          <header className="app-header">
            <div className="brand">
              <div className="logo-icon">
                <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
                </svg>
              </div>
              <h1>PulseCare Doctor Dashboard</h1>
            </div>

            <nav className="top-nav">
              <NavLink
                to="/"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                end
              >
                Patient Directory
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Register Appointment
              </NavLink>
            </nav>

            <div className={`network-status ${isOnline ? 'online' : 'offline'}`}>
              <span className="pulse-dot"></span>
              {isOnline ? 'Online - Synced' : 'Offline Mode Active'}
            </div>
          </header>

          <main className="dashboard-content">
            <Suspense fallback={<PageSpinner />}>
              <Routes>
                <Route path="/" element={
                  <div className="dashboard-grid">
                    <div className="sidebar-col">
                      <ErrorBoundary title="Failed to load Patient Directory">
                        <PatientList />
                      </ErrorBoundary>
                    </div>
                    <div className="main-col">
                      <ErrorBoundary title="Failed to load Patient Details">
                        <PatientDetails />
                      </ErrorBoundary>
                    </div>
                  </div>
                } />

                <Route path="/register" element={
                  <div className="form-page">
                    <ErrorBoundary title="Failed to load Registration Form">
                      <PatientForm />
                    </ErrorBoundary>
                  </div>
                } />
              </Routes>
            </Suspense>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;

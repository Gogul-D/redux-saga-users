import {
  SET_PATIENTS, NEXT_PAGE, PREVIOUS_PAGE,
  QUEUE_PATIENT_FORM, PROCESS_OFFLINE_QUEUE,
  SET_PATIENT_DETAILS, SET_LOADING, SET_ERROR
} from './actions';

const initialState = {
  patients: [],
  currentPage: 1,
  patientDetails: null,
  offlineQueue: JSON.parse(localStorage.getItem('offlineQueue')) || [],
  loading: false,
  error: null
};

export const reducer = (state = initialState, action) => {
  switch (action.type) {
    case SET_PATIENTS:
      return { ...state, patients: action.payload, loading: false, error: null };
    case NEXT_PAGE:
      return {
        ...state,
         currentPage: state.currentPage * 5 < state.patients.length ? state.currentPage + 1 : state.currentPage
      };
    case PREVIOUS_PAGE:
      return {
        ...state,
        currentPage: state.currentPage > 1 ? state.currentPage - 1 : 1
      };
    case QUEUE_PATIENT_FORM: {
      const newQueue = [...state.offlineQueue, action.payload];
      localStorage.setItem('offlineQueue', JSON.stringify(newQueue));
      return { ...state, offlineQueue: newQueue };
    }
    case PROCESS_OFFLINE_QUEUE:
       // When processed successfully, clear
      localStorage.removeItem('offlineQueue');
      return { ...state, offlineQueue: [] };
    case SET_PATIENT_DETAILS:
      return { ...state, patientDetails: action.payload, loading: false, error: null };
    case SET_LOADING:
      return { ...state, loading: action.payload };
    case SET_ERROR:
      return { ...state, error: action.payload, loading: false };
    default:
      return state;
  }
};

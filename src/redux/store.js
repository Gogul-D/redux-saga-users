import { configureStore } from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga';
import patientReducer from './patientSlice';
import { rootSaga } from './saga';

// Create the saga middleware
const sagaMiddleware = createSagaMiddleware();

// Configure the store using RTK
export const store = configureStore({
  reducer: {
    patients: patientReducer
  },
  middleware: (getDefaultMiddleware) => 
    getDefaultMiddleware({ thunk: false }).concat(sagaMiddleware),
  devTools: process.env.NODE_ENV !== 'production',
});

// Run the saga
sagaMiddleware.run(rootSaga);

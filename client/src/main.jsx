import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import axios from 'axios';
import './index.css';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext';
import { AlertProvider } from './context/AlertContext';
import config from './config';

// Set global base URL for axios
axios.defaults.baseURL = config.API_URL;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <AlertProvider>
        <App />
      </AlertProvider>
    </AuthProvider>
  </StrictMode>,
);

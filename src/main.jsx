// --- Main Application Entry Point ---
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AdminAuthProvider } from './context/AdminAuthContext';
import App from './App.jsx';

// --- Global UI & Style Imports ---
import { MantineProvider, createTheme } from '@mantine/core';
import '@mantine/core/styles.css'; 
import '@mantine/tiptap/styles.css'; 
import { Toaster } from 'react-hot-toast'; 

const theme = createTheme({
  fontFamily: 'Inter, sans-serif',
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* PENTING: basename="/hmsadmin"
      Ini memberitahu React Router bahwa aplikasi berjalan di sub-folder 'hmsadmin'.
      Harus sama persis dengan nama folder di htdocs dan setting 'base' di vite.config.js
    */}
    <BrowserRouter basename="/hmsadmin">
      <MantineProvider theme={theme} defaultColorScheme="dark">
        <Toaster position="top-right" />
        <AdminAuthProvider>
          <App />
        </AdminAuthProvider>
      </MantineProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
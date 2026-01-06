// --- Main Application Entry Point ---
// This file is the root of the React application. It sets up routing,
// UI libraries (Mantine), global state providers (Auth Context),
// and global styles.

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AdminAuthProvider } from './context/AdminAuthContext';
import App from './App.jsx';

// --- Global UI & Style Imports ---
import { MantineProvider, createTheme } from '@mantine/core';
import '@mantine/core/styles.css'; // Main Mantine styles
import '@mantine/tiptap/styles.css'; // --- CRITICAL: Styles for the Rich Text Editor ---
import { Toaster } from 'react-hot-toast'; // For notifications

// Create a professional theme with a clean font
const theme = createTheme({
  fontFamily: 'Inter, sans-serif',
});

// Render the entire application to the DOM
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <MantineProvider theme={theme} defaultColorScheme="dark">
        <Toaster position="top-right" />
        <AdminAuthProvider>
          <App />
        </AdminAuthProvider>
      </MantineProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
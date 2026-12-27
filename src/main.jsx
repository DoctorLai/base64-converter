import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './App.css';

// Replaces the static HTML instead of hydrating it, because the saved theme and
// language can differ from what renderPages.jsx rendered.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

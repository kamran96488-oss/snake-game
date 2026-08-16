import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// NOTE: intentionally not wrapped in <React.StrictMode> here.
// StrictMode double-invokes state updater functions in development,
// which would double-count the score for this particular game logic.
// Production builds (npm run build) are unaffected either way.
ReactDOM.createRoot(document.getElementById('root')).render(<App />);

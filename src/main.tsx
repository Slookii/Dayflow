import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { StoreProvider } from './context/StoreContext'
import { SettingsProvider } from './context/SettingsContext'

console.log('Main: Starting full application...');

const rootElement = document.getElementById('root');
if (rootElement) {
  try {
    ReactDOM.createRoot(rootElement).render(
      <React.StrictMode>
        <StoreProvider>
          <SettingsProvider>
            <App />
          </SettingsProvider>
        </StoreProvider>
      </React.StrictMode>,
    );
    console.log('Main: Helper rendered');
  } catch (error) {
    console.error('Main: Critical Render Failed', error);
  }
}

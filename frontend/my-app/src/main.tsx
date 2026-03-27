import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/global.css'
import App from './App.tsx'
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

import "./styles/dashboard.css";
import { Provider } from "react-redux";
import { store } from "./store/store";  

createRoot(document.getElementById('root')!).render(
  <StrictMode>
{/* //app is wrapped with redux provider, now every component can access redux */}
    <Provider store={store}>
      <App />
    </Provider>
    
  </StrictMode>,
)
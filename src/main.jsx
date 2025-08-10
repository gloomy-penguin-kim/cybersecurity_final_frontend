import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from "react-router-dom";

import './index.css'
import App from './App.jsx'

import AttackDetails from './AttackDetails.jsx'
 
import DataTableGrid from './DataTable.jsx'
import SetOptions from './SetOptions.jsx'
import FormPage from './FormPage.jsx' 

import { CookiesProvider } from 'react-cookie';

import { PrimeReactProvider } from "primereact/api";


import store from './store'
import { Provider } from 'react-redux'


createRoot(document.getElementById('root')).render( 
  <React.StrictMode>
  <Provider store={store}>
    <PrimeReactProvider> 
      <BrowserRouter> 
          <App/> 
      </BrowserRouter> 
    </PrimeReactProvider> 
  </Provider>
  </React.StrictMode>
  
)

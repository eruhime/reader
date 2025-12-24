import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'

// сброс стилей нужен везде, поэтому оставляем тут
import './assets/style/reset.module.scss'
// если есть глобальные переменные, тоже можно оставить
// import './assets/style/global.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
)
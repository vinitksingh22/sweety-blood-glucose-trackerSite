import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Register from './pages/Register'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Readings from './pages/Readings'
import Reports from './pages/Reports'


 function ProtectedRoutes ({children}){
  const token = localStorage.getItem("token");

  return token ? children : <Navigate to="/login" />;
 }

function App() {
 
 return ( 

  <BrowserRouter>
  <Routes> 
   <Route path="/" element={<Navigate to="/login" />} />

        <Route path="/register" element={<Register />} />

        <Route path="/login" element={<Login />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoutes>
              <Dashboard />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/readings"
          element={
            <ProtectedRoutes>
              <Readings />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/reports"
          element={
            <ProtectedRoutes>
              <Reports />
            </ProtectedRoutes>
          }
        />

  </Routes>
  </BrowserRouter>

 )
}

export default App

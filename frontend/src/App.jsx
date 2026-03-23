import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import EmployeeDirectory from './pages/EmployeeDirectory'
import EmployeeProfile from './pages/EmployeeProfile'
import OrgChart from './pages/OrgChart'
import LeaveManagement from './pages/LeaveManagement'
import Announcements from './pages/Announcements'
import Onboarding from './pages/Onboarding'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/employees" element={<EmployeeDirectory />} />
            <Route path="/employees/:id" element={<EmployeeProfile />} />
            <Route path="/org-chart" element={<OrgChart />} />
            <Route path="/leave" element={<LeaveManagement />} />
            <Route path="/announcements" element={<Announcements />} />
            <Route path="/onboarding" element={<Onboarding />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

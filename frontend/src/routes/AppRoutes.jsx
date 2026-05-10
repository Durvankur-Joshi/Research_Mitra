import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from '../components/common/ProtectdRoute'
import Layout from '../components/layout/Layout'

import HomePage from '../pages/HomePage'
import LoginPage from '../pages/LoginPage'
import SignupPage from '../pages/SignupPage'
import DashboardPage from '../pages/DashboardPage'
import ChatPage from '../pages/ChatPage'
import UploadPage from '../pages/UploadPage'
import ResearchDetailsPage from '../pages/ResearchDetailsPage'
import GraphPage from '../pages/GraphPage'
import WritingPage from '../pages/WritingPage'

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* Protected routes wrapped in Layout */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/graph" element={<GraphPage />} />
        <Route path="/research/:topic" element={<ResearchDetailsPage />} />
        {/* AI Research Paper Writing Platform */}
        <Route path="/writing" element={<WritingPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
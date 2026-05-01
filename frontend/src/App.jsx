import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ResearchProvider } from './context/ResearchContext'
import { ChatProvider } from './context/ChatContext'
import AppRoutes from './routes/AppRoutes'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ResearchProvider>
          <ChatProvider>
            <AppRoutes />
          </ChatProvider>
        </ResearchProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
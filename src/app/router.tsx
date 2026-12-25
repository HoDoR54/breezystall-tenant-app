import { Navigate, createBrowserRouter } from 'react-router-dom'

import ProtectedRoute from './ProtectedRoute'
import LoginPage from '../features/auth/LoginPage'
import HomePage from '../pages/HomePage'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <HomePage />,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])

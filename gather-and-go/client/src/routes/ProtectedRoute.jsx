import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children }) {
  return useAuth().token ? children : <Navigate to="/admin/login" replace />;
}

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Status from '../components/Status.jsx';

export default function ProtectedRoute({ children, roles }) {
  const { token, user, error } = useAuth();
  if (!token) return <Navigate to="/admin/login" replace />;
  if (!user) return <Status loading error={error} />;
  if (roles && !roles.includes(user.role))
    return <Navigate to={user.role === 'instructor' ? '/instructor/dashboard' : '/admin'} replace />;
  return children;
}

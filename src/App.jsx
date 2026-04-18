import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import { Login, Register } from './features/auth/Auth';
import Dashboard from './features/dashboard/Dashboard';
import Books from './features/books/Books';
import Transactions from './features/transactions/Transactions';
import { useAuth } from './contexts/AuthContext';

const Protected = ({ children, roles }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" />;
  return children;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" />} />
          <Route path="dashboard" element={<Protected><Dashboard /></Protected>} />
          <Route path="books" element={<Protected><Books /></Protected>} />
          <Route path="transactions" element={<Protected roles={['librarian']}><Transactions /></Protected>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

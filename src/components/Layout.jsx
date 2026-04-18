import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { BookOpen, LogOut, User, LayoutDashboard, Clock } from 'lucide-react';

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const active = (path) => location.pathname.includes(path) ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50';

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <nav className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-8">
              <span className="text-xl font-extrabold text-blue-600 flex items-center gap-2">
                <BookOpen className="text-blue-500" /> LibraryOS
              </span>
              <div className="flex space-x-2">
                <Link to="/dashboard" className={`px-3 py-2 rounded-md font-medium flex items-center gap-2 ${active('/dashboard')}`}><LayoutDashboard size={18}/> Dashboard</Link>
                <Link to="/books" className={`px-3 py-2 rounded-md font-medium flex items-center gap-2 ${active('/books')}`}><BookOpen size={18}/> Books</Link>
                {user?.role === 'librarian' && <Link to="/transactions" className={`px-3 py-2 rounded-md font-medium flex items-center gap-2 ${active('/transactions')}`}><Clock size={18}/> Transactions</Link>}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center gap-2 bg-gray-100 px-3 py-1.5 rounded-full text-sm font-medium text-gray-700">
                <User size={16}/> {user?.name} <span className="opacity-50 uppercase text-xs tracking-wider">({user?.role})</span>
              </div>
              <button onClick={logout} className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors" title="Logout">
                <LogOut size={20}/>
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Outlet />
      </main>
    </div>
  );
}

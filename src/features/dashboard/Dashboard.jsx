import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { AlertCircle, BookOpen, Clock } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [reports, setReports] = useState(null);

  useEffect(() => {
    if (user.role === 'student') api.get('/transactions/history').then(res => setHistory(res.data));
    else api.get('/reports').then(res => setReports(res.data));
  }, [user]);

  if (user.role === 'student') return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold text-gray-900">My Learning Journey</h1>
      <div className="card overflow-hidden !p-0">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-4 font-semibold text-gray-600">Book Title</th>
              <th className="p-4 font-semibold text-gray-600">Author</th>
              <th className="p-4 font-semibold text-gray-600">Borrowed On</th>
              <th className="p-4 font-semibold text-gray-600">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {history.map(tx => (
              <tr key={tx._id} className="hover:bg-gray-50 transition-colors">
                <td className="p-4 font-medium text-gray-900">{tx.bookId?.title}</td>
                <td className="p-4 text-gray-600">{tx.bookId?.author}</td>
                <td className="p-4 text-gray-600">{new Date(tx.issueDate).toLocaleDateString()}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${tx.status === 'issued' ? 'bg-blue-100 text-blue-700' : tx.status === 'renewed' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>{tx.status}</span>
                </td>
              </tr>
            ))}
            {history.length === 0 && <tr><td colSpan="4" className="text-center p-8 text-gray-500 font-medium">No books borrowed yet. Time to read!</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold text-gray-900">System Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="card border-t-4 border-t-blue-500">
          <div className="flex items-center gap-2 mb-6 text-gray-800"><BookOpen className="text-blue-500" /> <h2 className="text-xl font-bold">Popular Inventory</h2></div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reports?.popular || []}>
                <XAxis dataKey="title" tick={{fontSize: 12}} />
                <YAxis />
                <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="count" fill="#3b82f6" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card border-t-4 border-t-red-500">
          <div className="flex items-center gap-2 mb-6 text-gray-800"><AlertCircle className="text-red-500" /> <h2 className="text-xl font-bold">Critical Overdues</h2></div>
          <div className="space-y-4">
            {reports?.overdue?.map(tx => (
              <div key={tx._id} className="p-4 bg-red-50 rounded-lg border border-red-100 flex justify-between items-center">
                <div>
                  <p className="font-bold text-gray-900">{tx.bookId?.title}</p>
                  <p className="text-sm text-gray-600 font-medium mt-1">Reader: {tx.userId?.name}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 text-red-600 font-bold text-sm"><Clock size={14}/> Due: {new Date(tx.dueDate).toLocaleDateString()}</div>
                  <p className="text-xs text-red-500 mt-1 uppercase tracking-wide font-semibold">Action Required</p>
                </div>
              </div>
            ))}
            {!reports?.overdue?.length && <div className="p-6 text-center text-gray-500 bg-gray-50 rounded-lg font-medium">No overdue books right now!</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useForm } from 'react-hook-form';

export default function Transactions() {
  const [txs, setTxs] = useState([]);
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const { register, handleSubmit, reset } = useForm();

  const load = () => {
    api.get('/transactions/all').then(res => setTxs(res.data));
    api.get('/auth/users').then(res => setUsers(res.data));
    api.get('/books', { params: { limit: 200 } }).then(res => setBooks((res.data.data || []).filter(b => b.availableCopies > 0)));
  };

  useEffect(() => { load(); }, []);

  const issue = async (data) => {
    try { await api.post('/transactions/issue', data); reset(); load(); }
    catch(err) { alert(err.response?.data?.error || 'Failed'); }
  };
  const returnTx = async (id) => {
    try { const {data} = await api.put(`/transactions/${id}/return`); alert(`Returned! Fine incurred: $${data.fine}`); load(); }
    catch(err) { alert(err.response?.data?.error || 'Failed'); }
  };
  const renewTx = async (id) => {
    try { await api.put(`/transactions/${id}/renew`); load(); }
    catch(err) { alert(err.response?.data?.error || 'Failed'); }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold text-gray-900">Manage Transactions</h1>
      
      <div className="card bg-blue-50 border-blue-200">
        <h2 className="text-xl font-bold mb-4 text-blue-900">Issue Book to User</h2>
        <form onSubmit={handleSubmit(issue)} className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="w-full sm:w-1/3">
            <label className="label text-blue-800">Select User (Student)</label>
            <select {...register('userId', {required:true})} className="input">
              <option value="">-- Choose User --</option>
              {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
            </select>
          </div>
          <div className="w-full sm:w-1/3">
            <label className="label text-blue-800">Select Available Book</label>
            <select {...register('bookId', {required:true})} className="input">
              <option value="">-- Choose Book --</option>
              {books.map(b => <option key={b._id} value={b._id}>{b.title} ({b.availableCopies} avail)</option>)}
            </select>
          </div>
          <button className="btn w-full sm:w-auto h-[42px]">Issue Resource</button>
        </form>
      </div>

      <div className="card !p-0 overflow-hidden text-sm">
        <table className="w-full text-left bg-white">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">User</th>
              <th className="p-3">Book</th>
              <th className="p-3">Issued On</th>
              <th className="p-3">Due Date</th>
              <th className="p-3">Status</th>
              <th className="p-3">Fine</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {txs.map(t => (
              <tr key={t._id} className="hover:bg-gray-50">
                <td className="p-3 font-medium">{t.userId?.name}</td>
                <td className="p-3">{t.bookId?.title}</td>
                <td className="p-3">{new Date(t.issueDate).toLocaleDateString()}</td>
                <td className="p-3 text-red-600 font-medium">{new Date(t.dueDate).toLocaleDateString()}</td>
                <td className="p-3 uppercase font-bold text-xs tracking-wider opacity-70">{t.status}</td>
                <td className="p-3 font-mono text-gray-500">${t.fine}</td>
                <td className="p-3 text-right space-x-2">
                  {t.status !== 'returned' && (
                    <>
                      <button onClick={()=>renewTx(t._id)} className="text-orange-500 hover:text-orange-700 font-semibold uppercase text-xs tracking-wider">Renew</button>
                      <span className="text-gray-300">|</span>
                      <button onClick={()=>returnTx(t._id)} className="text-green-600 hover:text-green-800 font-semibold uppercase text-xs tracking-wider">Return</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

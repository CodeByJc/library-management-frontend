import { useForm } from 'react-hook-form';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import api from '../../services/api';

export function Login() {
  const { register, handleSubmit } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const submit = async (data) => {
    try { await login(data.email, data.password); navigate('/dashboard'); }
    catch (err) { setError(err.response?.data?.error || 'Login failed'); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="card w-full max-w-md shadow-lg border-t-4 border-t-blue-500">
        <div className="flex justify-center mb-6 text-blue-600"><BookOpen size={56} /></div>
        <h2 className="text-3xl font-bold text-center mb-6 text-gray-800">Welcome Back</h2>
        {error && <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm font-medium border border-red-200">{error}</div>}
        <form onSubmit={handleSubmit(submit)} className="space-y-5">
          <div><label className="label">Email Address</label><input type="email" {...register('email', { required: true })} className="input" placeholder="student@university.edu" /></div>
          <div><label className="label">Password</label><input type="password" {...register('password', { required: true })} className="input" placeholder="••••••••" /></div>
          <button type="submit" className="btn w-full py-3 text-lg font-semibold shadow-md">Sign In</button>
        </form>
        <p className="mt-6 text-center text-gray-500">New to the library? <Link to="/register" className="text-blue-600 font-semibold hover:underline">Create an account</Link></p>
      </div>
    </div>
  );
}

export function Register() {
  const { register, handleSubmit } = useForm();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const submit = async (data) => {
    try { await api.post('/auth/register', data); navigate('/login'); }
    catch (err) { setError(err.response?.data?.error || 'Registration failed'); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="card w-full max-w-md shadow-lg border-t-4 border-t-blue-500">
        <div className="flex justify-center mb-6 text-blue-600"><BookOpen size={48} /></div>
        <h2 className="text-3xl font-bold text-center mb-6 text-gray-800">Create Account</h2>
        {error && <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm font-medium border border-red-200">{error}</div>}
        <form onSubmit={handleSubmit(submit)} className="space-y-4">
          <div><label className="label">Full Name</label><input {...register('name', { required: true })} className="input" placeholder="John Doe" /></div>
          <div><label className="label">Email</label><input type="email" {...register('email', { required: true })} className="input" placeholder="email@address.com" /></div>
          <div><label className="label">Password</label><input type="password" {...register('password', { required: true, minLength: 6 })} className="input" placeholder="Min 6 chars" /></div>
          <div>
            <label className="label">Role</label>
            <select {...register('role')} className="input bg-white">
              <option value="student">Student</option>
              <option value="librarian">Librarian</option>
            </select>
          </div>
          <button type="submit" className="btn w-full py-3 text-lg font-semibold shadow-md">Sign Up</button>
        </form>
        <p className="mt-6 text-center text-gray-500">Already registered? <Link to="/login" className="text-blue-600 font-semibold hover:underline">Log in</Link></p>
      </div>
    </div>
  );
}

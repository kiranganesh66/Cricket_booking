import React, { useState } from 'react';
import { Trophy, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { api } from '../../api';
import { User } from '../../types';

interface AuthFormProps {
  onSuccess: (user: User, token: string) => void;
}

export const AuthForm: React.FC<AuthFormProps> = ({ onSuccess }) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register';
      const data = await api.post(endpoint, formData);
      onSuccess(data.user, data.token);
    } catch (err: any) {
      setError(err.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] flex items-center justify-center p-4 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white border border-black p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
      >
        <div className="flex items-center gap-2 mb-8">
          <Trophy className="w-8 h-8" />
          <h1 className="text-2xl font-bold tracking-tighter uppercase italic">PitchPerfect</h1>
        </div>

        <h2 className="text-xl font-serif italic mb-6">
          {authMode === 'login' ? 'Welcome Back' : 'Join the League'}
        </h2>

        <form onSubmit={handleAuth} className="space-y-4">
          {authMode === 'register' && (
            <div>
              <label className="block text-xs font-mono uppercase opacity-50 mb-1">Full Name</label>
              <input 
                type="text" 
                required
                className="w-full border border-black p-2 font-mono text-sm focus:outline-none focus:bg-black focus:text-white transition-colors"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-mono uppercase opacity-50 mb-1">Email Address</label>
            <input 
              type="email" 
              required
              className="w-full border border-black p-2 font-mono text-sm focus:outline-none focus:bg-black focus:text-white transition-colors"
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase opacity-50 mb-1">Password</label>
            <input 
              type="password" 
              required
              className="w-full border border-black p-2 font-mono text-sm focus:outline-none focus:bg-black focus:text-white transition-colors"
              value={formData.password}
              onChange={e => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 p-2 border border-red-600 text-xs font-mono">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-black text-white p-3 font-bold uppercase tracking-widest hover:bg-white hover:text-black border border-black transition-all disabled:opacity-50"
          >
            {loading ? 'Processing...' : authMode === 'login' ? 'Login' : 'Register'}
          </button>
        </form>

        <button 
          onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
          className="w-full mt-4 text-xs font-mono uppercase opacity-50 hover:opacity-100 transition-opacity"
        >
          {authMode === 'login' ? "Don't have an account? Register" : "Already have an account? Login"}
        </button>
      </motion.div>
    </div>
  );
};

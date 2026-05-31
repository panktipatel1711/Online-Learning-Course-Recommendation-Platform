import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [interests, setInterests] = useState([]);
  const [skills, setSkills] = useState([]);
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const tagsDataset = ["React", "Node.js", "Express", "MongoDB", "JavaScript", "Python", "Machine Learning", "Data Science", "Frontend", "Backend"];

  const toggleArrayState = (item, state, setter) => {
    if (state.includes(item)) setter(state.filter(i => i !== item));
    else setter([...state, item]);
  };

  const handleRegistration = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, interests, skills })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Registration failure.');
      login(json.user, json.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-xl">
      <h2 className="text-3xl font-extrabold text-white mb-2 tracking-tight">Create Profile Workspace</h2>
      <p className="text-slate-400 text-sm mb-6">Set up your credentials and select your target areas to customize your recommendation engine.</p>
      {error && <div className="bg-rose-950 border border-rose-800 text-rose-400 p-3 rounded-lg text-sm mb-4">{error}</div>}
      <form onSubmit={handleRegistration} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Full Name</label>
            <input type="text" required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
            <input type="email" required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Password Configuration</label>
          <input type="password" required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 text-indigo-400">Select Platform Interests (Personalization Engine Targets)</label>
          <div className="flex flex-wrap gap-2 mt-2">
            {tagsDataset.map(tag => (
              <button key={tag} type="button" onClick={() => toggleArrayState(tag, interests, setInterests)} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${interests.includes(tag) ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'}`}>{tag}</button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 text-emerald-400">Select Current Target Competency Matrix (Skill Matching Setup)</label>
          <div className="flex flex-wrap gap-2 mt-2">
            {tagsDataset.map(skill => (
              <button key={skill} type="button" onClick={() => toggleArrayState(skill, skills, setSkills)} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${skills.includes(skill) ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'}`}>{skill}</button>
            ))}
          </div>
        </div>

        <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all shadow-md shadow-indigo-900/30">Instantiate Profile Matrix</button>
      </form>
      <p className="text-slate-400 text-xs text-center mt-6">Already tracked? <Link to="/login" className="text-indigo-400 font-medium hover:underline">Sign In Context</Link></p>
    </div>
  );
}
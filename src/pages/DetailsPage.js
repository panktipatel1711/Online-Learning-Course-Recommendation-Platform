import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function DetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, authenticated } = useContext(AuthContext);
  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch(`/api/courses/${id}`)
      .then(res => res.json())
      .then(json => { if (json.success) setCourse(json.data); });

    if (authenticated) {
      fetch('/api/enrollments/my', { headers: { 'Authorization': `Bearer ${token}` } })
        .then(res => res.json())
        .then(json => {
          if (json.success) {
            const match = json.data.some(c => c._id === id);
            setEnrolled(match);
          }
        });
    }
  }, [id, authenticated, token]);

  const processEnrollmentPipeline = async () => {
    if (!authenticated) return navigate('/login');
    try {
      const res = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ courseId: id })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message);
      setEnrolled(true);
      setMessage('Path enrollment pipeline active.');
    } catch (err) {
      setMessage(err.message);
    }
  };

  if (!course) return <div className="text-center mt-20 text-slate-400 text-sm animate-pulse">Loading dynamic course catalog entry...</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-md">
          <span className="bg-indigo-900/50 text-indigo-400 border border-indigo-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">{course.category}</span>
          <h1 className="text-4xl font-extrabold text-white mt-4 mb-2 tracking-tight">{course.title}</h1>
          <p className="text-slate-400 text-base leading-relaxed">{course.description}</p>
          <div className="flex flex-wrap gap-2 mt-4">
            {course.skillsCovered.map(skill => (
              <span key={skill} className="bg-emerald-950/40 border border-emerald-900 text-emerald-400 text-xs px-2.5 py-1 rounded-md font-medium">✨ Target Competency: {skill}</span>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-md">
          <h2 className="text-xl font-bold text-white mb-4 tracking-tight">Structured Course Outline</h2>
          <div className="space-y-3">
            {course.lessons.map((lesson, idx) => (
              <div key={lesson._id} className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex justify-between items-center hover:border-slate-700 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-slate-500 bg-slate-900 w-6 h-6 rounded-md flex items-center justify-center border border-slate-800">{idx + 1}</span>
                  <span className="text-sm font-semibold text-slate-200">{lesson.title}</span>
                </div>
                <span className="text-xs font-mono text-indigo-400 bg-indigo-950/30 border border-indigo-900/50 px-2 py-1 rounded-md">{lesson.duration} min</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl sticky top-6">
          <div className="rounded-xl overflow-hidden bg-slate-950 border border-slate-800 mb-4 h-44">
            <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between text-xs text-slate-400 border-b border-slate-800 pb-2"><span>Experience Tier</span><span className="text-white font-bold">{course.level}</span></div>
            <div className="flex justify-between text-xs text-slate-400 border-b border-slate-800 pb-2"><span>Syllabus Modules</span><span className="text-white font-bold">{course.lessons.length} Nodes</span></div>
            <div className="flex justify-between text-xs text-slate-400 border-b border-slate-800 pb-2"><span>Instructor Lead</span><span className="text-white font-bold">{course.instructor}</span></div>
          </div>
          {message && <div className="mt-4 text-center text-xs bg-indigo-950 text-indigo-300 p-2 rounded-lg border border-indigo-900">{message}</div>}
          {enrolled ? (
            <button onClick={() => navigate('/dashboard')} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-all shadow-md shadow-emerald-900/20 mt-4 text-sm">Dashboard Entry Token Active</button>
          ) : (
            <button onClick={processEnrollmentPipeline} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all shadow-md shadow-indigo-900/30 mt-4 text-sm">Instantiate Path Enrollment</button>
          )}
        </div>
      </div>
    </div>
  );
}
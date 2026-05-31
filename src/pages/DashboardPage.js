import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function DashboardPage() {
  const { token, user } = useContext(AuthContext);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [activeCourse, setActiveCourse] = useState(null);
  const [progressTracker, setProgressTracker] = useState({});

  useEffect(() => {
    const fetchDashboardMatrix = async () => {
      const headers = { 'Authorization': `Bearer ${token}` };
      
      const enrolledRes = await fetch('http://localhost:5000/api/enrollments/my', { headers });
      const enrolledJson = await enrolledRes.json();
      if (enrolledJson.success) {
        setEnrolledCourses(enrolledJson.data);
        if (enrolledJson.data.length > 0) handleActiveCourseSelection(enrolledJson.data[0]);
      }

      const recoRes = await fetch('http://localhost:5000/api/recommendations', { headers });
      const recoJson = await recoRes.json();
      if (recoJson.success) setRecommendations(recoJson.data);
    };
    fetchDashboardMatrix();
  }, [token]);

  const handleActiveCourseSelection = async (course) => {
    setActiveCourse(course);
    const res = await fetch(`/api/progress/${course._id}`, { headers: { 'Authorization': `Bearer ${token}` } });
    const json = await res.json();
    if (json.success) setProgressTracker(json.data);
  };

  const executeLessonCompletionPipeline = async (lessonId) => {
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ courseId: activeCourse._id, lessonId })
      });
      const json = await res.json();
      if (json.success) {
        setProgressTracker(json.data);
        // Refresh structural metrics array
        const enrolledRes = await fetch('/api/enrollments/my', { headers: { 'Authorization': `Bearer ${token}` } });
        const enrolledJson = await enrolledRes.json();
        if (enrolledJson.success) setEnrolledCourses(enrolledJson.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Platform Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Active Engine Workspace</h1>
          <p className="text-slate-400 text-sm mt-1">Operator Profile: <b className="text-indigo-400 font-medium">{user?.name}</b> • System Handlers Validated.</p>
        </div>
        <div className="flex gap-2">
          {user?.skills?.slice(0, 3).map(skill => (
            <span key={skill} className="bg-slate-950/80 border border-slate-800 text-xs px-2.5 py-1 rounded-md text-emerald-400 font-mono">Matrix::{skill}</span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Enrolled Courses Panel */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white tracking-tight">Active Paths ({enrolledCourses.length})</h2>
          <div className="space-y-3">
            {enrolledCourses.map(course => (
              <button key={course._id} onClick={() => handleActiveCourseSelection(course)} className={`w-full text-left p-4 rounded-xl border transition-all flex flex-col justify-between ${activeCourse?._id === course._id ? 'bg-slate-900 border-indigo-500 shadow-md shadow-indigo-950/20' : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'}`}>
                <span className="text-xs font-bold uppercase text-indigo-400 tracking-wider mb-1">{course.category}</span>
                <span className="text-sm font-semibold text-white mb-2 line-clamp-1">{course.title}</span>
                <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden mt-1 border border-slate-800">
                  <div className="bg-indigo-500 h-full transition-all duration-300" style={{ width: `${course._id === activeCourse._id ? (progressTracker.completionPercentage || 0) : 0}%` }}></div>
                </div>
              </button>
            ))}
            {enrolledCourses.length === 0 && <p className="text-xs text-slate-500 italic">No active path allocations detected.</p>}
          </div>
        </div>

        {/* Live Video Execution Interface & Node Trackers */}
        <div className="lg:col-span-2 space-y-4">
          {activeCourse ? (
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-2">
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">{activeCourse.title}</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Syllabus Execution Metric Vector: <span className="text-indigo-400 font-bold font-mono">{progressTracker.completionPercentage || 0}% Complete</span></p>
                </div>
              </div>

              {/* Mock Streaming HTML5 Sandbox Frame */}
              <div className="w-full aspect-video bg-slate-950 rounded-xl overflow-hidden border border-slate-800 relative group shadow-inner">
                <video key={activeCourse._id} controls className="w-full h-full object-cover">
                  <source src={activeCourse.lessons[0]?.videoUrl} type="video/mp4" />
                  Your platform sandbox environment does not support HTML5 canvas simulation parameters.
                </video>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase mb-3">Syllabus Node Matrix Execution</h3>
                {activeCourse.lessons.map((lesson, idx) => {
                  const isCompleted = progressTracker.completedLessons?.includes(lesson._id);
                  return (
                    <div key={lesson._id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between hover:border-slate-700 transition-colors">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-slate-500 bg-slate-900 w-6 h-6 rounded-md flex items-center justify-center border border-slate-800">{idx + 1}</span>
                        <span className="text-sm font-medium text-slate-200">{lesson.title}</span>
                      </div>
                      <button disabled={isCompleted} onClick={() => executeLessonCompletionPipeline(lesson._id)} className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all ${isCompleted ? 'bg-emerald-950/20 border-emerald-900 text-emerald-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 border-indigo-500 text-white'}`}>{isCompleted ? "✓ Node Checked" : "Mark Node Complete"}</button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/40 border border-slate-800 p-12 rounded-2xl text-center text-sm text-slate-500 italic">Select an active learning path to load the media streaming context.</div>
          )}
        </div>
      </div>

      {/* Recommendations Feed Section */}
      <div className="space-y-4 pt-4 border-t border-slate-900">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">Personalized Core Recommendations</h2>
          <p className="text-xs text-slate-400 mt-0.5">Calculated in real-time based on your profile interests, skill-gaps, and catalog tag matrices.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {recommendations.map(course => (
            <div key={course._id} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-md flex flex-col justify-between group hover:border-indigo-500/50 transition-colors">
              <div className="h-32 bg-slate-950 overflow-hidden relative">
                <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <span className="absolute bottom-2 right-2 bg-slate-950/90 border border-slate-800 text-[10px] font-mono px-1.5 py-0.5 rounded text-emerald-400">Match Rank::{course.relevanceWeight || 0}</span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white line-clamp-1 mb-1">{course.title}</h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{course.description}</p>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-800 flex justify-between items-center">
                  <span className="text-[10px] font-mono text-indigo-400 bg-indigo-950/40 border border-indigo-900/50 px-1.5 py-0.5 rounded">{course.level}</span>
                  <a href={`/courses/${course._id}`} className="text-[11px] font-bold text-white bg-slate-800 hover:bg-indigo-600 px-2.5 py-1.5 rounded transition-colors border border-slate-700 hover:border-indigo-500">Inspect Node</a>
                </div>
              </div>
            </div>
          ))}
          {recommendations.length === 0 && <p className="text-xs text-slate-500 italic col-span-4">No alternative target pathways calculated.</p>}
        </div>
      </div>
    </div>
  );
}
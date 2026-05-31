import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function ListingPage() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');

  useEffect(() => {
    const fetchCatalogData = async () => {
      const urlParams = new URLSearchParams({ search, category, level });
      const res = await fetch(`/api/courses?${urlParams.toString()}`);
      const json = await res.json();
      if (json.success) setCourses(json.data);
    };
    const processingDelay = setTimeout(fetchCatalogData, 300);
    return () => clearTimeout(processingDelay);
  }, [search, category, level]);

  return (
    <div>
      <div className="mb-8 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-md">
        <h1 className="text-3xl font-extrabold tracking-tight text-white mb-4">Enterprise Course Catalog</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input type="text" placeholder="Search catalog structures..." className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500" value={search} onChange={e => setSearch(e.target.value)} />
          <select className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500" value={category} onChange={e => setCategory(e.target.value)}>
            <option value="">All Categories</option>
            <option value="Web Development">Web Development</option>
            <option value="Backend Engineering">Backend Engineering</option>
            <option value="Data Science">Data Science</option>
          </select>
          <select className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500" value={level} onChange={e => setLevel(e.target.value)}>
            <option value="">All Experience Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {courses.map(course => (
          <div key={course._id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg hover:border-slate-700 transition-all group flex flex-col">
            <div className="h-48 overflow-hidden bg-slate-950 relative">
              <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <span className="absolute top-3 right-3 bg-slate-950/80 backdrop-blur-md border border-slate-700 text-xs font-semibold px-2.5 py-1 rounded-md text-indigo-400">{course.level}</span>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-indigo-500 tracking-wider uppercase">{course.category}</span>
                <h3 className="text-xl font-bold text-white mt-1 mb-2 line-clamp-1">{course.title}</h3>
                <p className="text-slate-400 text-sm line-clamp-2 mb-4">{course.description}</p>
              </div>
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-500">Instructor: <b className="text-slate-300 font-medium">{course.instructor}</b></span>
                <Link to={`/courses/${course._id}`} className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors shadow-md">Inspect Vector</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
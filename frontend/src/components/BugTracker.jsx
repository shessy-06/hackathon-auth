import React, { useState, useEffect } from 'react';
import { getBugs, getProjects, fetchAPI } from '@/lib/api';
import BugDetail from './BugDetail';

export default function BugTracker() {
  const [bugs, setBugs] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isReporting, setIsReporting] = useState(false);
  const [selectedBug, setSelectedBug] = useState(null);
  
  const [newBug, setNewBug] = useState({ project: '', title: '', description: '', expected_result: '', actual_result: '' });

  const loadData = async () => {
    try {
      const [bugsData, projectsData] = await Promise.all([getBugs(), getProjects()]);
      setBugs(bugsData);
      setProjects(projectsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleReport = async (e) => {
    e.preventDefault();
    try {
      await fetchAPI('/bugs/', { method: 'POST', body: JSON.stringify(newBug) });
      setIsReporting(false);
      setNewBug({ project: '', title: '', description: '', expected_result: '', actual_result: '' });
      loadData();
    } catch (err) {
      alert('Error reporting bug');
    }
  };

  if (loading) return <div className="text-slate-400">Loading bugs...</div>;

  if (selectedBug) {
    return <BugDetail bug={selectedBug} onBack={() => { setSelectedBug(null); loadData(); }} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Bug Tracking (QA)</h2>
        <button onClick={() => setIsReporting(!isReporting)} className="px-4 py-2 rounded-lg bg-rose-500 hover:bg-rose-600 text-white font-medium transition-colors shadow-lg shadow-rose-500/20">
          {isReporting ? 'Cancel' : 'Report Bug'}
        </button>
      </div>

      {isReporting && (
        <form onSubmit={handleReport} className="p-6 rounded-2xl bg-slate-900/50 backdrop-blur-md border border-rose-500/20 shadow-xl animate-[fadeIn_0.3s_ease-out] space-y-6">
          <h3 className="text-xl font-semibold text-rose-400">Report a New Bug</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-2">Project</label>
              <select required value={newBug.project} onChange={e => setNewBug({...newBug, project: e.target.value})} className="w-full px-4 py-3 rounded-lg bg-slate-800/80 border border-slate-700 text-white focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all appearance-none">
                <option value="">Select a project...</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-2">Bug Title</label>
              <input required value={newBug.title} onChange={e => setNewBug({...newBug, title: e.target.value})} className="w-full px-4 py-3 rounded-lg bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all" placeholder="Brief summary of the issue" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-2">Description & Steps to Reproduce</label>
              <textarea required rows="3" value={newBug.description} onChange={e => setNewBug({...newBug, description: e.target.value})} className="w-full px-4 py-3 rounded-lg bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all" placeholder="1. Go to...&#10;2. Click on..."></textarea>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Expected Result</label>
              <textarea required rows="2" value={newBug.expected_result} onChange={e => setNewBug({...newBug, expected_result: e.target.value})} className="w-full px-4 py-3 rounded-lg bg-emerald-900/10 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all" placeholder="What should have happened?"></textarea>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Actual Result</label>
              <textarea required rows="2" value={newBug.actual_result} onChange={e => setNewBug({...newBug, actual_result: e.target.value})} className="w-full px-4 py-3 rounded-lg bg-rose-900/10 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all" placeholder="What actually happened?"></textarea>
            </div>
          </div>
          <button type="submit" className="px-6 py-3 rounded-lg bg-rose-500 hover:bg-rose-600 text-white font-medium transition-colors shadow-lg shadow-rose-500/20">Submit Bug Report</button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4">
        {bugs.map(bug => (
          <div key={bug.id} onClick={() => setSelectedBug(bug)} className="p-5 rounded-2xl bg-slate-900/50 backdrop-blur-md border border-slate-700 hover:border-rose-500/50 transition-colors shadow-lg flex items-center justify-between cursor-pointer group">
            <div>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${bug.status === 'OPEN' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
                  {bug.status}
                </span>
                <h3 className="text-xl font-bold text-slate-100 group-hover:text-rose-300 transition-colors">{bug.title}</h3>
              </div>
              <p className="text-slate-400 mt-2 text-sm line-clamp-1">{bug.description}</p>
            </div>
            <div className="text-slate-500 text-sm font-medium group-hover:text-rose-400 transition-colors flex items-center gap-1">
              View details 
              <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

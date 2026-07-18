import React, { useState, useEffect } from 'react';
import { getProjects, fetchAPI } from '@/lib/api';
import ProjectDetail from './ProjectDetail';

export default function ProjectList() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [newProject, setNewProject] = useState({ name: '', description: '', repository_url: '' });

  const loadProjects = async () => {
    try {
      const data = await getProjects();
      setProjects(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await fetchAPI('/projects/', { method: 'POST', body: JSON.stringify(newProject) });
      setIsCreating(false);
      setNewProject({ name: '', description: '', repository_url: '' });
      loadProjects();
    } catch (err) {
      alert('Error creating project');
    }
  };

  if (loading) return <div className="text-slate-400">Loading projects...</div>;

  if (selectedProject) {
    return <ProjectDetail project={selectedProject} onBack={() => { setSelectedProject(null); loadProjects(); }} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Projects & Requirements</h2>
        <button 
          onClick={() => setIsCreating(!isCreating)}
          className="px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-medium transition-colors"
        >
          {isCreating ? 'Cancel' : 'New Project'}
        </button>
      </div>

      {isCreating && (
        <form onSubmit={handleCreate} className="p-6 rounded-2xl bg-slate-900/50 backdrop-blur-md border border-slate-700 shadow-xl animate-[fadeIn_0.3s_ease-out] space-y-6">
          <h3 className="text-xl font-semibold text-indigo-400">Create New Project</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Project Name</label>
              <input required value={newProject.name} onChange={e => setNewProject({...newProject, name: e.target.value})} className="w-full px-4 py-3 rounded-lg bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all" placeholder="e.g. Auth Service" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Repository URL</label>
              <input value={newProject.repository_url} onChange={e => setNewProject({...newProject, repository_url: e.target.value})} className="w-full px-4 py-3 rounded-lg bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all" placeholder="https://github.com/..." />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-2">Requirements & Description</label>
              <textarea rows="3" value={newProject.description} onChange={e => setNewProject({...newProject, description: e.target.value})} className="w-full px-4 py-3 rounded-lg bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all" placeholder="Business analyst notes and requirements..."></textarea>
            </div>
          </div>
          <button type="submit" className="px-6 py-3 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white font-medium transition-colors shadow-lg shadow-indigo-500/20">
            Create Project
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map(project => (
          <div key={project.id} onClick={() => setSelectedProject(project)} className="p-6 rounded-2xl bg-slate-900/50 backdrop-blur-md border border-slate-700 hover:border-indigo-500/50 transition-colors shadow-lg cursor-pointer group">
            <div className="flex justify-between items-start">
              <h3 className="text-xl font-bold text-slate-100">{project.name}</h3>
              <span className="text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded-full border border-slate-700">{new Date(project.created_at).toLocaleDateString()}</span>
            </div>
            <p className="text-slate-400 mt-3 text-sm leading-relaxed">{project.description || 'No requirements provided yet.'}</p>
            {project.repository_url && (
              <a href={project.repository_url} target="_blank" rel="noreferrer" className="text-indigo-400 text-sm mt-5 inline-flex items-center gap-1 hover:text-indigo-300 font-medium transition-colors">
                View Repository 
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

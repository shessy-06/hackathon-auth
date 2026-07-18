import React, { useState, useEffect } from 'react';
import { fetchAPI, getRequirements, getFeatures, uploadRequirement, createFeature } from '@/lib/api';

export default function ProjectDetail({ project, onBack }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [isCloning, setIsCloning] = useState(false);
  const [message, setMessage] = useState('');
  
  const [requirements, setRequirements] = useState([]);
  const [features, setFeatures] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [reqFile, setReqFile] = useState(null);
  const [reqTitle, setReqTitle] = useState('');
  
  const [newFeature, setNewFeature] = useState({ name: '', acceptanceCriteria: '' });

  const loadRequirementsData = async () => {
    try {
      const [reqs, feats] = await Promise.all([
        getRequirements(project.id),
        getFeatures(project.id)
      ]);
      setRequirements(reqs);
      setFeatures(feats);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeTab === 'requirements') {
      loadRequirementsData();
    }
  }, [activeTab, project.id]);

  const handleUploadRequirement = async (e) => {
    e.preventDefault();
    if (!reqFile) return;
    setIsUploading(true);
    try {
      await uploadRequirement(project.id, reqTitle, reqFile);
      setReqFile(null);
      setReqTitle('');
      loadRequirementsData();
    } catch (err) {
      alert('Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreateFeature = async (e) => {
    e.preventDefault();
    try {
      await createFeature(project.id, newFeature.name, newFeature.acceptanceCriteria);
      setNewFeature({ name: '', acceptanceCriteria: '' });
      loadRequirementsData();
    } catch (err) {
      alert('Failed to create feature');
    }
  };

  const handleRepositoryAction = async (actionType) => {
    setIsCloning(true);
    setMessage('');
    try {
      const response = await fetchAPI(`/projects/${project.id}/repository_action/`, {
        method: 'POST',
        body: JSON.stringify({ action: actionType }),
      });
      setMessage({ type: 'success', text: response.message });
    } catch (err) {
      setMessage({ type: 'error', text: err.data?.error || 'Action failed' });
    } finally {
      setIsCloning(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="text-slate-400 hover:text-white transition-colors flex items-center gap-2 font-medium">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
          Back to Projects
        </button>
        <h2 className="text-2xl font-bold text-white ml-2">{project.name}</h2>
      </div>

      <div className="flex border-b border-slate-700">
        {['overview', 'requirements', 'repository', 'bugs'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 font-medium text-sm capitalize border-b-2 transition-colors ${
              activeTab === tab ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="p-6 rounded-2xl bg-slate-900/50 backdrop-blur-md border border-slate-700 shadow-xl">
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Project Overview</h3>
            <p className="text-slate-300">{project.description || 'No description provided.'}</p>
          </div>
        )}

        {activeTab === 'repository' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white">Repository Management</h3>
            
            <div className="grid gap-4 bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
              <div>
                <span className="text-slate-400 text-sm block mb-1">Repository URL</span>
                <a href={project.repository_url} target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">
                  {project.repository_url || 'Not set'}
                </a>
              </div>
              <div>
                <span className="text-slate-400 text-sm block mb-1">Local Path</span>
                <span className="text-slate-200">{project.local_repository_path || 'Not cloned yet'}</span>
              </div>
            </div>

            {message && (
              <div className={`p-4 rounded-lg text-sm border ${message.type === 'error' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'}`}>
                {message.text}
              </div>
            )}

            <div className="flex gap-4">
              <button 
                onClick={() => handleRepositoryAction('clone')}
                disabled={isCloning}
                className="px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-medium transition-colors disabled:opacity-50"
              >
                {isCloning ? 'Processing...' : 'Clone Repository'}
              </button>
              <button 
                onClick={() => handleRepositoryAction('pull')}
                disabled={isCloning}
                className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-medium transition-colors disabled:opacity-50"
              >
                Pull Latest Changes
              </button>
            </div>
          </div>
        )}

        {activeTab === 'requirements' && (
          <div className="space-y-10">
            {/* PRD Upload Section */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Product Requirement Documents</h3>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                  <form onSubmit={handleUploadRequirement} className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Document Title</label>
                      <input required value={reqTitle} onChange={e => setReqTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm" placeholder="e.g. V1 Auth Requirements" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">File (PDF, DOCX, TXT, MD)</label>
                      <input required type="file" onChange={e => setReqFile(e.target.files[0])} className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-500/10 file:text-indigo-400 hover:file:bg-indigo-500/20" />
                    </div>
                    <button type="submit" disabled={isUploading} className="w-full px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-medium transition-colors disabled:opacity-50 text-sm">
                      {isUploading ? 'Uploading...' : 'Upload PRD'}
                    </button>
                  </form>
                </div>
                
                <div className="lg:col-span-2 space-y-3">
                  {requirements.length === 0 ? (
                    <div className="text-sm text-slate-500 italic p-4 bg-slate-800/30 rounded-lg border border-slate-700/50 border-dashed text-center">No documents uploaded yet.</div>
                  ) : (
                    requirements.map(req => (
                      <div key={req.id} className="flex items-center justify-between p-4 bg-slate-800/30 rounded-xl border border-slate-700/50 hover:border-slate-600 transition-colors">
                        <div className="flex items-center gap-3">
                          <svg className="w-8 h-8 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
                          <div>
                            <h4 className="text-slate-200 font-medium">{req.title}</h4>
                            <a href={req.document} target="_blank" rel="noreferrer" className="text-xs text-indigo-400 hover:underline">Download Document</a>
                          </div>
                        </div>
                        <span className="text-xs text-slate-500">{new Date(req.uploaded_at).toLocaleDateString()}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Features Section */}
            <div className="pt-6 border-t border-slate-700/50">
              <h3 className="text-lg font-semibold text-white mb-4">Features & Acceptance Criteria</h3>
              
              <form onSubmit={handleCreateFeature} className="bg-slate-800/50 p-5 rounded-xl border border-slate-700/50 space-y-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-300 mb-1">Feature Name</label>
                    <input required value={newFeature.name} onChange={e => setNewFeature({...newFeature, name: e.target.value})} className="w-full px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm" placeholder="e.g. User Login" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-300 mb-1">Acceptance Criteria</label>
                    <textarea required rows="3" value={newFeature.acceptanceCriteria} onChange={e => setNewFeature({...newFeature, acceptanceCriteria: e.target.value})} className="w-full px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm" placeholder="- User enters email&#10;- User enters password&#10;- Dashboard loads successfully"></textarea>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button type="submit" className="px-6 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-medium transition-colors text-sm shadow-lg shadow-emerald-500/20">
                    Add Feature
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-1 gap-4">
                {features.map(feat => (
                  <div key={feat.id} className="p-4 bg-slate-800/30 rounded-xl border border-slate-700/50">
                    <h4 className="text-slate-200 font-bold mb-2 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      {feat.name}
                    </h4>
                    <div className="text-sm text-slate-400 whitespace-pre-wrap pl-4 border-l-2 border-slate-700">
                      {feat.acceptance_criteria}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'bugs' && (
          <div className="text-slate-400 text-center py-10">
            Bug tracking coming soon...
          </div>
        )}
      </div>
    </div>
  );
}

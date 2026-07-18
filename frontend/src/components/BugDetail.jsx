import React, { useState } from 'react';
import { fetchAPI } from '@/lib/api';

export default function BugDetail({ bug, onBack }) {
  const [currentBug, setCurrentBug] = useState(bug);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isFixing, setIsFixing] = useState(false);

  const handleAction = async (actionPath) => {
    const loader = actionPath === 'analyze' ? setIsAnalyzing : setIsFixing;
    loader(true);
    try {
      await fetchAPI(`/bugs/${currentBug.id}/${actionPath}/`, { method: 'POST' });
      // Refresh bug data
      const updatedBug = await fetchAPI(`/bugs/${currentBug.id}/`);
      setCurrentBug(updatedBug);
    } catch (err) {
      alert(`Error performing ${actionPath}`);
    } finally {
      loader(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <button onClick={onBack} className="text-slate-400 hover:text-white flex items-center gap-2 text-sm font-medium transition-colors">
        ← Back to all bugs
      </button>

      <div className="glass-panel">
        <div className="flex justify-between items-start border-b border-slate-700/50 pb-6 mb-6">
          <div>
            <h2 className="text-3xl font-bold text-white flex items-center gap-3">
              {currentBug.title}
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-300">
                {currentBug.status}
              </span>
            </h2>
            <p className="text-slate-400 mt-2 text-sm">Reported in Project ID: {currentBug.project}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => handleAction('analyze')} disabled={isAnalyzing} className="btn bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 border border-indigo-500/50">
              {isAnalyzing ? 'Analyzing...' : '🧠 AI Analyze'}
            </button>
            <button onClick={() => handleAction('generate_fix')} disabled={isFixing || !currentBug.analysis} className="btn bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/50">
              {isFixing ? 'Generating...' : '🔧 Generate AI Fix'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Description & Steps</h3>
              <p className="text-slate-300 bg-slate-900/50 p-4 rounded-xl border border-slate-800">{currentBug.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Expected</h3>
                <p className="text-emerald-400/80 bg-emerald-900/10 p-3 rounded-xl border border-emerald-500/20 text-sm">{currentBug.expected_result}</p>
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Actual</h3>
                <p className="text-rose-400/80 bg-rose-900/10 p-3 rounded-xl border border-rose-500/20 text-sm">{currentBug.actual_result}</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {currentBug.analysis ? (
              <div className="bg-indigo-900/10 p-6 rounded-xl border border-indigo-500/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-indigo-500/20 text-indigo-300 text-xs px-3 py-1 rounded-bl-lg">AI Analysis</div>
                <h3 className="text-lg font-bold text-indigo-300 mb-3">Root Cause Analysis</h3>
                <p className="text-slate-300 text-sm mb-4">{currentBug.analysis.root_cause}</p>
                <h4 className="text-sm font-bold text-slate-400 mb-1">Involved Files:</h4>
                <pre className="text-xs text-indigo-200 bg-slate-900/80 p-3 rounded-lg overflow-x-auto">{currentBug.analysis.files_involved}</pre>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center border-2 border-dashed border-slate-700 rounded-xl p-8 text-center text-slate-500">
                <p>Run AI Analysis to see root cause and affected files.</p>
              </div>
            )}

            {currentBug.code_fix && (
              <div className="bg-emerald-900/10 p-6 rounded-xl border border-emerald-500/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-emerald-500/20 text-emerald-300 text-xs px-3 py-1 rounded-bl-lg">AI Code Fix</div>
                <h3 className="text-lg font-bold text-emerald-300 mb-3">Proposed Patch</h3>
                <p className="text-slate-300 text-sm mb-4">{currentBug.code_fix.explanation}</p>
                <pre className="text-xs text-emerald-200 bg-slate-900/80 p-3 rounded-lg overflow-x-auto mb-4">{currentBug.code_fix.diff}</pre>
                
                {!currentBug.code_fix.approved && !currentBug.code_fix.rejected && (
                  <div className="flex gap-3 mt-4 pt-4 border-t border-emerald-500/20">
                    <button className="flex-1 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold transition-colors">Approve & Merge PR</button>
                    <button className="flex-1 py-2 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 font-bold transition-colors border border-rose-500/50">Reject</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

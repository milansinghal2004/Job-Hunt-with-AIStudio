import React, { useState, useCallback } from 'react';
import ControlPanel from './components/ControlPanel';
import JobDashboard from './components/JobDashboard';
import type { Job, JobMatch, ApplicationStatus, GroundingMetadata, JobFilters } from './types';
import { findJobMatches, applyForJob } from './services/geminiService';

const App: React.FC = () => {
  const [jobMatches, setJobMatches] = useState<JobMatch[]>([]);
  const [applications, setApplications] = useState<Map<string, ApplicationStatus>>(new Map());
  const [isLoading, setIsLoading] = useState(false);
  const [agentStatus, setAgentStatus] = useState('Awaiting Resume...');
  const [resumeText, setResumeText] = useState<string>('');
  const [groundingMetadata, setGroundingMetadata] = useState<GroundingMetadata | null>(null);
  const [filters, setFilters] = useState<JobFilters>({ experience: 'any', keywords: '' });

  const handleFindJobs = useCallback(async (newResumeText: string, currentFilters: JobFilters) => {
    setIsLoading(true);
    setResumeText(newResumeText);
    setJobMatches([]);
    setGroundingMetadata(null);
    setApplications(new Map());
    setAgentStatus('Analyzing Resume...');
    
    await new Promise(res => setTimeout(res, 500));
    setAgentStatus('Searching for real jobs...');

    const { matches, metadata } = await findJobMatches(newResumeText, currentFilters);
    setJobMatches(matches);
    setGroundingMetadata(metadata);
    setAgentStatus(matches.length > 0 ? `${matches.length} jobs found!` : 'No jobs found.');
    setIsLoading(false);
  }, []);

  const handleApply = useCallback(async (job: Job) => {
    if (!resumeText) {
        console.error("No resume text available to apply with.");
        setApplications(prev => new Map(prev).set(job.id, 'Error'));
        return;
    }
    setApplications(prev => new Map(prev).set(job.id, 'Queued for Application'));

    const success = await applyForJob(job, resumeText);

    setApplications(prev => new Map(prev).set(job.id, success ? 'Applied' : 'Error'));
  }, [resumeText]);

  return (
    <div className="bg-primary min-h-screen text-slate-200 font-sans">
      <div className="container mx-auto p-4 md:p-8 max-w-6xl">
        <header className="text-center mb-8">
            <h1 className="text-4xl font-extrabold text-white tracking-tight">
                <span className="bg-gradient-to-r from-accent to-cyan-500 text-transparent bg-clip-text">
                    Job Hunt
                </span>
            </h1>
            <p className="mt-2 text-lg text-slate-400">Your AI-powered career co-pilot.</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-1 lg:sticky top-8">
            <ControlPanel 
              onFindJobs={(newResumeText) => handleFindJobs(newResumeText, filters)}
              isLoading={isLoading}
              agentStatus={agentStatus}
              filters={filters}
              onFiltersChange={setFilters}
            />
          </div>
          <div className="lg:col-span-2">
            <JobDashboard 
              jobMatches={jobMatches}
              applications={applications}
              onApply={handleApply}
              isLoading={isLoading}
              groundingMetadata={groundingMetadata}
            />
          </div>
        </main>
        
        <footer className="text-center mt-12 text-slate-500 text-sm">
            <p>Powered by Google Gemini with Search. This is a demo application and does not submit real job applications.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
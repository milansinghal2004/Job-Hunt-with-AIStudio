import React from 'react';
import type { JobMatch, ApplicationStatus, Job, GroundingMetadata } from '../types';
import JobCard from './JobCard';
import JobCardSkeleton from './JobCardSkeleton';
import BriefcaseIcon from './icons/BriefcaseIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';
import XCircleIcon from './icons/XCircleIcon';

interface JobDashboardProps {
  jobMatches: JobMatch[];
  applications: Map<string, ApplicationStatus>;
  onApply: (job: Job) => void;
  isLoading: boolean;
  groundingMetadata: GroundingMetadata | null;
}

const JobDashboard: React.FC<JobDashboardProps> = ({ jobMatches, applications, onApply, isLoading, groundingMetadata }) => {
  const appliedJobs = Array.from(applications.entries())
    .filter(([, status]) => status !== 'Not Applied')
    .map(([jobId]) => {
        const job = jobMatches.find(j => j.id === jobId);
        return {
            id: jobId,
            title: job?.title || 'Unknown Job',
            company: job?.company || 'Unknown Company'
        };
    });

  return (
    <div className="flex flex-col gap-8">
      <div className="bg-primary-light p-6 rounded-2xl border border-slate-700/50 shadow-lg">
        <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
          <BriefcaseIcon />
          Today's Top Matches
        </h2>
        
        <div className="grid grid-cols-1 gap-6">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => <JobCardSkeleton key={i} />)
          ) : jobMatches.length === 0 ? (
            <div className="col-span-1 text-center py-8 text-slate-400">
                <p>No job matches found yet. Upload your resume and set preferences to let the agent find jobs for you.</p>
            </div>
           ) : (
            jobMatches.map((job, index) => (
                <div key={job.id} className="opacity-0 animate-fade-in-up" style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'forwards' }}>
                    <JobCard jobMatch={job} onApply={onApply} status={applications.get(job.id) || 'Not Applied'} />
                </div>
            ))
           )}
        </div>
      </div>

      {groundingMetadata && groundingMetadata.groundingChunks && groundingMetadata.groundingChunks.length > 0 && !isLoading && (
        <div className="bg-primary-light p-6 rounded-2xl border border-slate-700/50 shadow-lg opacity-0 animate-fade-in-up" style={{ animationDelay: '200ms', animationFillMode: 'forwards' }}>
          <h2 className="text-xl font-bold text-white mb-3">Sources</h2>
          <div className="flex flex-wrap gap-2">
            {groundingMetadata.groundingChunks.map((chunk, index) => (
              <a 
                key={index} 
                href={chunk.web.uri} 
                target="_blank" 
                rel="noopener noreferrer"
                className="bg-slate-700/50 hover:bg-slate-700 text-slate-300 text-xs font-medium px-3 py-1.5 rounded-full transition-colors"
              >
                {chunk.web.title || new URL(chunk.web.uri).hostname}
              </a>
            ))}
          </div>
        </div>
      )}

      {appliedJobs.length > 0 && (
        <div className="bg-primary-light p-6 rounded-2xl border border-slate-700/50 shadow-lg opacity-0 animate-fade-in-up" style={{ animationDelay: '300ms', animationFillMode: 'forwards' }}>
          <h2 className="text-2xl font-bold text-white mb-4">Application Tracker</h2>
          <ul className="space-y-3">
            {appliedJobs.map(job => {
                const status = applications.get(job!.id);
                return (
                 <li key={job!.id} className="flex items-center justify-between p-3 bg-primary rounded-lg">
                    <div>
                        <p className="font-semibold text-white">{job!.title}</p>
                        <p className="text-sm text-slate-400">{job!.company}</p>
                    </div>
                    <div className={`flex items-center gap-2 px-3 py-1 text-sm font-medium rounded-full ${
                        status === 'Applied' ? 'bg-green-500/10 text-green-300' :
                        status === 'Error' ? 'bg-red-500/10 text-red-300' :
                        'bg-yellow-500/10 text-yellow-300 animate-pulse-fast'
                    }`}>
                        {status === 'Applied' && <CheckCircleIcon />}
                        {status === 'Error' && <XCircleIcon />}
                        {status === 'Queued for Application' && <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>}
                        {status}
                    </div>
                </li>
                )
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

export default JobDashboard;
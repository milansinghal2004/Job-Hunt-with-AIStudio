import React, { useState } from 'react';
import type { JobMatch, ApplicationStatus, Job } from '../types';
import Modal from './Modal';
import Spinner from './Spinner';
import CheckCircleIcon from './icons/CheckCircleIcon';

interface JobCardProps {
  jobMatch: JobMatch;
  onApply: (job: Job) => void;
  status: ApplicationStatus;
}

const JobCard: React.FC<JobCardProps> = ({ jobMatch, onApply, status }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleApplyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onApply(jobMatch);
  };

  const getButtonContent = () => {
    switch (status) {
      case 'Queued for Application':
        return <><Spinner /> Applying...</>;
      case 'Applied':
        return <><CheckCircleIcon /> Applied</>;
      case 'Error':
        return 'Apply (Error)';
      default:
        return 'Apply with Gemini';
    }
  };
  
  const getButtonClassName = () => {
    let base = "w-full sm:w-auto text-sm font-bold py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2";
    switch (status) {
      case 'Queued for Application':
        return `${base} bg-yellow-500/10 text-yellow-300 cursor-wait`;
      case 'Applied':
        return `${base} bg-green-500/10 text-green-300 cursor-not-allowed`;
      case 'Error':
        return `${base} bg-red-600 hover:bg-red-700 text-white`;
      default:
        return `${base} bg-accent hover:bg-accent-dark text-primary-dark`;
    }
  };

  return (
    <>
      <div 
        className="bg-primary-light p-5 rounded-xl border border-slate-700/50 shadow-lg hover:border-accent transition-colors cursor-pointer"
        onClick={() => setIsModalOpen(true)}
      >
        <div className="flex flex-col sm:flex-row justify-between items-start gap-3 mb-3">
          <div>
            <h3 className="text-lg font-bold text-white group-hover:text-accent">{jobMatch.title}</h3>
            <p className="text-slate-400 text-sm">{jobMatch.company} • {jobMatch.location}</p>
          </div>
          <div className="bg-accent/10 text-accent font-bold text-xs px-2 py-1 rounded-full whitespace-nowrap">
            {Math.round(jobMatch.relevance_score * 100)}% Match
          </div>
        </div>
        
        <p className="text-slate-300 text-sm mb-4 line-clamp-3">
          {jobMatch.summary}
        </p>
        
        <div className="flex flex-wrap gap-2 text-xs mb-5">
            {jobMatch.employment_type && <span className="bg-slate-700/50 px-2 py-1 rounded">{jobMatch.employment_type}</span>}
            {jobMatch.salary_range && <span className="bg-slate-700/50 px-2 py-1 rounded">{jobMatch.salary_range}</span>}
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={handleApplyClick}
            disabled={status === 'Applied' || status === 'Queued for Application'}
            className={getButtonClassName()}
          >
            {getButtonContent()}
          </button>
           <a 
            href={jobMatch.url} 
            target="_blank" 
            rel="noopener noreferrer" 
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:w-auto text-center text-sm font-semibold text-slate-300 hover:text-white py-2 px-4 rounded-lg bg-slate-700/50 hover:bg-slate-700 transition-colors"
           >
            View Original Post
           </a>
        </div>
      </div>
      {isModalOpen && (
        <Modal title={jobMatch.title} onClose={() => setIsModalOpen(false)}>
          <div className="space-y-4">
            <div>
              <h4 className="font-bold text-white">{jobMatch.company}</h4>
              <p className="text-slate-400">{jobMatch.location}</p>
            </div>
            <div className="text-slate-300 whitespace-pre-wrap leading-relaxed" dangerouslySetInnerHTML={{ __html: jobMatch.description.replace(/\\n/g, '<br />') }}>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};

export default JobCard;

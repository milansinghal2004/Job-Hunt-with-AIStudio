import React from 'react';

const JobCardSkeleton: React.FC = () => {
  return (
    <div className="bg-primary-light p-5 rounded-xl border border-slate-700/50 shadow-lg">
      <div className="animate-pulse">
        <div className="flex justify-between items-start mb-3">
          <div>
            <div className="h-5 bg-slate-700 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-slate-700 rounded w-1/2"></div>
          </div>
          <div className="h-7 bg-slate-700 rounded-full w-16"></div>
        </div>
        
        <div className="space-y-3 mb-4">
            <div className="h-3 bg-slate-700 rounded-full w-full"></div>
            <div className="h-3 bg-slate-700 rounded-full w-full"></div>
            <div className="h-3 bg-slate-700 rounded-full w-full"></div>
        </div>
        
        <div className="h-4 bg-slate-700 rounded w-full mb-4"></div>
        
        <div className="mb-4">
          <div className="h-4 bg-slate-700 rounded w-1/4 mb-2"></div>
          <div className="h-3 bg-slate-700 rounded w-full mb-1"></div>
          <div className="h-3 bg-slate-700 rounded w-5/6"></div>
        </div>
        
        <div>
          <div className="h-4 bg-slate-700 rounded w-1/4 mb-2"></div>
          <div className="h-3 bg-slate-700 rounded w-full"></div>
        </div>
        
        <div className="mt-6">
            <div className="h-10 bg-slate-700 rounded-lg w-full"></div>
        </div>
      </div>
    </div>
  );
};

export default JobCardSkeleton;

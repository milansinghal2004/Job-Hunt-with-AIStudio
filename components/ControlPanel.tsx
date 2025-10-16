import React, { useRef, useState, ChangeEvent } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import * as mammoth from 'mammoth';
import SparklesIcon from './icons/SparklesIcon';
import UploadIcon from './icons/UploadIcon';
import Spinner from './Spinner';
import { JobFilters } from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs`;

interface ControlPanelProps {
  onFindJobs: (resumeText: string) => void;
  isLoading: boolean;
  agentStatus: string;
  filters: JobFilters;
  onFiltersChange: (filters: JobFilters) => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ onFindJobs, isLoading, agentStatus, filters, onFiltersChange }) => {
  const [fileName, setFileName] = useState<string | null>(null);
  const [resumeText, setResumeText] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setIsParsing(true);
    setResumeText(null);

    try {
      let text = '';
      if (file.type === 'application/pdf') {
        const doc = await pdfjsLib.getDocument(URL.createObjectURL(file)).promise;
        for (let i = 1; i <= doc.numPages; i++) {
          const page = await doc.getPage(i);
          const content = await page.getTextContent();
          text += content.items.map(item => ('str' in item ? item.str : '')).join(' ');
        }
      } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        text = result.value;
      } else {
        text = await file.text();
      }
      setResumeText(text);
    } catch (error) {
      console.error('Error parsing file:', error);
      setFileName('Error parsing file');
    } finally {
      setIsParsing(false);
      event.target.value = '';
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFindJobsClick = () => {
    if (resumeText && !isLoading) {
      onFindJobs(resumeText);
    }
  };

  return (
    <div className="bg-primary-light p-6 rounded-2xl border border-slate-700/50 shadow-lg space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Your Profile</h2>
        <p className="text-slate-400 mb-4">Upload your resume to get started. Supports .pdf, .docx, and .txt.</p>
        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept=".txt,.md,.pdf,.docx"
          />
          <button
            onClick={handleUploadClick}
            disabled={isParsing}
            className="flex-grow flex items-center justify-center gap-2 bg-slate-700/50 hover:bg-slate-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors w-full disabled:cursor-wait disabled:bg-slate-600"
          >
            {isParsing ? <><Spinner /> Parsing...</> : <><UploadIcon /> {fileName || 'Upload Resume'}</>}
          </button>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-white mb-4">Job Preferences</h2>
        <div className="space-y-4">
          <div>
            <label htmlFor="experience" className="block text-sm font-medium text-slate-300 mb-1">Experience Level</label>
            <select
              id="experience"
              value={filters.experience}
              onChange={(e) => onFiltersChange({ ...filters, experience: e.target.value as JobFilters['experience'] })}
              className="w-full bg-primary border border-slate-600 rounded-lg p-2.5 text-white focus:ring-accent focus:border-accent"
            >
              <option value="any">Any</option>
              <option value="entry">Entry-level</option>
              <option value="mid">Mid-level</option>
              <option value="senior">Senior-level</option>
            </select>
          </div>
          <div>
            <label htmlFor="keywords" className="block text-sm font-medium text-slate-300 mb-1">Keywords</label>
            <input
              type="text"
              id="keywords"
              placeholder="e.g., React, Python, Project Manager"
              value={filters.keywords}
              onChange={(e) => onFiltersChange({ ...filters, keywords: e.target.value })}
              className="w-full bg-primary border border-slate-600 rounded-lg p-2.5 text-white focus:ring-accent focus:border-accent"
            />
          </div>
        </div>
      </div>
      
      <button
        onClick={handleFindJobsClick}
        disabled={!resumeText || isLoading || isParsing}
        className="w-full flex items-center justify-center gap-3 bg-accent hover:bg-accent-dark text-primary-dark font-bold py-4 px-6 rounded-lg transition-colors disabled:bg-slate-600 disabled:text-slate-400 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <Spinner />
            <span>{agentStatus}</span>
          </>
        ) : (
          <>
            <SparklesIcon />
            Analyze & Find Jobs
          </>
        )}
      </button>
    </div>
  );
};

export default ControlPanel;
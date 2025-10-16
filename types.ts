export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  salary_range?: string;
  employment_type?: 'Full-time' | 'Part-time' | 'Contract' | 'Internship';
};

export type JobMatch = Job & {
  summary: string;
  relevance_score: number; // A number from 0 to 1
};

export type ApplicationStatus = 'Not Applied' | 'Queued for Application' | 'Applied' | 'Error';

export type GroundingChunk = {
    web: {
        uri: string;
        title: string;
    };
};

export type GroundingMetadata = {
    groundingChunks: GroundingChunk[];
};

export type JobFilters = {
    experience: 'any' | 'entry' | 'mid' | 'senior';
    keywords: string;
};

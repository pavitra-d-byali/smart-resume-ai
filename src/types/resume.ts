export interface ResumeData {
  personalInfo: {
    name: string;
    email: string;
    phone: string;
    location: string;
    linkedin?: string;
    website?: string;
  };
  summary?: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: string[];
  projects?: ProjectItem[];
  certifications?: string[];
}

export interface ExperienceItem {
  id: string;
  company: string;
  title: string;
  location: string;
  startDate: string;
  endDate: string;
  bullets: string[];
}

export interface EducationItem {
  institution: string;
  degree: string;
  field: string;
  graduationDate: string;
  gpa?: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  bullets: string[];
}

export interface JobDescription {
  id: string;
  company: string;
  title: string;
  rawText: string;
  keywords: string[];
  requiredSkills: string[];
  status: 'pending' | 'analyzing' | 'ready' | 'error';
}

export interface GeneratedResume {
  id: string;
  jobId: string;
  company: string;
  title: string;
  resumeData: ResumeData;
  matchScore: number;
  status: 'generating' | 'ready' | 'error';
}

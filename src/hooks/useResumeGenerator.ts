import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { extractTextFromFile } from '@/lib/pdfTextExtractor';
import type { ResumeData, JobDescription, GeneratedResume } from '@/types/resume';

export function useResumeGenerator() {
  const [baseResume, setBaseResume] = useState<ResumeData | null>(null);
  const [jobs, setJobs] = useState<JobDescription[]>([]);
  const [generatedResumes, setGeneratedResumes] = useState<GeneratedResume[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const uploadResume = useCallback(async (file: File) => {
    setIsUploading(true);
    setUploadError(null);
    setUploadedFile(file);

    try {
      // Extract text from PDF/DOCX on the frontend
      const textContent = await extractTextFromFile(file);

      const { data, error } = await supabase.functions.invoke('parse-resume', {
        body: { 
          textContent,
          fileName: file.name,
          fileType: file.type
        }
      });

      if (error) throw error;
      if (!data?.resumeData) throw new Error('Failed to parse resume');

      setBaseResume(data.resumeData);
      toast({
        title: 'Resume parsed successfully',
        description: `Found ${data.resumeData.experience?.length || 0} experiences and ${data.resumeData.skills?.length || 0} skills`,
      });
    } catch (err) {
      console.error('Upload error:', err);
      const message = err instanceof Error ? err.message : 'Failed to upload resume';
      setUploadError(message);
      toast({
        title: 'Upload failed',
        description: message,
        variant: 'destructive'
      });
    } finally {
      setIsUploading(false);
    }
  }, []);

  const addJob = useCallback(async (company: string, title: string, description: string) => {
    const newJob: JobDescription = {
      id: crypto.randomUUID(),
      company,
      title,
      rawText: description,
      keywords: [],
      requiredSkills: [],
      status: 'analyzing'
    };

    setJobs(prev => [...prev, newJob]);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-job', {
        body: { jobDescription: description }
      });

      if (error) throw error;

      setJobs(prev => prev.map(job => 
        job.id === newJob.id 
          ? { ...job, keywords: data.keywords, requiredSkills: data.requiredSkills, status: 'ready' as const }
          : job
      ));
    } catch (err) {
      console.error('Job analysis error:', err);
      setJobs(prev => prev.map(job => 
        job.id === newJob.id ? { ...job, status: 'error' as const } : job
      ));
      toast({
        title: 'Analysis failed',
        description: 'Could not analyze job description',
        variant: 'destructive'
      });
    }
  }, []);

  const removeJob = useCallback((id: string) => {
    setJobs(prev => prev.filter(job => job.id !== id));
    setGeneratedResumes(prev => prev.filter(resume => resume.jobId !== id));
  }, []);

  const generateResumes = useCallback(async () => {
    if (!baseResume) return;

    const readyJobs = jobs.filter(j => j.status === 'ready');
    if (readyJobs.length === 0) return;

    setIsGenerating(true);

    // Create placeholder resumes
    const placeholders: GeneratedResume[] = readyJobs.map(job => ({
      id: crypto.randomUUID(),
      jobId: job.id,
      company: job.company,
      title: job.title,
      resumeData: baseResume,
      matchScore: 0,
      status: 'generating' as const
    }));

    setGeneratedResumes(prev => [...prev, ...placeholders]);

    // Generate each resume
    for (const placeholder of placeholders) {
      const job = readyJobs.find(j => j.id === placeholder.jobId)!;
      
      try {
        const { data, error } = await supabase.functions.invoke('generate-resume', {
          body: {
            baseResume,
            jobDescription: job.rawText,
            keywords: job.keywords,
            requiredSkills: job.requiredSkills
          }
        });

        if (error) throw error;

        setGeneratedResumes(prev => prev.map(r => 
          r.id === placeholder.id 
            ? { ...r, resumeData: data.customizedResume, matchScore: data.matchScore, status: 'ready' as const }
            : r
        ));
      } catch (err) {
        console.error('Generation error:', err);
        setGeneratedResumes(prev => prev.map(r => 
          r.id === placeholder.id ? { ...r, status: 'error' as const } : r
        ));
      }
    }

    setIsGenerating(false);
    toast({
      title: 'Resumes generated',
      description: `Generated ${readyJobs.length} customized resume${readyJobs.length > 1 ? 's' : ''}`,
    });
  }, [baseResume, jobs]);

  return {
    baseResume,
    jobs,
    generatedResumes,
    isUploading,
    isGenerating,
    uploadedFile,
    uploadError,
    uploadResume,
    addJob,
    removeJob,
    generateResumes,
  };
}

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { ResumeUpload } from '@/components/ResumeUpload';
import { JobDescriptionInput } from '@/components/JobDescriptionInput';
import { ResumePreview } from '@/components/ResumePreview';
import { GenerateButton } from '@/components/GenerateButton';
import { useResumeGenerator } from '@/hooks/useResumeGenerator';
import { generatePdf } from '@/lib/pdfGenerator';
import { toast } from '@/hooks/use-toast';
import type { GeneratedResume } from '@/types/resume';

const Index = () => {
  const {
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
  } = useResumeGenerator();

  const [selectedResumeId, setSelectedResumeId] = useState<string | null>(null);

  const readyJobs = jobs.filter(j => j.status === 'ready');
  const canGenerate = baseResume && readyJobs.length > 0;

  const handleDownload = async (resume: GeneratedResume) => {
    try {
      await generatePdf(resume);
      toast({
        title: 'PDF Downloaded',
        description: `Resume for ${resume.company} downloaded successfully`,
      });
    } catch (err) {
      console.error('PDF generation error:', err);
      toast({
        title: 'Download failed',
        description: 'Could not generate PDF',
        variant: 'destructive'
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Input */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              <h2 className="font-display text-2xl font-bold text-foreground">Upload Your Resume</h2>
              <p className="text-muted-foreground">
                Start by uploading your base resume. We'll parse it and extract your experience, skills, and projects.
              </p>
            </motion.div>

            <ResumeUpload
              onUpload={uploadResume}
              isUploading={isUploading}
              uploadedFile={uploadedFile}
              error={uploadError}
            />

            {baseResume && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="p-4 rounded-lg bg-success-light border border-success/20"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-2 h-2 rounded-full bg-success animate-pulse-soft" />
                  <span className="font-medium text-foreground">Resume Ready</span>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Experience</p>
                    <p className="font-semibold text-foreground">{baseResume.experience.length} positions</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Skills</p>
                    <p className="font-semibold text-foreground">{baseResume.skills.length} skills</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Projects</p>
                    <p className="font-semibold text-foreground">{baseResume.projects?.length || 0} projects</p>
                  </div>
                </div>
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="space-y-2"
            >
              <h2 className="font-display text-2xl font-bold text-foreground">Add Job Descriptions</h2>
              <p className="text-muted-foreground">
                Paste job descriptions to generate tailored resumes. We'll analyze keywords and match your experience.
              </p>
            </motion.div>

            <JobDescriptionInput
              jobs={jobs}
              onAddJob={addJob}
              onRemoveJob={removeJob}
              disabled={!baseResume}
            />

            <GenerateButton
              onClick={generateResumes}
              disabled={!canGenerate}
              isGenerating={isGenerating}
              readyJobs={readyJobs.length}
            />
          </div>

          {/* Right Column - Preview */}
          <div className="lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)]">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="h-full flex flex-col"
            >
              <div className="mb-4">
                <h2 className="font-display text-2xl font-bold text-foreground">Generated Resumes</h2>
                <p className="text-muted-foreground">
                  {generatedResumes.length > 0 
                    ? `${generatedResumes.filter(r => r.status === 'ready').length} resume${generatedResumes.filter(r => r.status === 'ready').length !== 1 ? 's' : ''} ready for download`
                    : 'Your customized resumes will appear here'
                  }
                </p>
              </div>

              <div className="flex-1 rounded-xl border bg-card overflow-hidden">
                <ResumePreview
                  resumes={generatedResumes}
                  selectedId={selectedResumeId}
                  onSelect={setSelectedResumeId}
                  onDownload={handleDownload}
                  isGenerating={isGenerating}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;

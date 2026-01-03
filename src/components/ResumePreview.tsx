import { motion, AnimatePresence } from 'framer-motion';
import { Download, FileText, Eye, Loader2, Star, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { GeneratedResume } from '@/types/resume';

interface ResumePreviewProps {
  resumes: GeneratedResume[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDownload: (resume: GeneratedResume) => void;
  isGenerating: boolean;
}

export function ResumePreview({ resumes, selectedId, onSelect, onDownload, isGenerating }: ResumePreviewProps) {
  const selectedResume = resumes.find(r => r.id === selectedId);

  return (
    <div className="h-full flex flex-col">
      {/* Resume List */}
      <div className="flex-1 overflow-auto">
        <AnimatePresence>
          {resumes.length === 0 && !isGenerating ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-full text-center p-8"
            >
              <div className="p-4 rounded-full bg-muted mb-4">
                <FileText className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="font-medium text-foreground mb-1">No resumes generated yet</p>
              <p className="text-sm text-muted-foreground">
                Upload your resume and add job descriptions to get started
              </p>
            </motion.div>
          ) : (
            <div className="p-4 space-y-3">
              {isGenerating && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-lg border border-primary/30 bg-primary/5"
                >
                  <div className="flex items-center gap-3">
                    <Loader2 className="w-5 h-5 animate-spin text-primary" />
                    <div>
                      <p className="font-medium text-foreground">Generating resumes...</p>
                      <p className="text-sm text-muted-foreground">AI is customizing your resume</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {resumes.map((resume, index) => (
                <motion.div
                  key={resume.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => onSelect(resume.id)}
                  className={cn(
                    "p-4 rounded-lg border cursor-pointer transition-all group",
                    selectedId === resume.id
                      ? "border-primary bg-primary/5 shadow-md"
                      : "border-border bg-card hover:border-primary/50"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-foreground truncate">{resume.title}</p>
                        {resume.status === 'generating' && (
                          <Loader2 className="w-4 h-4 animate-spin text-primary shrink-0" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground truncate">{resume.company}</p>
                      {resume.status === 'ready' && (
                        <div className="flex items-center gap-2 mt-2">
                          <div className="flex items-center gap-1 text-xs text-success">
                            <Star className="w-3 h-3 fill-current" />
                            <span>{resume.matchScore}% match</span>
                          </div>
                        </div>
                      )}
                    </div>
                    <ChevronRight className={cn(
                      "w-5 h-5 text-muted-foreground transition-transform",
                      selectedId === resume.id && "rotate-90"
                    )} />
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Preview Panel */}
      <AnimatePresence>
        {selectedResume && selectedResume.status === 'ready' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="border-t p-4 bg-surface"
          >
            <div className="mb-4">
              <h4 className="font-display font-semibold text-foreground">{selectedResume.title}</h4>
              <p className="text-sm text-muted-foreground">{selectedResume.company}</p>
            </div>

            {/* Resume Content Preview */}
            <div className="bg-card rounded-lg border p-4 mb-4 max-h-[300px] overflow-auto text-sm">
              <div className="mb-4">
                <h5 className="font-semibold text-foreground mb-1">{selectedResume.resumeData.personalInfo.name}</h5>
                <p className="text-muted-foreground text-xs">
                  {selectedResume.resumeData.personalInfo.email} • {selectedResume.resumeData.personalInfo.phone}
                </p>
              </div>

              {selectedResume.resumeData.summary && (
                <div className="mb-4">
                  <h6 className="font-medium text-foreground mb-1 text-xs uppercase tracking-wider">Summary</h6>
                  <p className="text-muted-foreground text-xs">{selectedResume.resumeData.summary}</p>
                </div>
              )}

              <div className="mb-4">
                <h6 className="font-medium text-foreground mb-2 text-xs uppercase tracking-wider">Experience</h6>
                {selectedResume.resumeData.experience.slice(0, 2).map((exp, i) => (
                  <div key={exp.id} className="mb-3 last:mb-0">
                    <p className="font-medium text-foreground text-xs">{exp.title}</p>
                    <p className="text-muted-foreground text-xs">{exp.company}</p>
                    <ul className="mt-1 space-y-0.5">
                      {exp.bullets.slice(0, 2).map((bullet, j) => (
                        <li key={j} className="text-muted-foreground text-xs pl-3 relative before:content-['•'] before:absolute before:left-0">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div>
                <h6 className="font-medium text-foreground mb-1 text-xs uppercase tracking-wider">Skills</h6>
                <div className="flex flex-wrap gap-1">
                  {selectedResume.resumeData.skills.slice(0, 8).map((skill, i) => (
                    <span key={i} className="px-2 py-0.5 text-xs rounded-full bg-muted text-muted-foreground">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <Button
              onClick={() => onDownload(selectedResume)}
              className="w-full gradient-primary text-primary-foreground"
            >
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Briefcase, X, Loader2, Check, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { JobDescription } from '@/types/resume';

interface JobDescriptionInputProps {
  jobs: JobDescription[];
  onAddJob: (company: string, title: string, description: string) => void;
  onRemoveJob: (id: string) => void;
  disabled?: boolean;
}

export function JobDescriptionInput({ jobs, onAddJob, onRemoveJob, disabled }: JobDescriptionInputProps) {
  const [company, setCompany] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isExpanded, setIsExpanded] = useState(true);

  const handleSubmit = () => {
    if (company.trim() && title.trim() && description.trim()) {
      onAddJob(company.trim(), title.trim(), description.trim());
      setCompany('');
      setTitle('');
      setDescription('');
    }
  };

  const getStatusIcon = (status: JobDescription['status']) => {
    switch (status) {
      case 'analyzing':
        return <Loader2 className="w-4 h-4 animate-spin text-primary" />;
      case 'ready':
        return <Check className="w-4 h-4 text-success" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-destructive" />;
      default:
        return <Briefcase className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusText = (status: JobDescription['status']) => {
    switch (status) {
      case 'analyzing':
        return 'Analyzing...';
      case 'ready':
        return 'Ready to generate';
      case 'error':
        return 'Analysis failed';
      default:
        return 'Pending';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="space-y-4"
    >
      {/* Job List */}
      <AnimatePresence>
        {jobs.map((job, index) => (
          <motion.div
            key={job.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
            className={cn(
              "group relative p-4 rounded-lg border bg-card transition-all",
              job.status === 'ready' && "border-success/30",
              job.status === 'error' && "border-destructive/30"
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className={cn(
                  "p-2 rounded-lg shrink-0",
                  job.status === 'ready' && "bg-success/10",
                  job.status === 'error' && "bg-destructive/10",
                  job.status === 'analyzing' && "bg-primary/10",
                  job.status === 'pending' && "bg-muted"
                )}>
                  {getStatusIcon(job.status)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-foreground truncate">{job.title}</p>
                  <p className="text-sm text-muted-foreground truncate">{job.company}</p>
                  <p className="text-xs text-muted-foreground mt-1">{getStatusText(job.status)}</p>
                </div>
              </div>
              <button
                onClick={() => onRemoveJob(job.id)}
                className="p-1 rounded-md opacity-0 group-hover:opacity-100 hover:bg-destructive/10 transition-all"
              >
                <X className="w-4 h-4 text-muted-foreground hover:text-destructive" />
              </button>
            </div>
            {job.status === 'ready' && job.keywords.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1">
                {job.keywords.slice(0, 5).map((keyword, i) => (
                  <span key={i} className="px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary">
                    {keyword}
                  </span>
                ))}
                {job.keywords.length > 5 && (
                  <span className="px-2 py-0.5 text-xs rounded-full bg-muted text-muted-foreground">
                    +{job.keywords.length - 5} more
                  </span>
                )}
              </div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Add Job Form */}
      <motion.div
        layout
        className="rounded-xl border bg-card overflow-hidden"
      >
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full p-4 flex items-center gap-3 hover:bg-muted/50 transition-colors"
        >
          <div className="p-2 rounded-lg bg-primary/10">
            <Plus className="w-4 h-4 text-primary" />
          </div>
          <span className="font-medium text-foreground">Add Job Description</span>
        </button>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="border-t"
            >
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    placeholder="Company name"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    disabled={disabled}
                  />
                  <Input
                    placeholder="Job title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    disabled={disabled}
                  />
                </div>
                <Textarea
                  placeholder="Paste the full job description here..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-[120px] resize-none"
                  disabled={disabled}
                />
                <Button
                  onClick={handleSubmit}
                  disabled={!company.trim() || !title.trim() || !description.trim() || disabled}
                  className="w-full gradient-primary text-primary-foreground"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Job
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

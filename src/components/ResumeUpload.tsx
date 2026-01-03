import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Check, AlertCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ResumeUploadProps {
  onUpload: (file: File) => void;
  isUploading: boolean;
  uploadedFile: File | null;
  error: string | null;
}

export function ResumeUpload({ onUpload, isUploading, uploadedFile, error }: ResumeUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onUpload(acceptedFiles[0]);
    }
  }, [onUpload]);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
    onDragEnter: () => setIsDragging(true),
    onDragLeave: () => setIsDragging(false),
  });

  const getStatusIcon = () => {
    if (isUploading) return <Loader2 className="w-10 h-10 text-primary animate-spin" />;
    if (error) return <AlertCircle className="w-10 h-10 text-destructive" />;
    if (uploadedFile) return <Check className="w-10 h-10 text-success" />;
    return <Upload className="w-10 h-10 text-muted-foreground" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full"
    >
      <div
        {...getRootProps()}
        className={cn(
          "relative overflow-hidden rounded-xl border-2 border-dashed p-8 transition-all duration-300 cursor-pointer",
          "hover:border-primary/50 hover:bg-primary/5",
          isDragging && "border-primary bg-primary/10 scale-[1.02]",
          uploadedFile && !error && "border-success bg-success-light",
          error && "border-destructive bg-destructive/5",
          !uploadedFile && !error && "border-muted-foreground/30 bg-surface"
        )}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center justify-center gap-4 text-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={uploadedFile?.name || 'empty'}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className={cn(
                "p-4 rounded-full",
                uploadedFile && !error && "bg-success/10",
                error && "bg-destructive/10",
                !uploadedFile && !error && "bg-muted"
              )}
            >
              {getStatusIcon()}
            </motion.div>
          </AnimatePresence>

          {isUploading ? (
            <div>
              <p className="text-foreground font-medium">Parsing resume...</p>
              <p className="text-sm text-muted-foreground">This may take a moment</p>
            </div>
          ) : uploadedFile && !error ? (
            <div>
              <div className="flex items-center gap-2 justify-center mb-1">
                <FileText className="w-4 h-4 text-success" />
                <p className="text-foreground font-medium">{uploadedFile.name}</p>
              </div>
              <p className="text-sm text-success">Resume parsed successfully!</p>
              <p className="text-xs text-muted-foreground mt-1">Drop another file to replace</p>
            </div>
          ) : error ? (
            <div>
              <p className="text-destructive font-medium">Upload failed</p>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
          ) : (
            <div>
              <p className="text-foreground font-medium">Drop your resume here</p>
              <p className="text-sm text-muted-foreground">or click to browse</p>
              <p className="text-xs text-muted-foreground mt-2">Supports PDF and DOCX</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

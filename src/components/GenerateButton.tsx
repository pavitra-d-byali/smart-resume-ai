import { motion } from 'framer-motion';
import { Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface GenerateButtonProps {
  onClick: () => void;
  disabled: boolean;
  isGenerating: boolean;
  readyJobs: number;
}

export function GenerateButton({ onClick, disabled, isGenerating, readyJobs }: GenerateButtonProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <Button
        onClick={onClick}
        disabled={disabled || isGenerating}
        size="lg"
        className={cn(
          "w-full h-14 text-lg font-medium relative overflow-hidden group",
          "gradient-primary text-primary-foreground",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          !disabled && !isGenerating && "shadow-glow hover:shadow-xl transition-shadow"
        )}
      >
        {/* Animated background */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
          initial={{ x: '-100%' }}
          animate={!disabled && !isGenerating ? { x: '100%' } : {}}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
        />

        <span className="relative flex items-center gap-2">
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Generating Resumes...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Generate {readyJobs} Resume{readyJobs !== 1 ? 's' : ''}
            </>
          )}
        </span>
      </Button>
    </motion.div>
  );
}

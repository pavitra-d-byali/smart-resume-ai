import { motion } from 'framer-motion';
import { FileText, Sparkles } from 'lucide-react';

export function Header() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-50"
    >
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl gradient-primary shadow-glow">
              <FileText className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl text-foreground">ResumeAI</h1>
              <p className="text-xs text-muted-foreground">Job-Aware Resume Generator</p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-info-light text-info text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            AI-Powered
          </div>
        </div>
      </div>
    </motion.header>
  );
}

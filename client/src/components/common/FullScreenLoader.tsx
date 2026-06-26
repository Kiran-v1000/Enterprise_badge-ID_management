import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';

export function FullScreenLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="flex flex-col items-center gap-4"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.6, ease: 'linear' }}
          className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent shadow-glow"
        >
          <ShieldCheck className="h-7 w-7 text-white" />
        </motion.div>
        <p className="text-sm text-muted-foreground">Securing your session…</p>
      </motion.div>
    </div>
  );
}

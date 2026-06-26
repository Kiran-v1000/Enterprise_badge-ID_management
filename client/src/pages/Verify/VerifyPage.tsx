import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanLine, CheckCircle2, XCircle, ShieldQuestion } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { StatusPill } from '@/components/ui/badge-pill';
import { verifyBadge } from '@/api/badgeApi';
import { extractError } from '@/api/axios';

export default function VerifyPage() {
  const [payload, setPayload] = useState('');

  const verify = useMutation({
    mutationFn: () => verifyBadge(payload.trim()),
  });

  const result = verify.data;

  return (
    <div>
      <PageHeader
        title="Identity Verification"
        description="Validate a badge's signed QR payload against the live record."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Scan or paste payload</CardTitle>
            <CardDescription>
              Paste the QR payload string (signed identity token) decoded from a badge scan.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <textarea
              value={payload}
              onChange={(e) => setPayload(e.target.value)}
              rows={5}
              placeholder="eyJ…  ·  base64url.signature"
              className="w-full rounded-lg border border-input bg-background/60 p-3 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button
              className="w-full"
              disabled={!payload.trim() || verify.isPending}
              onClick={() => verify.mutate()}
            >
              <ScanLine className="h-4 w-4" /> Verify badge
            </Button>
            {verify.isError && (
              <p className="text-sm text-destructive">{extractError(verify.error)}</p>
            )}
          </CardContent>
        </Card>

        <Card className="flex items-center justify-center">
          <CardContent className="w-full py-8">
            <AnimatePresence mode="wait">
              {!result ? (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center text-center text-muted-foreground"
                >
                  <ShieldQuestion className="h-12 w-12" />
                  <p className="mt-3 text-sm">Awaiting verification…</p>
                </motion.div>
              ) : (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center text-center"
                >
                  {result.valid ? (
                    <CheckCircle2 className="h-16 w-16 text-success" />
                  ) : (
                    <XCircle className="h-16 w-16 text-destructive" />
                  )}
                  <h3 className="mt-3 text-xl font-bold">
                    {result.valid ? 'Valid Badge' : 'Verification Failed'}
                  </h3>
                  {result.reason && (
                    <p className="mt-1 text-sm text-muted-foreground">{result.reason}</p>
                  )}

                  {result.badge && (
                    <div className="mt-6 w-full rounded-xl border border-border/60 bg-secondary/40 p-4">
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={result.badge.employee?.photoUrl}
                          firstName={result.badge.employee?.firstName}
                          lastName={result.badge.employee?.lastName}
                          className="h-11 w-11"
                        />
                        <div className="min-w-0 text-left">
                          <p className="truncate font-semibold">
                            {result.badge.employee
                              ? `${result.badge.employee.firstName} ${result.badge.employee.lastName}`
                              : 'Unassigned'}
                          </p>
                          <p className="truncate font-mono text-xs text-muted-foreground">
                            {result.badge.badgeNumber}
                          </p>
                        </div>
                        <div className="ml-auto">
                          <StatusPill status={result.badge.status} />
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

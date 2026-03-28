import { useState, useEffect, useCallback } from 'react';
import { ConversionService } from '../services/api';
import type { ConversionJob } from '../types';
import { ConversionStatus } from '../types';

interface UseJobStatusOptions {
  pollInterval?: number;
  enabled?: boolean;
}

export function useJobStatus(
  jobId: string | null,
  options: UseJobStatusOptions = {}
) {
  const { pollInterval = 2000, enabled = true } = options;
  
  const [job, setJob] = useState<ConversionJob | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchJob = useCallback(async () => {
    if (!jobId || !enabled) return;

    try {
      setLoading(true);
      const data = await ConversionService.getJobStatus(jobId);
      setJob(data);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [jobId, enabled]);

  useEffect(() => {
    if (!jobId || !enabled) return;

    // Initial fetch
    fetchJob();

    // Poll for updates if job is in progress
    const shouldPoll =
      job?.status === ConversionStatus.Pending ||
      job?.status === ConversionStatus.Uploading ||
      job?.status === ConversionStatus.Parsing ||
      job?.status === ConversionStatus.Converting ||
      job?.status === ConversionStatus.GeneratingReport;

    if (shouldPoll) {
      const interval = setInterval(fetchJob, pollInterval);
      return () => clearInterval(interval);
    }
  }, [jobId, enabled, job?.status, pollInterval, fetchJob]);

  return { job, loading, error, refetch: fetchJob };
}

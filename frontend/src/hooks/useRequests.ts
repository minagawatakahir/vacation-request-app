import { useEffect, useState } from 'react';
import { getRequests } from '../api/requests-api';
import { VacationRequest } from '../models/vacation-request';

export const useRequests = () => {
  const [requests, setRequests] = useState<VacationRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const result = await getRequests();
      setRequests(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'エラーが発生しました');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  return { requests, loading, error, refetch: fetchRequests };
};

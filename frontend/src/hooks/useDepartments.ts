import { useCallback, useEffect, useState } from 'react';
import { apiMessage, fetchDepartments } from '../lib/api';
import type { Department } from '../types/api';

interface DepartmentsState {
  departments: Department[];
  notice: string;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useDepartments(): DepartmentsState {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  const reload = useCallback(() => setNonce((value) => value + 1), []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchDepartments()
      .then((data) => {
        if (!active) {
          return;
        }
        setDepartments(data.items);
        setNotice(data.notice);
      })
      .catch((cause) => {
        if (active) {
          setError(apiMessage(cause));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [nonce]);

  return { departments, notice, loading, error, reload };
}

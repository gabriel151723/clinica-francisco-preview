import { useEffect, useState } from 'react';
import { getSalvadorClinicStatus, type ClinicOpenStatus } from '../utils/clinicHours';

export function useClinicOpenStatus(): ClinicOpenStatus {
  const [status, setStatus] = useState<ClinicOpenStatus>(() =>
    getSalvadorClinicStatus()
  );

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setStatus(getSalvadorClinicStatus());
    }, 60_000);

    return () => window.clearInterval(intervalId);
  }, []);

  return status;
}

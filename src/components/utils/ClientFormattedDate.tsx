
'use client';

import { useState, useEffect } from 'react';

interface ClientFormattedDateProps {
  isoDateString: string;
}

export function ClientFormattedDate({ isoDateString }: ClientFormattedDateProps) {
  const [formattedDate, setFormattedDate] = useState<string | null>(null);

  useEffect(() => {
    // This ensures this code runs only on the client after hydration and uses IST
    setFormattedDate(new Date(isoDateString).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
    }));
  }, [isoDateString]);

  if (formattedDate === null) {
    // Basic placeholder with fixed formatting to avoid mismatches
    const dateObject = new Date(isoDateString);
    const year = dateObject.getUTCFullYear();
    const month = (dateObject.getUTCMonth() + 1).toString().padStart(2, '0');
    const day = dateObject.getUTCDate().toString().padStart(2, '0');
    return <>{`${year}-${month}-${day} (IST resolving...)`}</>;
  }

  return <>{formattedDate}</>;
}

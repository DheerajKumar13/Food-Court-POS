
'use client';

import { useState, useEffect } from 'react';

interface ClientFormattedDateProps {
  isoDateString: string;
}

export function ClientFormattedDate({ isoDateString }: ClientFormattedDateProps) {
  const [formattedDate, setFormattedDate] = useState<string | null>(null);

  useEffect(() => {
    // This ensures this code runs only on the client after hydration
    setFormattedDate(new Date(isoDateString).toLocaleString());
  }, [isoDateString]);

  if (formattedDate === null) {
    // Placeholder rendered on the server and initially on the client.
    // This should be a deterministic format not reliant on client's locale for time.
    const dateObject = new Date(isoDateString);
    const year = dateObject.getFullYear();
    const month = (dateObject.getMonth() + 1).toString().padStart(2, '0'); // getMonth() is 0-indexed
    const day = dateObject.getDate().toString().padStart(2, '0');
    // You can customize this placeholder further, e.g., add a static time or just "Loading time..."
    return <>{`${year}-${month}-${day} (resolving time...)`}</>;
  }

  return <>{formattedDate}</>;
}

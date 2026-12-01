import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { downloadCertificatePdf } from './certificates.api';

export function CertificateButton({ courseId }: { courseId: number }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function download() {
    setBusy(true); setError('');
    try { await downloadCertificatePdf(courseId); }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'Certificate could not be downloaded.'); }
    finally { setBusy(false); }
  }
  return <div><Button variant="outline" disabled={busy} onClick={download}>{busy ? 'Preparing certificate…' : 'Download certificate'}</Button>{error && <p role="alert">{error}</p>}</div>;
}

'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckIcon, ExternalLinkIcon, XIcon } from 'lucide-react';
import Modal from '@/components/Modal';
import Spinner from '@/components/Spinner';
import { fieldClass } from '@/components/sitter/fields';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Segmented } from '@/components/ui/segmented';
import { wallClock } from '@/lib/bookings';
import {
  SPECIES_LABEL,
  verificationApi,
  type VerificationRequest,
  type VerificationStatus,
} from '@/lib/sitters';

const STATUS: Record<VerificationStatus, { label: string; variant: 'warning' | 'success' | 'destructive' }> = {
  PENDING: { label: 'Pendiente', variant: 'warning' },
  APPROVED: { label: 'Aprobado', variant: 'success' },
  REJECTED: { label: 'Rechazado', variant: 'destructive' },
};

function Answer({ label, text }: { label: string; text: string | null }) {
  if (!text) return null;
  return (
    <div>
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="text-sm whitespace-pre-line text-ink">{text}</p>
    </div>
  );
}

/**
 * Sitters waiting to be approved: what they told us about their experience next to their profile.
 * Approving publishes the profile; rejecting (or revoking an approval) takes it down, with a reason
 * the sitter reads by email and in their editor.
 */
export default function AdminSitterVerifications() {
  const [filter, setFilter] = useState<VerificationStatus>('PENDING');
  const [rows, setRows] = useState<VerificationRequest[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState<VerificationRequest | null>(null);
  const [reason, setReason] = useState('');

  const load = useCallback(() => {
    verificationApi
      .list(filter)
      .then(setRows)
      .catch((e: Error) => setError(e.message));
  }, [filter]);

  useEffect(load, [load]);

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      await action();
      setRejecting(null);
      setReason('');
      load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Lee la experiencia y el perfil. Al aprobar, el perfil se publica con la medalla Verificado.
        </p>
        <Segmented
          aria-label="Estado de la solicitud"
          value={filter}
          onChange={(v) => {
            setRows(null);
            setFilter(v);
          }}
          options={(['PENDING', 'APPROVED', 'REJECTED'] as VerificationStatus[]).map((s) => ({
            value: s,
            label: STATUS[s].label,
          }))}
        />
      </div>
      {error && !rejecting && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {rows === null ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No hay solicitudes en este estado.</p>
      ) : (
        rows.map((r) => (
          <Card key={r.userId}>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-medium text-ink">{r.displayName || r.name}</h3>
                    <Badge variant={STATUS[r.status].variant}>{STATUS[r.status].label}</Badge>
                    {r.published && <Badge variant="secondary">Publicado</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {r.name} · {r.email}
                    {r.commune ? ` · ${r.commune}` : ''}
                    {r.memberSince ? ` · cuenta desde ${r.memberSince}` : ''}
                  </p>
                  {r.submittedAt && (
                    <p className="text-xs text-muted-foreground">Enviada el {wallClock(r.submittedAt)}</p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {r.published && (
                    <Link
                      href={`/cuidadores/${r.userId}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-sm font-medium text-primary"
                    >
                      Ver perfil <ExternalLinkIcon className="size-3.5" aria-hidden="true" />
                    </Link>
                  )}
                  {r.status === 'PENDING' && (
                    <Button size="sm" disabled={busy} onClick={() => run(() => verificationApi.approve(r.userId, ''))}>
                      <CheckIcon />
                      Aprobar
                    </Button>
                  )}
                  {r.status !== 'REJECTED' && (
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => setRejecting(r)}>
                      <XIcon />
                      {r.status === 'APPROVED' ? 'Revocar' : 'Rechazar'}
                    </Button>
                  )}
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <Answer label="Experiencia" text={r.experience} />
                  <Answer label="Animales que ha cuidado" text={r.petsCared} />
                  <Answer label="Ante una emergencia" text={r.emergencyPlan} />
                  <Answer label="Referencia" text={r.referenceContact} />
                </div>
                <div className="space-y-3 rounded-card bg-cream p-3">
                  <Answer label="Frase" text={r.headline} />
                  <Answer label="Sobre mí" text={r.bio} />
                  <p className="text-sm text-ink">
                    {r.yearsExperience != null ? `${r.yearsExperience} años de experiencia · ` : ''}
                    {r.species.map((s) => SPECIES_LABEL[s]).join(', ')}
                  </p>
                </div>
              </div>
              {r.decisionNote && (
                <p className="text-sm text-muted-foreground">
                  Nota de la decisión: {r.decisionNote}
                  {r.reviewedAt ? ` (${wallClock(r.reviewedAt)})` : ''}
                </p>
              )}
            </CardContent>
          </Card>
        ))
      )}

      <Modal
        isOpen={rejecting !== null}
        onClose={() => setRejecting(null)}
        title={rejecting?.status === 'APPROVED' ? 'Revocar aprobación' : 'Rechazar solicitud'}
        error={rejecting ? error : ''}
      >
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (rejecting) run(() => verificationApi.reject(rejecting.userId, reason));
          }}
        >
          <p className="text-sm text-ink-soft">
            {rejecting?.status === 'APPROVED'
              ? 'Su perfil deja de estar publicado. '
              : ''}
            El cuidador recibe el motivo por correo y puede corregir y enviar de nuevo.
          </p>
          <textarea
            className={fieldClass}
            rows={4}
            maxLength={1000}
            placeholder="Ej.: Cuéntanos con más detalle qué experiencia tienes cuidando perros grandes."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            aria-label="Motivo"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setRejecting(null)}>
              Cancelar
            </Button>
            <Button type="submit" variant="destructive" disabled={busy || reason.trim().length < 10}>
              {busy && <Spinner />}
              {rejecting?.status === 'APPROVED' ? 'Revocar' : 'Rechazar'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

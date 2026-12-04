'use client';

import { useState } from 'react';
import { CheckCircle2Icon, CircleIcon, EyeIcon, EyeOffIcon } from 'lucide-react';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import ButtonLink from '@/components/ui/button-link';
import { Card, CardContent } from '@/components/ui/card';
import { sitterProfileApi, type MySitterProfile } from '@/lib/sitters';

/** Draft or published, what's still missing, and the switch between the two. */
export default function PublishCard({
  profile,
  onChange,
}: {
  profile: MySitterProfile;
  onChange: (profile: MySitterProfile) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const missing = profile.missingToPublish;
  const approved = !profile.verification.required || profile.verification.status === 'APPROVED';

  const toggle = async () => {
    setBusy(true);
    setError(null);
    try {
      onChange(await (profile.published ? sitterProfileApi.unpublish() : sitterProfileApi.publish()));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cambiar la visibilidad');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className={profile.published ? 'border-sage-100 bg-sage-50' : undefined}>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">{profile.published ? 'Publicado' : 'Borrador'}</p>
            <p className="mt-1 font-display text-xl font-medium text-ink">
              {profile.published
                ? 'Los dueños ya pueden ver tu perfil.'
                : missing.length > 0
                  ? 'Completa tu perfil para publicarlo.'
                  : !approved
                    ? 'Tu perfil se publica cuando te aprobemos.'
                    : 'Tu perfil está listo para publicarse.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.published && (
              <ButtonLink href={`/cuidadores/${profile.userId}`} variant="outline">
                <EyeIcon />
                Ver mi página
              </ButtonLink>
            )}
            <Button
              type="button"
              variant={profile.published ? 'outline' : 'default'}
              disabled={busy || (!profile.published && (missing.length > 0 || !approved))}
              onClick={toggle}
            >
              {busy ? <Spinner /> : profile.published ? <EyeOffIcon /> : <EyeIcon />}
              {profile.published ? 'Ocultar perfil' : 'Publicar perfil'}
            </Button>
          </div>
        </div>
        {!profile.published && missing.length > 0 && (
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {missing.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-gray-700">
                <CircleIcon className="size-4 text-gray-400" aria-hidden="true" />
                Falta {item}
              </li>
            ))}
          </ul>
        )}
        {profile.published && (
          <p className="flex items-center gap-2 text-sm text-sage-800">
            <CheckCircle2Icon className="size-4" aria-hidden="true" />
            Si quitas algo imprescindible (la única foto, todos los servicios…), el perfil vuelve a borrador.
          </p>
        )}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}

'use client';

import { useState } from 'react';
import { ClockIcon, SendIcon, ShieldCheckIcon, TriangleAlertIcon } from 'lucide-react';
import Spinner from '@/components/Spinner';
import { Field, fieldClass } from '@/components/sitter/fields';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { verificationApi, type MySitterProfile } from '@/lib/sitters';

const MIN_EXPERIENCE = 150;
const MIN_EMERGENCY = 60;

/**
 * Verification without documents: the sitter tells us about their experience and we read it,
 * together with their profile, before approving them. Shown until they're approved.
 */
export default function VerificationCard({
  profile,
  onChange,
}: {
  profile: MySitterProfile;
  onChange: (profile: MySitterProfile) => void;
}) {
  const v = profile.verification;
  const [editing, setEditing] = useState(v.status === null);
  const [experience, setExperience] = useState(v.experience ?? '');
  const [petsCared, setPetsCared] = useState(v.petsCared ?? '');
  const [emergencyPlan, setEmergencyPlan] = useState(v.emergencyPlan ?? '');
  const [referenceContact, setReferenceContact] = useState(v.referenceContact ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!v.required || v.status === 'APPROVED') return null;

  const profileMissing = profile.missingToPublish.length > 0;
  const ready =
    experience.trim().length >= MIN_EXPERIENCE &&
    petsCared.trim().length > 0 &&
    emergencyPlan.trim().length >= MIN_EMERGENCY &&
    !profileMissing;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      onChange(await verificationApi.submit({ experience, petsCared, emergencyPlan, referenceContact }));
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo enviar');
    } finally {
      setBusy(false);
    }
  };

  if (v.status === 'PENDING' && !editing) {
    return (
      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="flex flex-wrap items-start gap-4">
          <ClockIcon className="mt-1 size-6 text-amber-800" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="eyebrow">En revisión</p>
            <p className="mt-1 font-display text-xl font-medium text-ink">Estamos revisando tu solicitud.</p>
            <p className="mt-1 text-sm text-gray-700">
              Leemos tu experiencia junto con tu perfil y te avisamos por correo, normalmente en menos de 48 horas.
              Mientras tanto puedes seguir mejorando tu perfil.
            </p>
          </div>
          <Button type="button" variant="outline" onClick={() => setEditing(true)}>
            Editar respuestas
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <ShieldCheckIcon className="size-5 text-primary" aria-hidden="true" />
          <CardTitle>Cuéntanos tu experiencia</CardTitle>
        </div>
        <CardDescription>
          Todos los cuidadores de Dos Colas pasan por una revisión antes de aparecer en la búsqueda. No pedimos
          certificados: leemos lo que nos cuentas y tu perfil, y te aprobamos. Al aprobarte, tu perfil se publica con la
          medalla <strong>Verificado</strong>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {v.status === 'REJECTED' && (
          <Alert variant="destructive" className="mb-5">
            <TriangleAlertIcon />
            <AlertDescription>
              <span>
                No pudimos aprobar tu solicitud{v.decisionNote ? `: ${v.decisionNote}` : '.'} Revisa tus respuestas y
                envíala de nuevo.
              </span>
            </AlertDescription>
          </Alert>
        )}
        <form onSubmit={submit} className="space-y-5">
          <Field
            label="Tu experiencia con animales"
            htmlFor="v-experience"
            hint={`${experience.trim().length}/${MIN_EXPERIENCE} caracteres mínimo. ¿Desde cuándo cuidas mascotas? ¿Propias, de familia, de vecinos, en un refugio o veterinaria?`}
          >
            <textarea
              id="v-experience"
              className={fieldClass}
              rows={5}
              maxLength={3000}
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
            />
          </Field>
          <Field label="¿Qué animales has cuidado?" htmlFor="v-pets" hint="Especies, tamaños, edades, necesidades especiales.">
            <textarea
              id="v-pets"
              className={fieldClass}
              rows={2}
              maxLength={1000}
              value={petsCared}
              onChange={(e) => setPetsCared(e.target.value)}
            />
          </Field>
          <Field
            label="Si una mascota se enferma o se escapa mientras la cuidas, ¿qué haces?"
            htmlFor="v-emergency"
            hint={`${emergencyPlan.trim().length}/${MIN_EMERGENCY} caracteres mínimo.`}
          >
            <textarea
              id="v-emergency"
              className={fieldClass}
              rows={3}
              maxLength={1500}
              value={emergencyPlan}
              onChange={(e) => setEmergencyPlan(e.target.value)}
            />
          </Field>
          <Field
            label="Una referencia (opcional)"
            htmlFor="v-reference"
            hint="Alguien que te haya visto cuidar mascotas: nombre, relación y teléfono o correo. Solo lo ve el equipo."
          >
            <Input
              id="v-reference"
              maxLength={300}
              value={referenceContact}
              onChange={(e) => setReferenceContact(e.target.value)}
            />
          </Field>
          {profileMissing && (
            <p className="text-sm text-amber-800">
              Para enviarla, primero completa tu perfil: {profile.missingToPublish.join(', ')}.
            </p>
          )}
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy || !ready}>
              {busy ? <Spinner /> : <SendIcon />}
              {v.status === null ? 'Enviar a revisión' : 'Enviar de nuevo'}
            </Button>
            {v.status === 'PENDING' && (
              <Button type="button" variant="ghost" onClick={() => setEditing(false)}>
                Cancelar
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

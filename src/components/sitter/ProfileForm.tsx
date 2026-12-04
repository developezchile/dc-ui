'use client';

import { useState } from 'react';
import { LocateFixedIcon, SaveIcon } from 'lucide-react';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { CheckboxGroup, Field, fieldClass } from '@/components/sitter/fields';
import {
  PET_SIZE_LABEL,
  POLICY_INFO,
  REGIONS,
  SPECIES_LABEL,
  sitterProfileApi,
  type CancellationPolicy,
  type MySitterProfile,
  type PetSize,
  type SaveProfileRequest,
  type Species,
} from '@/lib/sitters';
import { cn } from '@/lib/utils';

const MIN_BIO = 80;

function toForm(p: MySitterProfile): SaveProfileRequest {
  return {
    displayName: p.displayName ?? '',
    headline: p.headline ?? '',
    bio: p.bio ?? '',
    routine: p.routine ?? '',
    homeDescription: p.homeDescription ?? '',
    commune: p.commune ?? '',
    region: p.region ?? '',
    lat: p.lat,
    lng: p.lng,
    yearsExperience: p.yearsExperience,
    species: p.species,
    petSizes: p.petSizes,
    cancellationPolicy: p.cancellationPolicy,
  };
}

/** Texts, location and cancellation policy of the sitter's profile: everything saved with one button. */
export default function ProfileForm({
  profile,
  onSaved,
}: {
  profile: MySitterProfile;
  onSaved: (profile: MySitterProfile) => void;
}) {
  const [form, setForm] = useState<SaveProfileRequest>(() => toForm(profile));
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const set = <K extends keyof SaveProfileRequest>(key: K, value: SaveProfileRequest[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  };

  const locate = () => {
    if (!navigator.geolocation) {
      setError('Tu navegador no permite obtener la ubicación.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // Rounded here as well as in the API: the exact position never leaves the browser.
        set('lat', Math.round(pos.coords.latitude * 100) / 100);
        set('lng', Math.round(pos.coords.longitude * 100) / 100);
        setLocating(false);
      },
      () => {
        setError('No pudimos obtener tu ubicación. Revisa el permiso del navegador.');
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10000 },
    );
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const updated = await sitterProfileApi.save(form);
      onSaved(updated);
      setForm(toForm(updated));
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Sobre ti</CardTitle>
          <CardDescription>Lo primero que lee un dueño antes de dejarte a su mascota.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Nombre para mostrar" htmlFor="displayName" hint={`Si lo dejas vacío usamos «${profile.suggestedDisplayName}».`}>
              <Input id="displayName" maxLength={60} value={form.displayName} onChange={(e) => set('displayName', e.target.value)} />
            </Field>
            <Field label="Años de experiencia" htmlFor="years">
              <Input
                id="years"
                type="number"
                min={0}
                max={80}
                inputMode="numeric"
                value={form.yearsExperience ?? ''}
                onChange={(e) => set('yearsExperience', e.target.value === '' ? null : Number(e.target.value))}
              />
            </Field>
          </div>
          <Field label="Frase de presentación" htmlFor="headline" hint={`${form.headline.length}/80`}>
            <Input
              id="headline"
              maxLength={80}
              placeholder="Ej: Cuido perros y gatos en mi casa con patio"
              value={form.headline}
              onChange={(e) => set('headline', e.target.value)}
            />
          </Field>
          <Field
            label="Descripción"
            htmlFor="bio"
            hint={
              form.bio.length < MIN_BIO
                ? `Te faltan ${MIN_BIO - form.bio.length} caracteres para poder publicar.`
                : `${form.bio.length}/3000`
            }
          >
            <textarea
              id="bio"
              rows={6}
              maxLength={3000}
              className={fieldClass}
              placeholder="Tu experiencia con mascotas, por qué te gusta cuidarlas, qué te diferencia…"
              value={form.bio}
              onChange={(e) => set('bio', e.target.value)}
            />
          </Field>
          <CheckboxGroup<Species>
            legend="Especies que cuidas"
            options={(Object.keys(SPECIES_LABEL) as Species[]).map((v) => ({ value: v, label: SPECIES_LABEL[v] }))}
            value={form.species}
            onChange={(v) => set('species', v)}
          />
          <CheckboxGroup<PetSize>
            legend="Tamaños que aceptas"
            options={(Object.keys(PET_SIZE_LABEL) as PetSize[]).map((v) => ({ value: v, label: PET_SIZE_LABEL[v] }))}
            value={form.petSizes}
            onChange={(v) => set('petSizes', v)}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dónde estás</CardTitle>
          <CardDescription>Los dueños ven tu comuna y una ubicación aproximada (a ~1 km). Nunca tu dirección.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Comuna" htmlFor="commune">
              <Input id="commune" maxLength={80} value={form.commune} onChange={(e) => set('commune', e.target.value)} />
            </Field>
            <Field label="Región" htmlFor="region">
              <select id="region" className={cn(fieldClass, 'min-h-11')} value={form.region} onChange={(e) => set('region', e.target.value)}>
                <option value="">Elige tu región</option>
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" variant="outline" onClick={locate} disabled={locating}>
              {locating ? <Spinner /> : <LocateFixedIcon />}
              Usar mi ubicación aproximada
            </Button>
            {form.lat != null && form.lng != null ? (
              <span className="text-sm text-muted-foreground">
                Guardaremos {form.lat.toFixed(2)}, {form.lng.toFixed(2)}.{' '}
                <button type="button" className="font-semibold text-primary hover:underline" onClick={() => { set('lat', null); set('lng', null); }}>
                  Quitar
                </button>
              </span>
            ) : (
              <span className="text-sm text-muted-foreground">Opcional: sirve para que te encuentren por cercanía.</span>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tu casa y tu rutina</CardTitle>
          <CardDescription>Cómo es un día con la mascota y el lugar donde va a estar.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <Field label="Rutina de cuidado" htmlFor="routine">
            <textarea
              id="routine"
              rows={4}
              maxLength={2000}
              className={fieldClass}
              placeholder="Paseos, horarios de comida, cuánto tiempo pasa acompañada…"
              value={form.routine}
              onChange={(e) => set('routine', e.target.value)}
            />
          </Field>
          <Field label="El hogar" htmlFor="home">
            <textarea
              id="home"
              rows={4}
              maxLength={2000}
              className={fieldClass}
              placeholder="Casa o departamento, patio, otras mascotas, niños…"
              value={form.homeDescription}
              onChange={(e) => set('homeDescription', e.target.value)}
            />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Política de cancelación</CardTitle>
          <CardDescription>Se muestra en tu perfil y define cuánto se le devuelve al dueño si cancela.</CardDescription>
        </CardHeader>
        <CardContent>
          <div role="radiogroup" aria-label="Política de cancelación" className="grid gap-3 sm:grid-cols-3">
            {(Object.keys(POLICY_INFO) as CancellationPolicy[]).map((policy) => {
              const active = form.cancellationPolicy === policy;
              return (
                <button
                  key={policy}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => set('cancellationPolicy', policy)}
                  className={cn(
                    'rounded-card border p-4 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                    active ? 'border-primary bg-brand-50' : 'border-line bg-card hover:border-gray-300',
                  )}
                >
                  <span className={cn('block font-semibold', active ? 'text-brand-800' : 'text-ink')}>{POLICY_INFO[policy].label}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{POLICY_INFO[policy].summary}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Si cancelas tú, el dueño siempre recupera todo.</p>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <div className="sticky bottom-4 z-10 flex items-center justify-end gap-3">
        {saved && <span className="rounded-full bg-sage-50 px-3 py-1 text-sm font-semibold text-sage-800">Guardado</span>}
        <Button type="submit" size="lg" disabled={saving} className="shadow-lg shadow-ink/10">
          {saving ? <Spinner /> : <SaveIcon />}
          Guardar perfil
        </Button>
      </div>
    </form>
  );
}

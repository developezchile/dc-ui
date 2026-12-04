'use client';

import { useRef, useState } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, ImagePlusIcon, Trash2Icon } from 'lucide-react';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { shrinkImage, sitterProfileApi, type MySitterProfile } from '@/lib/sitters';

const MAX_PHOTOS = 10;

/** The profile's photos: upload (shrunk in the browser first), reorder, delete. The first one is the cover. */
export default function PhotosManager({
  profile,
  onChange,
}: {
  profile: MySitterProfile;
  onChange: (profile: MySitterProfile) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const photos = profile.photos;

  const upload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const room = MAX_PHOTOS - photos.length;
      for (const file of Array.from(files).slice(0, room)) {
        await sitterProfileApi.addPhoto(await shrinkImage(file));
      }
      if (files.length > room) setError(`Solo se subieron ${room}: el máximo es ${MAX_PHOTOS} fotos.`);
      onChange(await sitterProfileApi.getMine());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo subir la foto');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  const run = async (action: () => Promise<MySitterProfile>) => {
    setBusy(true);
    setError(null);
    try {
      onChange(await action());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo completar la acción');
    } finally {
      setBusy(false);
    }
  };

  const move = (index: number, delta: number) => {
    const ids = photos.map((p) => p.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(index + delta, 0, moved);
    void run(() => sitterProfileApi.reorderPhotos(ids));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Fotos</CardTitle>
        <CardDescription>
          Tú con mascotas, tu casa, el patio. La primera es la portada. Hasta {MAX_PHOTOS} fotos.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo, i) => (
            <figure key={photo.id} className="group relative overflow-hidden rounded-card border border-line bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- served by the API, not by Next's image loader */}
              <img src={photo.url} alt={`Foto ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
              {i === 0 && (
                <span className="absolute top-2 left-2 rounded-full bg-ink px-2.5 py-0.5 text-xs font-bold text-cream">Portada</span>
              )}
              <figcaption className="flex items-center justify-between gap-1 bg-card px-2 py-1.5">
                <div className="flex gap-1">
                  <Button type="button" variant="ghost" size="icon-sm" disabled={busy || i === 0} onClick={() => move(i, -1)} aria-label="Mover antes">
                    <ArrowLeftIcon />
                  </Button>
                  <Button type="button" variant="ghost" size="icon-sm" disabled={busy || i === photos.length - 1} onClick={() => move(i, 1)} aria-label="Mover después">
                    <ArrowRightIcon />
                  </Button>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={busy}
                  onClick={() => run(() => sitterProfileApi.deletePhoto(photo.id))}
                  aria-label="Eliminar foto"
                  className="text-red-600 hover:bg-red-50 hover:text-red-800"
                >
                  <Trash2Icon />
                </Button>
              </figcaption>
            </figure>
          ))}
          {photos.length < MAX_PHOTOS && (
            <button
              type="button"
              disabled={busy}
              onClick={() => input.current?.click()}
              className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-line text-sm font-semibold text-gray-600 transition-colors hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
            >
              {busy ? <Spinner className="size-6" /> : <ImagePlusIcon className="size-6" />}
              {busy ? 'Subiendo…' : 'Agregar fotos'}
            </button>
          )}
        </div>
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          onChange={(e) => void upload(e.target.files)}
        />
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}

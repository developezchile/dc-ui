'use client';

import { useEffect, useState, useCallback } from 'react';
import { petsToCareApi, PetToCare } from '@/lib/api';
import SitterRequestCard from '@/components/SitterRequestCard';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface FindPetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAssigned?: () => void;
}

export default function FindPetsModal({ isOpen, onClose, onAssigned }: FindPetsModalProps) {
  const [petsToCare, setpetsToCare] = useState<PetToCare[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPetsLookingForSitter = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await petsToCareApi.getAvailable();
      setpetsToCare(data);
    } catch (err) {
      setError('No se pudieron cargar las mascotas que buscan cuidador');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      void fetchPetsLookingForSitter();
    }
  }, [isOpen, fetchPetsLookingForSitter]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-6xl">
        <DialogHeader className="border-b border-line px-6 py-5">
          <DialogTitle>Buscar mascotas</DialogTitle>
        </DialogHeader>
        <div className="overflow-y-auto p-6">
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Spinner className="size-7 text-primary" />
            </div>
          ) : petsToCare.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              No hay mascotas buscando cuidador por ahora.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {petsToCare.map((r) => (
                <SitterRequestCard key={r.id} pet={r} onSuccess={onAssigned} />
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import PageSkeleton from '@/components/PageSkeleton';
import BlockedDatesCard from '@/components/sitter/BlockedDatesCard';
import PhotosManager from '@/components/sitter/PhotosManager';
import ProfileForm from '@/components/sitter/ProfileForm';
import PublishCard from '@/components/sitter/PublishCard';
import ServiceEditor from '@/components/sitter/ServiceEditor';
import VerificationCard from '@/components/sitter/VerificationCard';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import { SERVICE_TYPES, sitterProfileApi, type MySitterProfile } from '@/lib/sitters';

/** The sitter's public profile editor: status, photos, texts and the services they offer with their prices. */
export default function SitterProfilePage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [profile, setProfile] = useState<MySitterProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isSitter = !!user?.roles?.includes('SITTER');

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (!isSitter) {
      router.replace('/home');
      return;
    }
    sitterProfileApi
      .getMine()
      .then(setProfile)
      .catch((err) => setError(err instanceof Error ? err.message : 'No se pudo cargar tu perfil'));
  }, [isLoading, user, isSitter, router]);

  if (isLoading || !user || !isSitter || (!profile && !error)) return <PageSkeleton />;

  return (
    <AppShell title="Mi perfil público" subtitle="Lo que ven los dueños cuando buscan cuidador.">
      {error || !profile ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : (
        <div className="space-y-6">
          <VerificationCard profile={profile} onChange={setProfile} />
          <PublishCard profile={profile} onChange={setProfile} />
          <PhotosManager profile={profile} onChange={setProfile} />
          <Card>
            <CardHeader>
              <CardTitle>Servicios y precios</CardTitle>
              <CardDescription>
                Ofrece los que quieras, cada uno con su precio. Los dueños ven tu precio más la tarifa del servicio (
                {Math.round(profile.platformFeePercentage * 100)} %).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {SERVICE_TYPES.map((type) => (
                <ServiceEditor
                  key={type}
                  type={type}
                  existing={profile.services.find((s) => s.type === type)}
                  feePercentage={profile.platformFeePercentage}
                  onChange={setProfile}
                />
              ))}
            </CardContent>
          </Card>
          <BlockedDatesCard />
          <ProfileForm profile={profile} onSaved={setProfile} />
        </div>
      )}
    </AppShell>
  );
}

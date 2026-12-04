import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sé cuidador de mascotas · Dos Colas',
  description:
    'Cuida mascotas cerca de tu casa y gana dinero con tus precios y tus horarios. Sin certificados: cuéntanos tu experiencia y te aprobamos.',
};

export default function CuidarLayout({ children }: { children: React.ReactNode }) {
  return children;
}

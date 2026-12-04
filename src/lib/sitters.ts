import { API_BASE_URL, authApi } from '@/lib/api';

// ---------------------------------------------------------------------------
// Types (mirror dc-api-v2's SitterProfileService views)
// ---------------------------------------------------------------------------

export type ServiceType = 'BOARDING' | 'HOUSE_SITTING' | 'DAYCARE' | 'VISIT' | 'WALK';
export type PriceUnit = 'NIGHT' | 'DAY' | 'HOUR' | 'WALK';
export type Species = 'DOG' | 'CAT' | 'OTHER';
export type PetSize = 'SMALL' | 'MEDIUM' | 'LARGE' | 'XLARGE';
export type CancellationPolicy = 'FLEXIBLE' | 'STANDARD' | 'STRICT';
export type Badge = 'VERIFIED' | 'TOP_RATED' | 'COMPLETE_PROFILE' | 'FLEXIBLE_CANCELLATION';

export interface SitterPhoto {
  id: number;
  url: string;
  position: number;
}

export interface PublicSitterService {
  type: ServiceType;
  priceUnit: PriceUnit;
  /** What the owner pays: the sitter's price plus the platform fee. */
  ownerPrice: number;
  weekdays: number;
  checkIn: string | null;
  checkOut: string | null;
  maxPets: number;
  petSizes: PetSize[];
}

export interface MySitterService extends PublicSitterService {
  /** What the sitter receives. */
  price: number;
  platformFee: number;
  active: boolean;
}

interface ProfileTexts {
  headline: string | null;
  bio: string | null;
  routine: string | null;
  homeDescription: string | null;
  commune: string | null;
  region: string | null;
  yearsExperience: number | null;
  species: Species[];
  petSizes: PetSize[];
  cancellationPolicy: CancellationPolicy;
  photos: SitterPhoto[];
  badges: Badge[];
}

export interface MySitterProfile extends ProfileTexts {
  userId: number;
  displayName: string | null;
  suggestedDisplayName: string;
  lat: number | null;
  lng: number | null;
  published: boolean;
  services: MySitterService[];
  missingToPublish: string[];
  platformFeePercentage: number;
  verification: Verification;
}

export type VerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

/** The sitter's approval: what they told us about their experience, and the admin's decision. */
export interface Verification {
  required: boolean;
  /** null = never sent. */
  status: VerificationStatus | null;
  experience: string | null;
  petsCared: string | null;
  emergencyPlan: string | null;
  referenceContact: string | null;
  submittedAt: string | null;
  decisionNote: string | null;
}

export interface VerificationAnswers {
  experience: string;
  petsCared: string;
  emergencyPlan: string;
  referenceContact: string;
}

export interface Review {
  id: number;
  rating: number;
  comment: string | null;
  ownerName: string | null;
  petName: string | null;
  sitterReply: string | null;
  createdAt: string | null;
  // participants and admins only
  bookingId?: number;
  sitterId?: number;
  hidden?: boolean;
  hiddenReason?: string | null;
}

export const reviewApi = {
  forSitter: (sitterId: number | string) => call<Review[]>(`/public/sitters/${sitterId}/reviews`, {}, false),
  create: (bookingId: number, rating: number, comment: string) =>
    call<Review>(`/bookings/${bookingId}/review`, { method: 'POST', body: JSON.stringify({ rating, comment }) }),
  reply: (reviewId: number, reply: string) =>
    call<Review>(`/reviews/${reviewId}/reply`, { method: 'POST', body: JSON.stringify({ reply }) }),
  adminList: () => call<Review[]>('/admin/reviews'),
  hide: (reviewId: number, reason: string) =>
    call<Review>(`/admin/reviews/${reviewId}/hide`, { method: 'POST', body: JSON.stringify({ reason }) }),
  show: (reviewId: number) => call<Review>(`/admin/reviews/${reviewId}/show`, { method: 'POST' }),
};

export interface VerificationRequest {
  userId: number;
  status: VerificationStatus;
  experience: string | null;
  petsCared: string | null;
  emergencyPlan: string | null;
  referenceContact: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  decisionNote: string | null;
  name: string;
  email: string;
  memberSince: string | null;
  displayName: string | null;
  headline: string | null;
  bio: string | null;
  commune: string | null;
  region: string | null;
  yearsExperience: number | null;
  species: Species[];
  published: boolean;
}

export const verificationApi = {
  submit: (answers: VerificationAnswers) =>
    call<MySitterProfile>('/sitters/me/verification', { method: 'POST', body: JSON.stringify(answers) }),
  list: (status?: VerificationStatus) =>
    call<VerificationRequest[]>(`/admin/sitter-verifications${status ? `?status=${status}` : ''}`),
  approve: (userId: number, note: string) =>
    call<VerificationRequest>(`/admin/sitter-verifications/${userId}/approve`, {
      method: 'POST',
      body: JSON.stringify({ note }),
    }),
  reject: (userId: number, reason: string) =>
    call<VerificationRequest>(`/admin/sitter-verifications/${userId}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
};

/** "4,8" with Chilean decimals. */
export function ratingText(avg: number | null): string {
  return avg == null ? '' : Number(avg).toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export interface PublicSitterProfile extends ProfileTexts {
  id: number;
  displayName: string;
  approxLat: number | null;
  approxLng: number | null;
  ratingAvg: number | null;
  reviewCount: number;
  services: PublicSitterService[];
  memberSince: string | null;
}

export interface SaveProfileRequest {
  displayName: string;
  headline: string;
  bio: string;
  routine: string;
  homeDescription: string;
  commune: string;
  region: string;
  lat: number | null;
  lng: number | null;
  yearsExperience: number | null;
  species: Species[];
  petSizes: PetSize[];
  cancellationPolicy: CancellationPolicy;
}

export interface SaveServiceRequest {
  price: number;
  weekdays: number;
  checkIn: string | null;
  checkOut: string | null;
  maxPets: number;
  petSizes: PetSize[];
  active: boolean;
}

// ---------------------------------------------------------------------------
// Labels
// ---------------------------------------------------------------------------

export const SERVICE_TYPES: ServiceType[] = ['BOARDING', 'HOUSE_SITTING', 'DAYCARE', 'VISIT', 'WALK'];

export const SERVICE_INFO: Record<ServiceType, { label: string; description: string; usesSchedule: boolean }> = {
  BOARDING: { label: 'Alojamiento', description: 'La mascota se queda en tu casa, de día y de noche.', usesSchedule: true },
  HOUSE_SITTING: { label: 'Cuidado a domicilio', description: 'Te quedas en la casa del dueño cuidando a su mascota.', usesSchedule: true },
  DAYCARE: { label: 'Guardería', description: 'La cuidas en tu casa durante el día.', usesSchedule: true },
  VISIT: { label: 'Visitas', description: 'Pasas a la casa del dueño a darle comida y compañía.', usesSchedule: false },
  WALK: { label: 'Paseos', description: 'La paseas cerca de su casa.', usesSchedule: false },
};

export const PRICE_UNIT_LABEL: Record<PriceUnit, string> = {
  NIGHT: 'por noche',
  DAY: 'por día',
  HOUR: 'por hora',
  WALK: 'por paseo',
};

export const SPECIES_LABEL: Record<Species, string> = { DOG: 'Perros', CAT: 'Gatos', OTHER: 'Otros' };

export const PET_SIZE_LABEL: Record<PetSize, string> = {
  SMALL: 'Pequeño · 0–10 kg',
  MEDIUM: 'Mediano · 10–25 kg',
  LARGE: 'Grande · 25–45 kg',
  XLARGE: 'Muy grande · 45+ kg',
};

export const POLICY_INFO: Record<CancellationPolicy, { label: string; summary: string }> = {
  FLEXIBLE: { label: 'Flexible', summary: 'Si el dueño cancela antes del inicio, recupera todo.' },
  STANDARD: { label: 'Estándar', summary: 'Recupera todo si cancela con 48 horas de anticipación; después, la mitad.' },
  STRICT: { label: 'Estricta', summary: 'Recupera todo con 7 días de anticipación, la mitad con 48 horas; después, nada.' },
};

export const BADGE_LABEL: Record<Badge, string> = {
  VERIFIED: 'Verificado',
  TOP_RATED: 'Top evaluado',
  COMPLETE_PROFILE: 'Perfil completo',
  FLEXIBLE_CANCELLATION: 'Cancelación flexible',
};

export const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

/** "Lun, mié y vie" from the bitmask (bit 0 = Monday); "Todos los días" when all seven are on. */
export function weekdaysText(mask: number): string {
  if ((mask & 127) === 127) return 'Todos los días';
  const days = WEEKDAYS.filter((_, i) => mask & (1 << i)).map((d, i) => (i === 0 ? d : d.toLowerCase()));
  if (days.length <= 1) return days.join('');
  return `${days.slice(0, -1).join(', ')} y ${days[days.length - 1]}`;
}

const clp = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });

export function formatCLP(amount: number): string {
  return clp.format(amount);
}

export const REGIONS = [
  'Arica y Parinacota', 'Tarapacá', 'Antofagasta', 'Atacama', 'Coquimbo', 'Valparaíso',
  'Región Metropolitana', "O'Higgins", 'Maule', 'Ñuble', 'Biobío', 'La Araucanía', 'Los Ríos',
  'Los Lagos', 'Aysén', 'Magallanes',
];

// ---------------------------------------------------------------------------
// API
// ---------------------------------------------------------------------------

export async function call<T>(path: string, init: RequestInit = {}, auth = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (auth) headers.set('Authorization', `Bearer ${authApi.getToken()}`);
  if (init.body && typeof init.body === 'string') headers.set('Content-Type', 'application/json');
  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  if (auth && response.status === 401) {
    window.location.href = `/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
    throw new Error('Tu sesión expiró');
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const fieldErrors = body.errors ? Object.entries(body.errors).map(([k, v]) => `${k}: ${v}`).join('; ') : '';
    throw new Error(fieldErrors || body.message || 'No se pudo completar la acción');
  }
  return body as T;
}

export const sitterProfileApi = {
  getMine: () => call<MySitterProfile>('/sitters/me/profile'),
  save: (data: SaveProfileRequest) =>
    call<MySitterProfile>('/sitters/me/profile', { method: 'PUT', body: JSON.stringify(data) }),
  publish: () => call<MySitterProfile>('/sitters/me/profile/publish', { method: 'POST' }),
  unpublish: () => call<MySitterProfile>('/sitters/me/profile/unpublish', { method: 'POST' }),
  /** The image goes as the raw body; the API reads its type from the bytes. */
  addPhoto: (image: Blob) =>
    call<SitterPhoto>('/sitters/me/photos', {
      method: 'POST',
      body: image,
      headers: { 'Content-Type': image.type || 'application/octet-stream' },
    }),
  deletePhoto: (id: number) => call<MySitterProfile>(`/sitters/me/photos/${id}`, { method: 'DELETE' }),
  reorderPhotos: (ids: number[]) =>
    call<MySitterProfile>('/sitters/me/photos/order', { method: 'PUT', body: JSON.stringify({ ids }) }),
  saveService: (type: ServiceType, data: SaveServiceRequest) =>
    call<MySitterProfile>(`/sitters/me/services/${type}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteService: (type: ServiceType) =>
    call<MySitterProfile>(`/sitters/me/services/${type}`, { method: 'DELETE' }),
  getPublic: (id: number | string) => call<PublicSitterProfile>(`/public/sitters/${id}`, {}, false),
};

/**
 * Shrinks a photo in the browser before uploading: at most 1600 px on the long side, re-encoded as
 * JPEG. A phone photo goes from several MB to a few hundred KB, well under the API's 5 MB limit.
 */
export async function shrinkImage(file: File, maxSide = 1600, quality = 0.85): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No se pudo procesar la imagen'))), 'image/jpeg', quality),
  );
}

// ---------------------------------------------------------------------------
// Search and availability (entrega 2)
// ---------------------------------------------------------------------------

export type SearchSort = 'RELEVANCE' | 'DISTANCE' | 'PRICE' | 'RATING';

export const SORT_LABEL: Record<SearchSort, string> = {
  RELEVANCE: 'Recomendados',
  DISTANCE: 'Más cerca',
  PRICE: 'Menor precio',
  RATING: 'Mejor evaluados',
};

/** Every filter as the query string carries it; empty strings mean "any". */
export interface SearchFilters {
  commune: string;
  lat: string;
  lng: string;
  radiusKm: string;
  service: ServiceType | '';
  from: string;
  to: string;
  species: Species | '';
  petSize: PetSize | '';
  maxPrice: string;
  sort: SearchSort | '';
  page: string;
}

export const SEARCH_KEYS: (keyof SearchFilters)[] = [
  'commune', 'lat', 'lng', 'radiusKm', 'service', 'from', 'to', 'species', 'petSize', 'maxPrice', 'sort', 'page',
];

export function filtersFrom(params: URLSearchParams): SearchFilters {
  const filters = {} as SearchFilters;
  for (const key of SEARCH_KEYS) (filters as unknown as Record<string, string>)[key] = params.get(key) ?? '';
  return filters;
}

export function queryFrom(filters: Partial<SearchFilters>): string {
  const params = new URLSearchParams();
  for (const key of SEARCH_KEYS) {
    const value = filters[key];
    if (value) params.set(key, value);
  }
  return params.toString();
}

export interface SearchItem {
  id: number;
  displayName: string;
  headline: string | null;
  commune: string | null;
  region: string | null;
  approxLat: number | null;
  approxLng: number | null;
  distanceKm: number | null;
  ratingAvg: number | null;
  reviewCount: number;
  coverUrl: string | null;
  service: ServiceType;
  priceUnit: PriceUnit;
  ownerPrice: number;
  flexibleCancellation: boolean;
  badges: Badge[];
}

export interface SearchResult {
  items: SearchItem[];
  total: number;
  page: number;
  pageSize: number;
  center?: { lat: number; lng: number; radiusKm: number; commune: string | null };
}

export interface SitterCalendar {
  service: ServiceType;
  from: string;
  to: string;
  unavailable: string[];
}

export interface BlockedDates {
  id: number;
  from: string;
  to: string;
  reason: string | null;
}

export const searchApi = {
  search: (filters: Partial<SearchFilters>) => call<SearchResult>(`/public/sitters?${queryFrom(filters)}`, {}, false),
  communes: () => call<{ communes: string[] }>('/public/communes', {}, false).then((r) => r.communes),
  calendar: (id: number | string, service: ServiceType) =>
    call<SitterCalendar>(`/public/sitters/${id}/availability?service=${service}`, {}, false),
};

export const availabilityApi = {
  listBlocked: () => call<BlockedDates[]>('/sitters/me/blocked-dates'),
  block: (from: string, to: string, reason: string) =>
    call<BlockedDates>('/sitters/me/blocked-dates', {
      method: 'POST',
      body: JSON.stringify({ from, to: to || from, reason: reason || null }),
    }),
  unblock: (id: number) => call<{ deleted: boolean }>(`/sitters/me/blocked-dates/${id}`, { method: 'DELETE' }),
};

/** Today in Chile as YYYY-MM-DD, whatever the browser's time zone. */
export function todayInChile(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago' }).format(new Date());
}

const longDate = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short', timeZone: 'UTC' });

/** "12 dic" from "2026-12-12" (read as a calendar date, no time zone shifts). */
export function shortDate(iso: string): string {
  return longDate.format(new Date(`${iso}T00:00:00Z`));
}

const PET_TYPE_WORDS: Record<string, string> = {
  dog: 'Perro', perro: 'Perro', perra: 'Perra',
  cat: 'Gato', gato: 'Gato', gata: 'Gata',
  bird: 'Ave', ave: 'Ave', pajaro: 'Pájaro', 'pájaro': 'Pájaro',
  rabbit: 'Conejo', conejo: 'Conejo',
  hamster: 'Hámster', 'hámster': 'Hámster',
  fish: 'Pez', pez: 'Pez',
  turtle: 'Tortuga', tortuga: 'Tortuga',
  other: 'Otro', otro: 'Otro',
};

/** The pet's species is free text: show common ones (also typed in English) in Spanish, the rest as typed. */
export function petTypeLabel(type: string | null | undefined): string {
  if (!type) return '';
  const known = PET_TYPE_WORDS[type.trim().toLowerCase()];
  return known ?? type.trim();
}

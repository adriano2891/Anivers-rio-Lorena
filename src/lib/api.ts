import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  onSnapshot,
  writeBatch,
  QuerySnapshot,
  DocumentData,
  Unsubscribe
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError, stripUndefined } from './firebase';
import { CondoEvent, Invitation, NotificationItem, WhatsAppTemplates } from '../types';

export const API_BASE = '/api';

const DEFAULT_TEMPLATES: WhatsAppTemplates = {
  confirmed:
    'Olá, {Responsavel}! 🎉\n\nQue alegria ter a sua confirmação para o {Evento}!\nEstamos muito felizes em celebrar esse momento especial com {Familia}.\n\n📅 Data: {Data}\n🕐 Horário: {Horario}\n📍 Local: {Local}\n📌 Endereço: {Endereco}\n\n👥 Total de pessoas confirmadas: {TotalPessoas} ({Adultos} adultos, {Criancas} crianças)\n\nAté lá com muito carinho e comemoração! ✨',
  viewedNotConfirmed:
    'Olá, {Responsavel}! 🌸\n\nPassando para saber se conseguiu abrir o convite especial para o {Evento}.\n\nA presença de vocês será muito especial para nós!\n\nAssista ao vídeo e abra o convite para confirmar sua presença e ver como chegar:\n👉 {Link}\n\nQualquer dúvida estamos à disposição! 💕',
  notViewed:
    'Olá, {Responsavel}! 🎂✨\n\nVocê e {Familia} são nossos convidados de honra para o {Evento}!\n\nAssista ao vídeo e abra o convite para confirmar sua presença e ver como chegar:\n👉 {Link}\n\n📅 Data: {Data}\n🕐 Horário: {Horario}\n📍 Local: {Local} ({Endereco})\n\nEsperamos muito por vocês! 💖',
  reminder:
    'Olá, {Responsavel}! 🎈\n\nLembrando com carinho que o {Evento} está chegando!\n\n📅 Data: {Data}\n🕐 Horário: {Horario}\n📍 Local: {Local}\n📌 Endereço: {Endereco}\n\nAbra o convite para confirmar sua presença e ver como chegar:\n👉 {Link}\n\nNos vemos na festa! 🎉',
  thankYou:
    'Olá, {Responsavel}! 💖\n\nAgradecemos de todo coração a presença de vocês no {Evento}! Foi um dia inesquecível e repleto de alegria graças ao carinho de todos. Um grande abraço com muito amor! 🎂✨'
};

const DEFAULT_EVENT_ADDRESS =
  'Av. Rotary, 1520 – Vila das Bandeiras, Guarulhos - Condomínio PIN Internacional Guarulhos';

const INITIAL_EVENT: CondoEvent = {
  id: 'evt-2026-seguranca',
  title: 'Aniversário da Lorena',
  date: '2027-01-09',
  time: '17h',
  location: 'Condomínio PIN Internacional Guarulhos',
  address: DEFAULT_EVENT_ADDRESS,
  bannerUrl: 'https://i.ibb.co/8gD4w6WJ/LIMK.png',
  videoUrl: '/assets/aistudio/lORENA_FINAL_36b5a50c.mp4',
  logoUrl: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=300&q=80',
  presentationText: 'Bem-vindo ao Aniversário da Lorena! Assista ao vídeo e confirme sua presença.',
  shareTitle: 'Aniversário da Lorena (9 Anos) | Convite Especial',
  shareDescription: 'Assista ao vídeo e abra o convite para confirmar sua presença e ver como chegar.',
  requireJanitor: false,
  maxParticipants: 150,
  confirmationDeadline: '2027-01-07',
  waitingListEnabled: true,
  status: 'active',
  whatsappTemplates: { ...DEFAULT_TEMPLATES },
  createdAt: '2026-08-28T02:43:42.858Z',
  updatedAt: '2026-09-24T07:07:28.578Z',
  coverHotspots: [
    {
      id: 'hs-1',
      name: 'Confirmar Presença',
      actionType: 'confirm_rsvp',
      targetUrl: '#formulario',
      openInNewTab: false,
      x: 2,
      y: 92.5,
      width: 31,
      height: 6.8
    },
    {
      id: 'hs-2',
      name: 'Saber Como Chegar',
      actionType: 'google_maps',
      targetUrl: 'https://maps.google.com/?q=' + encodeURIComponent(DEFAULT_EVENT_ADDRESS),
      openInNewTab: true,
      x: 67,
      y: 92.5,
      width: 31,
      height: 6.8
    }
  ]
};

const INITIAL_INVITATIONS: Invitation[] = [
  {
    id: 'inv-1788327021288-0k12',
    code: 'TQLBX2',
    eventId: 'evt-2026-seguranca',
    responsibleName: 'Adriano',
    familyOrGroup: 'Família Sol',
    guestsNames: 'Antonio',
    adultsCount: 2,
    childrenCount: 0,
    specialNeeds: '',
    condoName: 'Família Sol',
    managerName: 'Adriano',
    janitorName: 'Antonio',
    whatsapp: '(11) 93473-9629',
    attendeeRole: 'both',
    participantCount: 2,
    status: 'confirmed',
    viewCount: 1,
    firstViewedAt: '2026-09-02T05:30:21.288Z',
    lastViewedAt: '2026-09-02T05:30:21.288Z',
    confirmedAt: '2026-09-02T05:30:21.288Z',
    declinedAt: null,
    checkedInAt: null,
    internalNotes: 'Inscrição via Link Geral',
    history: [
      {
        id: 'h-1788327021288-1',
        timestamp: '2026-09-02T05:30:21.288Z',
        type: 'created',
        description: 'Convite gerado automaticamente via Formulário Geral'
      },
      {
        id: 'h-1788327021288-2',
        timestamp: '2026-09-02T05:30:21.288Z',
        type: 'confirmed',
        description: 'Presença confirmada pelo formulário aberto: Síndico e Zelador (2 pessoas)'
      },
      {
        id: 'h-1788327058775',
        timestamp: '2026-09-02T05:30:58.775Z',
        type: 'whatsapp_opened',
        description: 'Mensagem WhatsApp disparada/aberta (confirmed)'
      }
    ],
    createdAt: '2026-09-02T05:30:21.288Z',
    updatedAt: '2026-09-02T05:30:58.775Z',
    checkInCode: 'CHK-TQLBX2'
  }
];

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1788327021331',
    eventId: 'evt-2026-seguranca',
    title: 'Nova Inscrição (Formulário Geral)',
    message: 'sol (Adriano) confirmou presença pelo link geral (2 pessoas).',
    timestamp: '2026-09-02T05:30:21.288Z',
    type: 'confirmed',
    invitationCode: 'TQLBX2',
    read: false
  },
  {
    id: 'notif-1788324299581',
    eventId: 'evt-2026-seguranca',
    title: 'Inscrição confirmada (Formulário Geral)',
    message: 'Vista (Adriano) confirmou presença via link público geral (2 pessoas).',
    timestamp: '2026-09-02T04:44:59.548Z',
    type: 'confirmed',
    invitationCode: 'WTR3M8',
    read: false
  },
  {
    id: 'notif-1788321788115',
    eventId: 'evt-2026-seguranca',
    title: 'Nova Inscrição (Formulário Geral)',
    message: 'sol (Adriano) confirmou presença pelo link geral (2 pessoas).',
    timestamp: '2026-09-02T04:03:08.075Z',
    type: 'confirmed',
    invitationCode: 'WTR3M8',
    read: false
  },
  {
    id: 'notif-1',
    eventId: 'evt-2026-seguranca',
    title: 'Nova confirmação recebida',
    message: 'Condomínio Grand Park Tower confirmou presença (2 participantes).',
    timestamp: '2026-08-31T02:43:42.858Z',
    type: 'confirmed',
    invitationCode: 'PARK01',
    read: true
  },
  {
    id: 'notif-2',
    eventId: 'evt-2026-seguranca',
    title: 'Nova confirmação recebida',
    message: 'Residencial Solar das Palmeiras confirmou presença (1 participante).',
    timestamp: '2026-09-01T02:43:42.858Z',
    type: 'confirmed',
    invitationCode: 'SOL928',
    read: false
  },
  {
    id: 'notif-3',
    eventId: 'evt-2026-seguranca',
    title: 'Convite visualizado',
    message: 'Edifício Bela Vista Plaza visualizou o convite.',
    timestamp: '2026-09-01T08:43:42.858Z',
    type: 'viewed',
    invitationCode: 'BELA44',
    read: false
  }
];

function sanitizeId(raw: string, fallbackPrefix: string): string {
  const cleaned = (raw || '').replace(/[^a-zA-Z0-9_-]/g, '');
  if (cleaned.length > 0) return cleaned.slice(0, 128);
  return `${fallbackPrefix}-${Date.now()}`;
}

function clampStr(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.slice(0, maxLen);
}

function sanitizeEventForFirestore(ev: CondoEvent): CondoEvent {
  const tpl = ev.whatsappTemplates || DEFAULT_TEMPLATES;
  const cleanTemplates: WhatsAppTemplates = {
    confirmed: clampStr(tpl.confirmed, 3000, DEFAULT_TEMPLATES.confirmed),
    viewedNotConfirmed: clampStr(tpl.viewedNotConfirmed, 3000, DEFAULT_TEMPLATES.viewedNotConfirmed),
    notViewed: clampStr(tpl.notViewed, 3000, DEFAULT_TEMPLATES.notViewed),
    reminder: clampStr(tpl.reminder, 3000, DEFAULT_TEMPLATES.reminder),
    thankYou: clampStr(tpl.thankYou, 3000, DEFAULT_TEMPLATES.thankYou)
  };

  const sanitized: CondoEvent = {
    id: sanitizeId(ev.id, 'evt'),
    title: clampStr(ev.title, 200, 'Aniversário da Lorena') || 'Aniversário da Lorena',
    date: clampStr(ev.date, 40, '2027-01-09') || '2027-01-09',
    time: clampStr(ev.time, 40, '17h') || '17h',
    location: clampStr(ev.location, 300, 'Condomínio PIN Internacional Guarulhos'),
    address: clampStr(ev.address, 500, DEFAULT_EVENT_ADDRESS),
    bannerUrl: clampStr(ev.bannerUrl, 700000, 'https://i.ibb.co/8gD4w6WJ/LIMK.png'),
    logoUrl: clampStr(
      ev.logoUrl,
      700000,
      'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=300&q=80'
    ),
    presentationText: clampStr(ev.presentationText, 2000, ''),
    requireJanitor: Boolean(ev.requireJanitor),
    maxParticipants: Math.max(1, Math.min(10000, Number(ev.maxParticipants) || 150)),
    confirmationDeadline: clampStr(ev.confirmationDeadline, 40, ''),
    waitingListEnabled: ev.waitingListEnabled !== false,
    status: (['active', 'archived', 'draft'].includes(ev.status) ? ev.status : 'active') as CondoEvent['status'],
    whatsappTemplates: cleanTemplates,
    createdAt: clampStr(ev.createdAt, 64, new Date().toISOString()),
    updatedAt: clampStr(ev.updatedAt, 64, new Date().toISOString())
  };

  if (ev.videoUrl !== undefined && ev.videoUrl !== null) {
    sanitized.videoUrl = clampStr(ev.videoUrl, 2000, '');
  }
  if (ev.shareImageUrl !== undefined && ev.shareImageUrl !== null) {
    sanitized.shareImageUrl = clampStr(ev.shareImageUrl, 700000, '');
  }
  if (ev.shareTitle !== undefined && ev.shareTitle !== null) {
    sanitized.shareTitle = clampStr(ev.shareTitle, 200, '');
  }
  if (ev.shareDescription !== undefined && ev.shareDescription !== null) {
    sanitized.shareDescription = clampStr(ev.shareDescription, 500, '');
  }
  if (Array.isArray(ev.coverHotspots)) {
    sanitized.coverHotspots = ev.coverHotspots.slice(0, 20);
  }

  return stripUndefined(sanitized);
}

function sanitizeInvitationForFirestore(inv: Invitation): Invitation {
  const validStatuses = ['not_viewed', 'viewed', 'pending', 'confirmed', 'declined', 'cancelled', 'checked_in'];
  const validRoles = ['none', 'manager', 'janitor', 'both'];

  const sanitized: Invitation = {
    id: sanitizeId(inv.id, 'inv'),
    code: sanitizeId(inv.code || generateInvitationCode(), 'CODE').slice(0, 32),
    eventId: sanitizeId(inv.eventId || INITIAL_EVENT.id, 'evt'),
    condoName: clampStr(inv.condoName || inv.familyOrGroup || inv.responsibleName || 'Família Convidada', 200),
    managerName: clampStr(inv.managerName || inv.responsibleName || 'Convidado', 200),
    whatsapp: clampStr(inv.whatsapp || '', 40),
    attendeeRole: (validRoles.includes(inv.attendeeRole) ? inv.attendeeRole : 'manager') as Invitation['attendeeRole'],
    participantCount: Math.max(0, Math.min(50, Number(inv.participantCount) || 0)),
    status: (validStatuses.includes(inv.status) ? inv.status : 'pending') as Invitation['status'],
    viewCount: Math.max(0, Math.min(100000, Number(inv.viewCount) || 0)),
    firstViewedAt: inv.firstViewedAt ? clampStr(inv.firstViewedAt, 64) : null,
    lastViewedAt: inv.lastViewedAt ? clampStr(inv.lastViewedAt, 64) : null,
    confirmedAt: inv.confirmedAt ? clampStr(inv.confirmedAt, 64) : null,
    declinedAt: inv.declinedAt ? clampStr(inv.declinedAt, 64) : null,
    checkedInAt: inv.checkedInAt ? clampStr(inv.checkedInAt, 64) : null,
    history: Array.isArray(inv.history)
      ? inv.history.filter((h) => h && typeof h === 'object' && !Array.isArray(h)).slice(-150)
      : [],
    createdAt: clampStr(inv.createdAt, 64, new Date().toISOString()) || new Date().toISOString(),
    updatedAt: clampStr(inv.updatedAt, 64, new Date().toISOString()) || new Date().toISOString()
  };

  if (inv.responsibleName !== undefined && inv.responsibleName !== null) {
    sanitized.responsibleName = clampStr(inv.responsibleName, 200);
  }
  if (inv.familyOrGroup !== undefined && inv.familyOrGroup !== null) {
    sanitized.familyOrGroup = clampStr(inv.familyOrGroup, 200);
  }
  if (inv.guestsNames !== undefined && inv.guestsNames !== null) {
    sanitized.guestsNames = clampStr(inv.guestsNames, 1000);
  }
  if (Array.isArray(inv.guestsList)) {
    sanitized.guestsList = inv.guestsList
      .filter((g) => g && typeof g === 'object' && !Array.isArray(g))
      .slice(0, 50);
  }
  if (inv.adultsCount !== undefined && inv.adultsCount !== null) {
    sanitized.adultsCount = Math.max(0, Math.min(50, Number(inv.adultsCount) || 0));
  }
  if (inv.childrenCount !== undefined && inv.childrenCount !== null) {
    sanitized.childrenCount = Math.max(0, Math.min(50, Number(inv.childrenCount) || 0));
  }
  if (inv.specialNeeds !== undefined && inv.specialNeeds !== null) {
    sanitized.specialNeeds = clampStr(inv.specialNeeds, 1000);
  }
  if (inv.checkedInCount !== undefined && inv.checkedInCount !== null) {
    sanitized.checkedInCount = Math.max(0, Math.min(50, Number(inv.checkedInCount) || 0));
  }
  if (inv.checkInCode !== undefined && inv.checkInCode !== null) {
    sanitized.checkInCode = clampStr(inv.checkInCode, 64);
  }
  if (Array.isArray(inv.checkedInGuests)) {
    sanitized.checkedInGuests = inv.checkedInGuests.slice(0, 50).map((g) => clampStr(g, 200));
  }
  if (inv.checkedInBy !== undefined && inv.checkedInBy !== null) {
    sanitized.checkedInBy = clampStr(inv.checkedInBy, 150);
  }
  if (inv.janitorName !== undefined && inv.janitorName !== null) {
    sanitized.janitorName = clampStr(inv.janitorName, 1000);
  }
  if (inv.customShareImageUrl !== undefined && inv.customShareImageUrl !== null) {
    sanitized.customShareImageUrl = clampStr(inv.customShareImageUrl, 700000);
  }
  if (inv.internalNotes !== undefined && inv.internalNotes !== null) {
    sanitized.internalNotes = clampStr(inv.internalNotes, 2000);
  }

  return stripUndefined(sanitized);
}

function sanitizeNotificationForFirestore(notif: NotificationItem): NotificationItem {
  const validTypes = ['confirmed', 'declined', 'viewed', 'check_in', 'limit_reached', 'info'];
  const sanitized: NotificationItem = {
    id: sanitizeId(notif.id, 'notif'),
    eventId: sanitizeId(notif.eventId || INITIAL_EVENT.id, 'evt'),
    title: clampStr(notif.title, 200, 'Notificação') || 'Notificação',
    message: clampStr(notif.message, 1000, 'Atualização recebida') || 'Atualização recebida',
    timestamp: clampStr(notif.timestamp, 64, new Date().toISOString()),
    type: (validTypes.includes(notif.type) ? notif.type : 'info') as NotificationItem['type'],
    read: Boolean(notif.read)
  };
  if (notif.invitationCode !== undefined && notif.invitationCode !== null) {
    sanitized.invitationCode = clampStr(notif.invitationCode, 64);
  }
  return stripUndefined(sanitized);
}

async function hashPin(pin: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(pin);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic hash if WebCrypto unavailable (non-HTTPS localhost edge case)
  let h = 2166136261;
  for (let i = 0; i < data.length; i++) {
    h ^= data[i];
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(64, '0');
}

function generateInvitationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

let seedPromise: Promise<void> | null = null;
let hasSeededInMemory = false;

function extractInvitationCandidatesFromJson(parsed: unknown, out: Invitation[]): void {
  if (!parsed || typeof parsed !== 'object') return;
  if (Array.isArray(parsed)) {
    for (const item of parsed) {
      extractInvitationCandidatesFromJson(item, out);
    }
    return;
  }
  const obj = parsed as Record<string, unknown>;
  if (Array.isArray(obj.invitations)) {
    for (const item of obj.invitations) {
      extractInvitationCandidatesFromJson(item, out);
    }
  }
  if (
    typeof obj.code === 'string' &&
    obj.code.trim().length >= 2 &&
    typeof obj.status === 'string' &&
    (typeof obj.responsibleName === 'string' ||
      typeof obj.managerName === 'string' ||
      typeof obj.condoName === 'string' ||
      typeof obj.familyOrGroup === 'string')
  ) {
    out.push(obj as unknown as Invitation);
  }
}

async function recordDeletedInvitationTombstone(id: string, code?: string): Promise<void> {
  try {
    const ref = doc(db, 'settings', 'deleted_invitations');
    const snap = await getDoc(ref);
    const existingData = snap.exists()
      ? (snap.data() as { ids?: string[]; codes?: string[] })
      : { ids: [], codes: [] };

    const idsSet = new Set<string>(Array.isArray(existingData.ids) ? existingData.ids : []);
    const codesSet = new Set<string>(Array.isArray(existingData.codes) ? existingData.codes : []);
    if (id) idsSet.add(id);
    if (code) codesSet.add(code.trim().toUpperCase());

    await setDoc(ref, {
      id: 'deleted_invitations',
      ids: Array.from(idsSet).slice(-500),
      codes: Array.from(codesSet).slice(-500),
      updatedAt: new Date().toISOString()
    });
  } catch (err) {
    console.warn('[Firebase Delete Tombstone] Warning recording deleted invitation:', err);
  }
}

async function migrateLegacyInvitationsToFirestore(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const candidates: Invitation[] = [];
    let shouldCheckLocal = false;
    let shouldCheckServerApi = false;

    // 1. Scan browser localStorage AT MOST ONCE per browser for any pre-Firebase saved invitations
    try {
      shouldCheckLocal = window.localStorage.getItem('ativa_legacy_migrated_v1') !== 'true';
      if (shouldCheckLocal) {
        for (let i = 0; i < window.localStorage.length; i++) {
          const key = window.localStorage.key(i);
          if (!key || key.startsWith('firebase:') || key === 'admin_session_token' || key === 'checkin_staff_auth') {
            continue;
          }
          const raw = window.localStorage.getItem(key);
          if (!raw || (!raw.startsWith('{') && !raw.startsWith('['))) continue;
          try {
            const parsed = JSON.parse(raw);
            extractInvitationCandidatesFromJson(parsed, candidates);
          } catch {
            // ignore non-JSON
          }
        }
      }
    } catch {
      // ignore localStorage access restrictions
    }

    // 2. Check legacy Express /api endpoint AT MOST ONCE globally (sentinel in Firestore)
    try {
      const apiMigRef = doc(db, 'settings', 'legacy_api_migrated_v1');
      const apiMigSnap = await getDoc(apiMigRef);
      shouldCheckServerApi = !apiMigSnap.exists();

      if (shouldCheckServerApi) {
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), 1500) : null;
        const evRes = await fetch('/api/events', {
          signal: controller?.signal,
          headers: { Accept: 'application/json' }
        });
        if (timer) clearTimeout(timer);
        const ct = evRes.headers.get('content-type') || '';
        if (evRes.ok && ct.includes('application/json')) {
          const serverEvents = await evRes.json();
          if (Array.isArray(serverEvents)) {
            for (const srvEv of serverEvents) {
              if (!srvEv?.id) continue;
              try {
                const invRes = await fetch(`/api/events/${encodeURIComponent(srvEv.id)}/invitations`, {
                  headers: { Accept: 'application/json' }
                });
                const invCt = invRes.headers.get('content-type') || '';
                if (invRes.ok && invCt.includes('application/json')) {
                  const srvInvs = await invRes.json();
                  extractInvitationCandidatesFromJson(srvInvs, candidates);
                }
              } catch {
                // ignore single event fetch error
              }
            }
          }
        }
      }
    } catch {
      // ignore when no Express backend is present (e.g. Netlify static hosting)
    }

    if (candidates.length > 0) {
      const [evSnap, invSnap, delSnap] = await Promise.all([
        getDocs(query(collection(db, 'events'), limit(50))),
        getDocs(query(collection(db, 'invitations'), limit(500))),
        getDoc(doc(db, 'settings', 'deleted_invitations'))
      ]);

      const deletedData = delSnap.exists()
        ? (delSnap.data() as { ids?: string[]; codes?: string[] })
        : { ids: [], codes: [] };
      const deletedIds = new Set<string>(Array.isArray(deletedData.ids) ? deletedData.ids : []);
      const deletedCodes = new Set<string>(
        (Array.isArray(deletedData.codes) ? deletedData.codes : []).map((c) => c.trim().toUpperCase())
      );

      const validEventIds = new Set(evSnap.docs.map((d) => d.id));
      const fallbackEventId = validEventIds.has(INITIAL_EVENT.id)
        ? INITIAL_EVENT.id
        : evSnap.docs[0]?.id || INITIAL_EVENT.id;

      const existingIds = new Set<string>();
      const existingCodes = new Set<string>();
      invSnap.docs.forEach((d) => {
        const data = d.data() as Invitation;
        if (data?.id) existingIds.add(data.id);
        if (data?.code) existingCodes.add(data.code.trim().toUpperCase());
      });

      const toInsert: Invitation[] = [];
      const seenNewCodes = new Set<string>();
      for (const rawInv of candidates) {
        const cleanCode = (rawInv.code || '').trim().toUpperCase();
        const targetEventId =
          rawInv.eventId && validEventIds.has(rawInv.eventId) ? rawInv.eventId : fallbackEventId;
        const cleanInv = sanitizeInvitationForFirestore({
          ...rawInv,
          eventId: targetEventId
        });
        if (
          deletedIds.has(cleanInv.id) ||
          (cleanCode && deletedCodes.has(cleanCode)) ||
          existingIds.has(cleanInv.id) ||
          (cleanCode && (existingCodes.has(cleanCode) || seenNewCodes.has(cleanCode)))
        ) {
          continue;
        }
        if (!validEventIds.has(cleanInv.eventId)) continue;
        existingIds.add(cleanInv.id);
        if (cleanCode) seenNewCodes.add(cleanCode);
        toInsert.push(cleanInv);
      }

      if (toInsert.length > 0) {
        for (let i = 0; i < toInsert.length; i += 400) {
          const chunk = toInsert.slice(i, i + 400);
          const batch = writeBatch(db);
          for (const inv of chunk) {
            batch.set(doc(db, 'invitations', inv.id), inv);
          }
          await batch.commit();
        }
      }
    }

    if (shouldCheckLocal) {
      try {
        window.localStorage.setItem('ativa_legacy_migrated_v1', 'true');
      } catch {
        // ignore
      }
    }

    if (shouldCheckServerApi) {
      try {
        const apiMigRef = doc(db, 'settings', 'legacy_api_migrated_v1');
        const recheck = await getDoc(apiMigRef);
        if (!recheck.exists()) {
          await setDoc(apiMigRef, {
            id: 'legacy_api_migrated_v1',
            seeded: true,
            seededAt: new Date().toISOString()
          });
        }
      } catch {
        // ignore concurrent creation
      }
    }
  } catch (err) {
    console.warn('[Firebase Migration] Legacy migration warning:', err);
  }
}

export async function ensureSeeded(): Promise<void> {
  if (hasSeededInMemory) return;
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const seedV3Ref = doc(db, 'settings', 'seed_v3');
      const seedV3Snap = await getDoc(seedV3Ref);
      const now = new Date().toISOString();

      if (!seedV3Snap.exists()) {
        // 1. Ensure primary event exists first so exists(events/eventId) passes in Firestore rules
        const defaultEvtSnap = await getDoc(doc(db, 'events', INITIAL_EVENT.id));
        if (!defaultEvtSnap.exists()) {
          const cleanEvent = sanitizeEventForFirestore(INITIAL_EVENT);
          await setDoc(doc(db, 'events', cleanEvent.id), cleanEvent);
        }

        // 2. Ensure initial invitations (e.g. TQLBX2 from database.json) are present if not already in Firestore
        const existingInvsSnap = await getDocs(query(collection(db, 'invitations'), limit(500)));
        const existingIds = new Set(existingInvsSnap.docs.map((d) => d.id));
        const existingCodes = new Set(
          existingInvsSnap.docs
            .map((d) => (d.data() as Invitation)?.code?.trim().toUpperCase())
            .filter(Boolean)
        );

        const existingNotifsSnap = await getDocs(query(collection(db, 'notifications'), limit(200)));
        const existingNotifIds = new Set(existingNotifsSnap.docs.map((d) => d.id));

        const adminRef = doc(db, 'settings', 'admin');
        const adminSnap = await getDoc(adminRef);

        const batch = writeBatch(db);
        let hasBatchOps = false;

        for (const inv of INITIAL_INVITATIONS) {
          const cleanInv = sanitizeInvitationForFirestore(inv);
          if (!existingIds.has(cleanInv.id) && !existingCodes.has(cleanInv.code.toUpperCase())) {
            batch.set(doc(db, 'invitations', cleanInv.id), cleanInv);
            hasBatchOps = true;
          }
        }

        for (const notif of INITIAL_NOTIFICATIONS) {
          const cleanNotif = sanitizeNotificationForFirestore(notif);
          if (!existingNotifIds.has(cleanNotif.id)) {
            batch.set(doc(db, 'notifications', cleanNotif.id), cleanNotif);
            hasBatchOps = true;
          }
        }

        if (!adminSnap.exists()) {
          const defaultPinHash = await hashPin('admin123');
          batch.set(adminRef, {
            id: 'admin',
            pinHash: defaultPinHash,
            updatedAt: now
          });
          hasBatchOps = true;
        }

        if (hasBatchOps) {
          await batch.commit();
        }

        // Write sentinel individually so a concurrent race doesn't roll back data writes
        try {
          const recheck = await getDoc(seedV3Ref);
          if (!recheck.exists()) {
            await setDoc(seedV3Ref, {
              id: 'seed_v3',
              seeded: true,
              seededAt: now
            });
          }
        } catch {
          // Ignore concurrent sentinel creation
        }
      }

      // 3. Migrate any legacy localStorage or server /api confirmations not yet in Firestore
      await migrateLegacyInvitationsToFirestore();

      hasSeededInMemory = true;
    } catch (err) {
      seedPromise = null;
      console.error('[Firebase Seed] Error ensuring initial data:', err);
    }
  })();

  return seedPromise;
}

// -------------------------------------------------------------
// REAL-TIME SUBSCRIPTIONS WITH AUTO-RECONNECT & DEDUPLICATION
// -------------------------------------------------------------

export type RealtimeInvitationChange = {
  type: 'added' | 'modified' | 'removed';
  invitation: Invitation;
};

function createReconnectingSubscription(
  subscribeFn: (scheduleReconnect: () => void, resetRetry: () => void) => Unsubscribe,
  onConnectionChange?: (connected: boolean) => void
): () => void {
  let active = true;
  let unsub: Unsubscribe | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | null = null;
  let retryAttempt = 0;

  const resetRetry = () => {
    retryAttempt = 0;
  };

  const scheduleReconnect = () => {
    if (!active || retryTimer) return;
    const delay = Math.min(15000, 1000 * Math.pow(2, retryAttempt));
    retryAttempt = Math.min(retryAttempt + 1, 4);
    if (onConnectionChange) onConnectionChange(false);
    retryTimer = setTimeout(() => {
      retryTimer = null;
      if (active) attach();
    }, delay);
  };

  const attach = () => {
    if (!active) return;
    if (unsub) {
      try {
        unsub();
      } catch {
        // ignore cleanup error
      }
      unsub = null;
    }
    unsub = subscribeFn(scheduleReconnect, resetRetry);
  };

  const handleOnline = () => {
    retryAttempt = 0;
    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
    attach();
  };

  const handleOffline = () => {
    if (onConnectionChange) onConnectionChange(false);
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
  }

  attach();

  return () => {
    active = false;
    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
    if (unsub) {
      try {
        unsub();
      } catch {
        // ignore
      }
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    }
  };
}

export function subscribeToEvents(
  onData: (events: CondoEvent[]) => void,
  onConnectionChange?: (connected: boolean) => void
): () => void {
  let disposed = false;
  let stopReconnect: () => void = () => {};

  ensureSeeded().finally(() => {
    if (disposed) return;
    stopReconnect = createReconnectingSubscription((scheduleReconnect, resetRetry) => {
      const q = query(collection(db, 'events'), limit(50));
      return onSnapshot(
        q,
        (snapshot: QuerySnapshot<DocumentData>) => {
          if (disposed) return;
          resetRetry();
          const map = new Map<string, CondoEvent>();
          snapshot.docs.forEach((d) => {
            const item = d.data() as CondoEvent;
            if (item && item.id) map.set(item.id, item);
          });
          const sorted = Array.from(map.values()).sort(
            (a, b) =>
              new Date(b.updatedAt || b.createdAt || 0).getTime() -
              new Date(a.updatedAt || a.createdAt || 0).getTime()
          );
          if (onConnectionChange) onConnectionChange(true);
          onData(sorted);
        },
        (err) => {
          console.error('[Realtime Events] Listener error, scheduling reconnect:', err);
          if (onConnectionChange) onConnectionChange(false);
          scheduleReconnect();
        }
      );
    }, onConnectionChange);
  });

  return () => {
    disposed = true;
    stopReconnect();
  };
}

export function subscribeToEventInvitations(
  eventId: string,
  onData: (invitations: Invitation[]) => void,
  onRealtimeChange?: (changes: RealtimeInvitationChange[]) => void,
  onConnectionChange?: (connected: boolean) => void
): () => void {
  let disposed = false;
  let initialSnapshotHandled = false;
  const knownUpdatedMap = new Map<string, string>();
  let retryAttempt = 0;
  let retryTimer: ReturnType<typeof setTimeout> | null = null;
  let unsub: Unsubscribe | null = null;

  const attach = () => {
    if (disposed || !eventId) return;
    if (unsub) {
      try {
        unsub();
      } catch {
        // ignore
      }
    }

    const path = 'invitations';
    const q = query(collection(db, path), where('eventId', '==', eventId), limit(500));

    unsub = onSnapshot(
      q,
      (snapshot: QuerySnapshot<DocumentData>) => {
        if (disposed) return;
        retryAttempt = 0;
        if (onConnectionChange) onConnectionChange(true);

        // Deduplicate strictly by id
        const map = new Map<string, Invitation>();
        snapshot.docs.forEach((docSnap) => {
          const item = docSnap.data() as Invitation;
          if (item && item.id) {
            map.set(item.id, item);
          }
        });

        const sorted = Array.from(map.values()).sort(
          (a, b) =>
            new Date(b.createdAt || b.updatedAt || 0).getTime() -
            new Date(a.createdAt || a.updatedAt || 0).getTime()
        );

        onData(sorted);

        if (!initialSnapshotHandled) {
          sorted.forEach((inv) => {
            knownUpdatedMap.set(inv.id, `${inv.status}:${inv.updatedAt || ''}:${inv.viewCount || 0}`);
          });
          initialSnapshotHandled = true;
          return;
        }

        if (onRealtimeChange) {
          const changes: RealtimeInvitationChange[] = [];
          snapshot.docChanges().forEach((change) => {
            const inv = change.doc.data() as Invitation;
            if (!inv || !inv.id) return;
            const fingerprint = `${inv.status}:${inv.updatedAt || ''}:${inv.viewCount || 0}`;
            if (change.type === 'removed') {
              knownUpdatedMap.delete(inv.id);
              changes.push({ type: 'removed', invitation: inv });
            } else {
              const prevFingerprint = knownUpdatedMap.get(inv.id);
              if (prevFingerprint !== fingerprint) {
                knownUpdatedMap.set(inv.id, fingerprint);
                changes.push({ type: change.type, invitation: inv });
              }
            }
          });
          if (changes.length > 0) {
            onRealtimeChange(changes);
          }
        }
      },
      (err) => {
        console.error('[Realtime Invitations] Listener error:', err);
        if (onConnectionChange) onConnectionChange(false);
        if (!disposed && !retryTimer) {
          const delay = Math.min(15000, 1500 * Math.pow(2, retryAttempt));
          retryAttempt = Math.min(retryAttempt + 1, 4);
          retryTimer = setTimeout(() => {
            retryTimer = null;
            if (!disposed) attach();
          }, delay);
        }
      }
    );
  };

  const handleOnline = () => {
    retryAttempt = 0;
    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
    attach();
  };

  const handleOffline = () => {
    if (onConnectionChange) onConnectionChange(false);
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
  }

  ensureSeeded().finally(() => {
    if (!disposed) attach();
  });

  return () => {
    disposed = true;
    if (retryTimer) clearTimeout(retryTimer);
    if (unsub) {
      try {
        unsub();
      } catch {
        // ignore
      }
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    }
  };
}

export function subscribeToNotifications(
  eventId: string,
  onData: (notifications: NotificationItem[]) => void,
  onConnectionChange?: (connected: boolean) => void
): () => void {
  let disposed = false;
  let stopReconnect: () => void = () => {};

  ensureSeeded().finally(() => {
    if (disposed || !eventId) return;
    stopReconnect = createReconnectingSubscription((scheduleReconnect, resetRetry) => {
      const q = query(collection(db, 'notifications'), where('eventId', '==', eventId), limit(100));
      return onSnapshot(
        q,
        (snapshot) => {
          if (disposed) return;
          resetRetry();
          if (onConnectionChange) onConnectionChange(true);

          const map = new Map<string, NotificationItem>();
          snapshot.docs.forEach((docSnap) => {
            const item = docSnap.data() as NotificationItem;
            if (item && item.id) map.set(item.id, item);
          });

          const sorted = Array.from(map.values()).sort(
            (a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime()
          );
          onData(sorted);
        },
        (err) => {
          console.error('[Realtime Notifications] Listener error:', err);
          if (onConnectionChange) onConnectionChange(false);
          scheduleReconnect();
        }
      );
    }, onConnectionChange);
  });

  return () => {
    disposed = true;
    stopReconnect();
  };
}

export function subscribeToActiveEventPublic(
  onData: (data: { event: CondoEvent; confirmedParticipants: number; availableSlots: number }) => void
): () => void {
  let disposed = false;
  let unsubEvents: () => void = () => {};
  let unsubInvs: () => void = () => {};
  let currentEvent: CondoEvent | null = null;
  let currentEventId: string | null = null;

  unsubEvents = subscribeToEvents((events) => {
    if (disposed || events.length === 0) return;
    const activeEvents = events.filter((e) => e.status === 'active');
    const chosen = activeEvents[0] || events[0];
    if (!chosen) return;
    currentEvent = chosen;

    if (chosen.id !== currentEventId) {
      currentEventId = chosen.id;
      unsubInvs();
      unsubInvs = subscribeToEventInvitations(chosen.id, (invs) => {
        if (disposed || !currentEvent) return;
        const confirmedCount = invs
          .filter((i) => i.status === 'confirmed' || i.status === 'checked_in')
          .reduce((sum, i) => sum + (i.participantCount || 1), 0);
        const availableSlots = Math.max(0, (currentEvent.maxParticipants || 150) - confirmedCount);
        onData({ event: currentEvent, confirmedParticipants: confirmedCount, availableSlots });
      });
    } else {
      // Trigger update when event metadata updates
      getDocs(query(collection(db, 'invitations'), where('eventId', '==', chosen.id), limit(500)))
        .then((snap) => {
          if (disposed || !currentEvent) return;
          const confirmedCount = snap.docs
            .map((d) => d.data() as Invitation)
            .filter((i) => i.status === 'confirmed' || i.status === 'checked_in')
            .reduce((sum, i) => sum + (i.participantCount || 1), 0);
          const availableSlots = Math.max(0, (currentEvent.maxParticipants || 150) - confirmedCount);
          onData({ event: currentEvent, confirmedParticipants: confirmedCount, availableSlots });
        })
        .catch(() => {});
    }
  });

  return () => {
    disposed = true;
    unsubEvents();
    unsubInvs();
  };
}

// -------------------------------------------------------------
// IMAGE UPLOAD (CLIENT-COMPRESSED DATA URL FOR CROSS-DEVICE SYNC)
// -------------------------------------------------------------

async function compressImageToDataUrl(dataUrl: string, maxWidth = 1200, quality = 0.82): Promise<string> {
  if (typeof document === 'undefined' || !dataUrl.startsWith('data:image/')) {
    return dataUrl;
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed.length < dataUrl.length ? compressed : dataUrl);
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export async function uploadImage(
  fileOrBase64: File | string,
  _filename?: string
): Promise<{ url: string; success: boolean }> {
  let base64 = '';
  if (typeof fileOrBase64 === 'string') {
    base64 = fileOrBase64;
  } else {
    base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (e) => reject(e);
      reader.readAsDataURL(fileOrBase64);
    });
  }

  const optimized = await compressImageToDataUrl(base64, 1200, 0.82);
  if (optimized.length > 680000) {
    const smaller = await compressImageToDataUrl(optimized, 900, 0.7);
    return { url: smaller, success: true };
  }
  return { url: optimized, success: true };
}

// -------------------------------------------------------------
// EVENTS CRUD
// -------------------------------------------------------------

export async function fetchEvents(): Promise<CondoEvent[]> {
  await ensureSeeded();
  const path = 'events';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    const events = snap.docs.map((d) => d.data() as CondoEvent);
    return events.sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt || 0).getTime() -
        new Date(a.updatedAt || a.createdAt || 0).getTime()
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createEvent(data: Partial<CondoEvent>): Promise<CondoEvent> {
  await ensureSeeded();
  const now = new Date().toISOString();
  const id = sanitizeId(data.id || `evt-${Date.now()}`, 'evt');

  const newEvent: CondoEvent = sanitizeEventForFirestore({
    id,
    title: data.title || 'Aniversário da Lorena',
    date: data.date || '2027-01-09',
    time: data.time || '17h',
    location: data.location || 'Condomínio PIN Internacional Guarulhos',
    address: data.address || DEFAULT_EVENT_ADDRESS,
    bannerUrl: data.bannerUrl || 'https://i.ibb.co/8gD4w6WJ/LIMK.png',
    videoUrl: data.videoUrl || '/assets/aistudio/lORENA_FINAL_36b5a50c.mp4',
    logoUrl:
      data.logoUrl ||
      'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=300&q=80',
    presentationText: data.presentationText || '',
    shareTitle: data.shareTitle || data.title || 'Novo Evento',
    shareDescription: data.shareDescription || '',
    requireJanitor: Boolean(data.requireJanitor),
    maxParticipants: data.maxParticipants || 150,
    confirmationDeadline: data.confirmationDeadline || '',
    waitingListEnabled: data.waitingListEnabled !== false,
    status: data.status || 'active',
    coverHotspots: data.coverHotspots || INITIAL_EVENT.coverHotspots,
    whatsappTemplates: data.whatsappTemplates || { ...DEFAULT_TEMPLATES },
    createdAt: now,
    updatedAt: now
  });

  const path = `events/${newEvent.id}`;
  try {
    await setDoc(doc(db, 'events', newEvent.id), newEvent);
    return newEvent;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateEvent(id: string, data: Partial<CondoEvent>): Promise<CondoEvent> {
  await ensureSeeded();
  const path = `events/${id}`;
  try {
    const ref = doc(db, 'events', id);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      throw new Error('Evento não encontrado');
    }
    const existing = snap.data() as CondoEvent;
    const merged = sanitizeEventForFirestore({
      ...existing,
      ...data,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString()
    });
    await setDoc(ref, merged);
    return merged;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEvent(id: string): Promise<void> {
  await ensureSeeded();
  const path = `events/${id}`;
  try {
    await deleteDoc(doc(db, 'events', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// -------------------------------------------------------------
// INVITATIONS CRUD & PUBLIC RSVP
// -------------------------------------------------------------

export async function fetchInvitations(eventId: string): Promise<Invitation[]> {
  await ensureSeeded();
  const path = 'invitations';
  try {
    const q = query(collection(db, path), where('eventId', '==', eventId), limit(500));
    const snap = await getDocs(q);
    const map = new Map<string, Invitation>();
    snap.docs.forEach((d) => {
      const inv = d.data() as Invitation;
      if (inv && inv.id) map.set(inv.id, inv);
    });
    return Array.from(map.values()).sort(
      (a, b) =>
        new Date(b.createdAt || b.updatedAt || 0).getTime() -
        new Date(a.createdAt || a.updatedAt || 0).getTime()
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function checkDuplicate(
  eventId: string,
  params: { condoName?: string; managerName?: string; whatsapp?: string; excludeId?: string }
): Promise<{ hasDuplicate: boolean; duplicates: Invitation[] }> {
  const eventInvs = await fetchInvitations(eventId);
  const cleanCondo = (params.condoName || '').trim().toLowerCase();
  const cleanPhone = (params.whatsapp || '').replace(/\D/g, '');

  const duplicates = eventInvs.filter((i) => {
    if (params.excludeId && i.id === params.excludeId) return false;
    if (cleanCondo && (i.condoName || i.familyOrGroup || '').trim().toLowerCase() === cleanCondo) return true;
    if (cleanPhone.length >= 8 && i.whatsapp.replace(/\D/g, '') === cleanPhone) return true;
    return false;
  });

  return { hasDuplicate: duplicates.length > 0, duplicates };
}

export async function createInvitation(
  eventId: string,
  data: {
    responsibleName?: string;
    familyOrGroup?: string;
    guestsNames?: string;
    adultsCount?: number;
    childrenCount?: number;
    specialNeeds?: string;
    condoName?: string;
    managerName?: string;
    janitorName?: string;
    whatsapp: string;
    internalNotes?: string;
    customShareImageUrl?: string;
    status?: Invitation['status'];
  }
): Promise<Invitation> {
  await ensureSeeded();
  const respName = (data.responsibleName || data.managerName || '').trim();
  const famName = (data.familyOrGroup || data.condoName || respName || 'Família Convidada').trim();
  const guests = (data.guestsNames || data.janitorName || '').trim();
  const adults = data.adultsCount !== undefined ? Math.max(1, Number(data.adultsCount) || 1) : 1;
  const children = data.childrenCount !== undefined ? Math.max(0, Number(data.childrenCount) || 0) : 0;
  const code = generateInvitationCode();
  const now = new Date().toISOString();
  const id = `inv-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;

  const newInvitation = sanitizeInvitationForFirestore({
    id,
    code,
    checkInCode: `CHK-${code}`,
    eventId,
    responsibleName: respName,
    familyOrGroup: famName,
    guestsNames: guests,
    adultsCount: adults,
    childrenCount: children,
    specialNeeds: data.specialNeeds || '',
    condoName: famName,
    managerName: respName,
    janitorName: guests,
    whatsapp: data.whatsapp || '',
    attendeeRole: 'manager',
    participantCount: adults + children,
    status: data.status || 'not_viewed',
    viewCount: 0,
    firstViewedAt: null,
    lastViewedAt: null,
    confirmedAt: data.status === 'confirmed' ? now : null,
    declinedAt: null,
    checkedInAt: null,
    internalNotes: data.internalNotes,
    customShareImageUrl: data.customShareImageUrl,
    history: [
      {
        id: `h-${Date.now()}`,
        timestamp: now,
        type: 'created',
        description: 'Convite criado no painel administrativo'
      }
    ],
    createdAt: now,
    updatedAt: now
  });

  const path = `invitations/${newInvitation.id}`;
  try {
    await setDoc(doc(db, 'invitations', newInvitation.id), newInvitation);
    return newInvitation;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function batchImportInvitations(
  eventId: string,
  items: Array<{
    responsibleName?: string;
    familyOrGroup?: string;
    guestsNames?: string;
    adultsCount?: number;
    childrenCount?: number;
    specialNeeds?: string;
    condoName?: string;
    managerName?: string;
    janitorName?: string;
    whatsapp: string;
    internalNotes?: string;
  }>
): Promise<{ success: boolean; importedCount: number; invitations: Invitation[] }> {
  await ensureSeeded();
  const now = new Date().toISOString();
  const imported: Invitation[] = items.map((item, idx) => {
    const respName = (item.responsibleName || item.managerName || '').trim();
    const famName = (item.familyOrGroup || item.condoName || respName || 'Família Convidada').trim();
    const guests = (item.guestsNames || item.janitorName || '').trim();
    const adults = item.adultsCount !== undefined ? Math.max(1, Number(item.adultsCount) || 1) : 1;
    const children = item.childrenCount !== undefined ? Math.max(0, Number(item.childrenCount) || 0) : 0;
    const code = generateInvitationCode();
    return sanitizeInvitationForFirestore({
      id: `inv-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}`,
      code,
      checkInCode: `CHK-${code}`,
      eventId,
      responsibleName: respName,
      familyOrGroup: famName,
      guestsNames: guests,
      adultsCount: adults,
      childrenCount: children,
      specialNeeds: item.specialNeeds || '',
      condoName: famName,
      managerName: respName,
      janitorName: guests,
      whatsapp: item.whatsapp || '',
      attendeeRole: 'manager',
      participantCount: adults + children,
      status: 'not_viewed',
      viewCount: 0,
      firstViewedAt: null,
      lastViewedAt: null,
      confirmedAt: null,
      declinedAt: null,
      checkedInAt: null,
      internalNotes: item.internalNotes || 'Importado em lote',
      history: [
        {
          id: `h-${Date.now()}-${idx}`,
          timestamp: now,
          type: 'created',
          description: 'Convite importado via planilha/texto no painel'
        }
      ],
      createdAt: now,
      updatedAt: now
    });
  });

  const path = 'invitations';
  try {
    // Firestore writeBatch limit is 500 ops
    for (let i = 0; i < imported.length; i += 400) {
      const chunk = imported.slice(i, i + 400);
      const batch = writeBatch(db);
      for (const inv of chunk) {
        batch.set(doc(db, 'invitations', inv.id), inv);
      }
      await batch.commit();
    }
    return { success: true, importedCount: imported.length, invitations: imported };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getActiveEventPublic(): Promise<{
  event: CondoEvent;
  confirmedParticipants: number;
  availableSlots: number;
}> {
  await ensureSeeded();
  const path = 'events';
  try {
    const activeQ = query(collection(db, path), where('status', '==', 'active'), limit(10));
    let snap = await getDocs(activeQ);
    if (snap.empty) {
      snap = await getDocs(query(collection(db, path), limit(10)));
    }
    const events = snap.docs.map((d) => d.data() as CondoEvent);
    const sorted = events.sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt || 0).getTime() -
        new Date(a.updatedAt || a.createdAt || 0).getTime()
    );
    const event = sorted[0];
    if (!event) throw new Error('Nenhum evento ativo disponível');

    const invsSnap = await getDocs(
      query(collection(db, 'invitations'), where('eventId', '==', event.id), limit(500))
    );
    const confirmedCount = invsSnap.docs
      .map((d) => d.data() as Invitation)
      .filter((i) => i.status === 'confirmed' || i.status === 'checked_in')
      .reduce((sum, i) => sum + (i.participantCount || 1), 0);

    const availableSlots = Math.max(0, (event.maxParticipants || 150) - confirmedCount);
    return { event, confirmedParticipants: confirmedCount, availableSlots };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function registerPublicInvitation(
  eventId: string,
  data: {
    condoName?: string;
    managerName?: string;
    janitorName?: string;
    whatsapp: string;
    attendeeRole?: 'manager' | 'janitor' | 'both';
    internalNotes?: string;
    responsibleName?: string;
    familyOrGroup?: string;
    adultsCount?: number;
    childrenCount?: number;
    guestsNames?: string;
    guestsList?: import('../types').GuestPerson[];
    specialNeeds?: string;
  }
): Promise<{ success: boolean; invitation: Invitation; event: CondoEvent; isExisting?: boolean }> {
  await ensureSeeded();
  const path = 'invitations';

  try {
    const eventSnap = await getDoc(doc(db, 'events', eventId));
    if (!eventSnap.exists()) {
      throw new Error('Evento não encontrado.');
    }
    const event = eventSnap.data() as CondoEvent;

    const resp = (data.responsibleName || data.managerName || data.condoName || '').trim();
    const fam = (data.familyOrGroup || data.condoName || resp || 'Família Convidada').trim();
    const phone = (data.whatsapp || '').trim();

    if (!resp) {
      throw new Error('Nome do responsável é obrigatório.');
    }

    const adults =
      data.adultsCount !== undefined
        ? Math.max(1, Number(data.adultsCount) || 1)
        : data.attendeeRole === 'both'
        ? 2
        : 1;
    const children = data.childrenCount !== undefined ? Math.max(0, Number(data.childrenCount) || 0) : 0;
    const participantCount = Math.max(1, adults + children);

    const cleanPhone = (p: string) => p.replace(/\D/g, '');
    const submittedDigits = cleanPhone(phone);
    const hasRealPhone = submittedDigits.length >= 8 && submittedDigits !== '5511999999999' && submittedDigits !== '11999999999';

    // Load current invitations in this event to check duplicate & capacity
    const existingSnap = await getDocs(
      query(collection(db, 'invitations'), where('eventId', '==', eventId), limit(500))
    );
    const eventInvitations = existingSnap.docs.map((d) => d.data() as Invitation);

    const existingInv = eventInvitations.find((inv) => {
      const sameResp = (inv.responsibleName || inv.managerName || '').trim().toLowerCase() === resp.toLowerCase();
      const sameFam = (inv.familyOrGroup || inv.condoName || '').trim().toLowerCase() === fam.toLowerCase();
      const invDigits = cleanPhone(inv.whatsapp || '');
      const samePhone = hasRealPhone && invDigits.length >= 8 && invDigits.slice(-8) === submittedDigits.slice(-8);
      return samePhone || (sameResp && sameFam);
    });

    const currentConfirmedPeople = eventInvitations
      .filter(
        (i) =>
          (i.status === 'confirmed' || i.status === 'checked_in') &&
          (!existingInv || i.id !== existingInv.id)
      )
      .reduce((acc, curr) => acc + (curr.participantCount || 1), 0);

    const maxCapacity = event.maxParticipants || 150;
    if (currentConfirmedPeople + participantCount > maxCapacity) {
      throw new Error(
        `Desculpe, a capacidade máxima da festa (${maxCapacity} pessoas) já foi atingida. Entre em contato com a organização.`
      );
    }

    const now = new Date().toISOString();
    const role = data.attendeeRole || 'manager';
    const guestsDescription = data.guestsNames ? data.guestsNames.trim() : `${resp}`;
    const batch = writeBatch(db);

    if (currentConfirmedPeople + participantCount >= Math.floor(maxCapacity * 0.85)) {
      const totalOcc = currentConfirmedPeople + participantCount;
      const limitNotif = sanitizeNotificationForFirestore({
        id: `notif-${Date.now()}-limit`,
        eventId,
        title: 'Vagas Próximas do Limite!',
        message: `Atenção: A festa atingiu ${totalOcc} de ${maxCapacity} vagas (${Math.round(
          (totalOcc / maxCapacity) * 100
        )}% de ocupação).`,
        timestamp: now,
        type: 'limit_reached',
        read: false
      });
      batch.set(doc(db, 'notifications', limitNotif.id), limitNotif);
    }

    if (existingInv) {
      const updatedInv = sanitizeInvitationForFirestore({
        ...existingInv,
        responsibleName: resp,
        familyOrGroup: fam,
        condoName: fam,
        managerName: resp,
        janitorName: guestsDescription,
        guestsNames: guestsDescription,
        guestsList: Array.isArray(data.guestsList) ? data.guestsList : existingInv.guestsList,
        adultsCount: adults,
        childrenCount: children,
        participantCount,
        specialNeeds: data.specialNeeds !== undefined ? data.specialNeeds.trim() : existingInv.specialNeeds || '',
        whatsapp: phone,
        attendeeRole: role,
        checkInCode: existingInv.checkInCode || `CHK-${existingInv.code}`,
        status: 'confirmed',
        confirmedAt: now,
        declinedAt: null,
        lastViewedAt: now,
        viewCount: (existingInv.viewCount || 0) + 1,
        internalNotes: data.internalNotes ? data.internalNotes.trim() : existingInv.internalNotes,
        history: [
          ...(Array.isArray(existingInv.history) ? existingInv.history : []),
          {
            id: `h-${Date.now()}`,
            timestamp: now,
            type: 'confirmed',
            description: `Presença confirmada/atualizada via link público (${participantCount} pessoa${participantCount > 1 ? 's' : ''})`
          }
        ],
        updatedAt: now
      });

      const notif = sanitizeNotificationForFirestore({
        id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        eventId,
        title: 'Confirmação Atualizada (Link Geral)',
        message: `${fam} (${resp}) atualizou a confirmação (${participantCount} pessoas: ${adults} adultos, ${children} crianças).`,
        timestamp: now,
        type: 'confirmed',
        invitationCode: updatedInv.code,
        read: false
      });

      batch.set(doc(db, 'invitations', updatedInv.id), updatedInv);
      batch.set(doc(db, 'notifications', notif.id), notif);
      await batch.commit();

      return { success: true, invitation: updatedInv, event, isExisting: true };
    }

    const code = generateInvitationCode();
    const newInv = sanitizeInvitationForFirestore({
      id: `inv-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      code,
      checkInCode: `CHK-${code}`,
      eventId,
      responsibleName: resp,
      familyOrGroup: fam,
      condoName: fam,
      managerName: resp,
      janitorName: guestsDescription,
      guestsNames: guestsDescription,
      guestsList: Array.isArray(data.guestsList) ? data.guestsList : [],
      adultsCount: adults,
      childrenCount: children,
      participantCount,
      specialNeeds: data.specialNeeds ? data.specialNeeds.trim() : '',
      whatsapp: phone,
      attendeeRole: role,
      status: 'confirmed',
      viewCount: 1,
      firstViewedAt: now,
      lastViewedAt: now,
      confirmedAt: now,
      declinedAt: null,
      checkedInAt: null,
      internalNotes: data.internalNotes || 'Inscrição via Link Geral',
      history: [
        {
          id: `h-${Date.now()}-1`,
          timestamp: now,
          type: 'created',
          description: 'Convite gerado automaticamente via Formulário Geral'
        },
        {
          id: `h-${Date.now()}-2`,
          timestamp: now,
          type: 'confirmed',
          description: `Presença confirmada pelo link geral (${participantCount} participante${participantCount > 1 ? 's' : ''})`
        }
      ],
      createdAt: now,
      updatedAt: now
    });

    const notif = sanitizeNotificationForFirestore({
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      eventId,
      title: 'Nova Inscrição (Formulário Geral)',
      message: `${fam} (${resp}) confirmou presença (${participantCount} pessoas: ${adults} adultos, ${children} crianças).`,
      timestamp: now,
      type: 'confirmed',
      invitationCode: newInv.code,
      read: false
    });

    batch.set(doc(db, 'invitations', newInv.id), newInv);
    batch.set(doc(db, 'notifications', notif.id), notif);
    await batch.commit();

    return { success: true, invitation: newInv, event, isExisting: false };
  } catch (error) {
    if (error instanceof Error && (error.message.includes('capacidade máxima') || error.message.includes('obrigatório'))) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getInvitationByCode(
  code: string
): Promise<{ invitation: Invitation; event: CondoEvent }> {
  await ensureSeeded();
  const cleanCode = code.trim().toUpperCase();
  const path = 'invitations';

  try {
    const q = query(collection(db, path), where('code', '==', cleanCode), limit(1));
    const snap = await getDocs(q);

    let inv: Invitation | null = snap.empty ? null : (snap.docs[0].data() as Invitation);

    if (!inv) {
      // Check direct document ID match just in case
      const byIdSnap = await getDoc(doc(db, path, code.trim()));
      if (byIdSnap.exists()) {
        inv = byIdSnap.data() as Invitation;
      }
    }

    if (!inv) {
      const { event } = await getActiveEventPublic();
      const now = new Date().toISOString();
      const syntheticInv: Invitation = {
        id: 'inv-generic',
        code: 'geral',
        eventId: event.id,
        responsibleName: 'Convidado Especial',
        familyOrGroup: 'Família Convidada',
        condoName: 'Família Convidada',
        managerName: 'Responsável',
        whatsapp: '',
        attendeeRole: 'manager',
        participantCount: 1,
        adultsCount: 1,
        childrenCount: 0,
        status: 'pending',
        viewCount: 1,
        firstViewedAt: now,
        lastViewedAt: now,
        confirmedAt: null,
        declinedAt: null,
        checkedInAt: null,
        history: [],
        createdAt: now,
        updatedAt: now
      };
      return { invitation: syntheticInv, event };
    }

    const eventSnap = await getDoc(doc(db, 'events', inv.eventId));
    const event = eventSnap.exists() ? (eventSnap.data() as CondoEvent) : (await getActiveEventPublic()).event;

    const now = new Date().toISOString();
    const isFirstView = !inv.firstViewedAt;
    const wasNotViewed = inv.status === 'not_viewed';
    const nextViewCount = (inv.viewCount || 0) + 1;

    const updatedInv = sanitizeInvitationForFirestore({
      ...inv,
      viewCount: nextViewCount,
      firstViewedAt: isFirstView ? now : inv.firstViewedAt,
      lastViewedAt: now,
      status: wasNotViewed ? 'viewed' : inv.status,
      history: [
        ...(Array.isArray(inv.history) ? inv.history : []),
        {
          id: `h-${Date.now()}`,
          timestamp: now,
          type: 'viewed',
          description: wasNotViewed
            ? 'Convite visualizado pela primeira vez pelo destinatário'
            : `Convite visualizado novamente (${nextViewCount}ª vez)`
        }
      ],
      updatedAt: now
    });

    const batch = writeBatch(db);
    batch.set(doc(db, 'invitations', updatedInv.id), updatedInv);

    if (wasNotViewed) {
      const notif = sanitizeNotificationForFirestore({
        id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        eventId: updatedInv.eventId,
        title: 'Convite visualizado',
        message: `${updatedInv.condoName} (${updatedInv.managerName}) abriu o convite.`,
        timestamp: now,
        type: 'viewed',
        invitationCode: updatedInv.code,
        read: false
      });
      batch.set(doc(db, 'notifications', notif.id), notif);
    }

    await batch.commit();
    return { invitation: updatedInv, event };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${path}/${code}`);
  }
}

export async function submitRsvp(
  code: string,
  data: {
    action: 'confirm' | 'decline';
    attendeeRole?: 'manager' | 'janitor' | 'both' | 'none';
    condoName?: string;
    managerName?: string;
    janitorName?: string;
    whatsapp?: string;
    responsibleName?: string;
    familyOrGroup?: string;
    adultsCount?: number;
    childrenCount?: number;
    guestsNames?: string;
    guestsList?: import('../types').GuestPerson[];
    specialNeeds?: string;
  }
): Promise<{ success: boolean; invitation: Invitation; event: CondoEvent }> {
  await ensureSeeded();
  const cleanCode = code.trim().toUpperCase();
  const path = 'invitations';

  try {
    const q = query(collection(db, path), where('code', '==', cleanCode), limit(1));
    const snap = await getDocs(q);

    let inv: Invitation | null = snap.empty ? null : (snap.docs[0].data() as Invitation);
    if (!inv) {
      const byIdSnap = await getDoc(doc(db, path, code.trim()));
      if (byIdSnap.exists()) inv = byIdSnap.data() as Invitation;
    }

    if (!inv) {
      throw new Error('Convite não encontrado.');
    }

    const eventSnap = await getDoc(doc(db, 'events', inv.eventId));
    const event = eventSnap.exists() ? (eventSnap.data() as CondoEvent) : (await getActiveEventPublic()).event;
    const now = new Date().toISOString();
    const isConfirm = data.action === 'confirm';

    const resp = (data.responsibleName || data.managerName || inv.responsibleName || inv.managerName || '').trim();
    const fam = (data.familyOrGroup || data.condoName || inv.familyOrGroup || inv.condoName || resp).trim();

    const adults =
      data.adultsCount !== undefined ? Math.max(1, Number(data.adultsCount) || 1) : inv.adultsCount || 1;
    const children =
      data.childrenCount !== undefined ? Math.max(0, Number(data.childrenCount) || 0) : inv.childrenCount || 0;
    const participantCount = isConfirm ? Math.max(1, adults + children) : 0;

    if (isConfirm) {
      const existingSnap = await getDocs(
        query(collection(db, 'invitations'), where('eventId', '==', inv.eventId), limit(500))
      );
      const currentConfirmedPeople = existingSnap.docs
        .map((d) => d.data() as Invitation)
        .filter((i) => (i.status === 'confirmed' || i.status === 'checked_in') && i.id !== inv!.id)
        .reduce((acc, curr) => acc + (curr.participantCount || 1), 0);

      const maxCapacity = event.maxParticipants || 150;
      if (currentConfirmedPeople + participantCount > maxCapacity) {
        throw new Error(`Desculpe, a capacidade máxima da festa (${maxCapacity} pessoas) já foi atingida.`);
      }
    }

    const updatedInv = sanitizeInvitationForFirestore({
      ...inv,
      responsibleName: resp || inv.responsibleName,
      managerName: resp || inv.managerName,
      familyOrGroup: fam || inv.familyOrGroup,
      condoName: fam || inv.condoName,
      guestsNames: data.guestsNames !== undefined ? data.guestsNames.trim() : inv.guestsNames,
      janitorName: data.guestsNames !== undefined ? data.guestsNames.trim() : inv.janitorName,
      guestsList: Array.isArray(data.guestsList) ? data.guestsList : inv.guestsList,
      specialNeeds: data.specialNeeds !== undefined ? data.specialNeeds.trim() : inv.specialNeeds,
      whatsapp: data.whatsapp ? data.whatsapp.trim() : inv.whatsapp,
      adultsCount: adults,
      childrenCount: children,
      participantCount,
      checkInCode: inv.checkInCode || `CHK-${inv.code}`,
      status: isConfirm ? 'confirmed' : 'declined',
      confirmedAt: isConfirm ? now : inv.confirmedAt,
      declinedAt: isConfirm ? null : now,
      history: [
        ...(Array.isArray(inv.history) ? inv.history : []),
        {
          id: `h-${Date.now()}`,
          timestamp: now,
          type: isConfirm ? 'confirmed' : 'declined',
          description: isConfirm
            ? `Presença confirmada: ${participantCount} pessoas (${adults} adultos, ${children} crianças)`
            : 'Convidado informou que não participará da festa'
        }
      ],
      updatedAt: now
    });

    const notif = sanitizeNotificationForFirestore({
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      eventId: updatedInv.eventId,
      title: isConfirm ? 'Nova confirmação recebida' : 'Resposta de recusa',
      message: isConfirm
        ? `${fam} (${resp}) confirmou presença (${participantCount} pessoas: ${adults} adultos, ${children} crianças).`
        : `${fam} (${resp}) informou que não poderá comparecer.`,
      timestamp: now,
      type: isConfirm ? 'confirmed' : 'declined',
      invitationCode: updatedInv.code,
      read: false
    });

    const batch = writeBatch(db);
    batch.set(doc(db, 'invitations', updatedInv.id), updatedInv);
    batch.set(doc(db, 'notifications', notif.id), notif);
    await batch.commit();

    return { success: true, invitation: updatedInv, event };
  } catch (error) {
    if (error instanceof Error && error.message.includes('capacidade máxima')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, `${path}/${code}`);
  }
}

export async function updateInvitation(id: string, data: Partial<Invitation>): Promise<Invitation> {
  await ensureSeeded();
  const path = `invitations/${id}`;
  try {
    const ref = doc(db, 'invitations', id);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      throw new Error('Convite não encontrado');
    }
    const current = snap.data() as Invitation;
    const now = new Date().toISOString();
    const history = Array.isArray(current.history) ? [...current.history] : [];

    if (data.status && data.status !== current.status) {
      history.push({
        id: `h-${Date.now()}`,
        timestamp: now,
        type: 'status_changed',
        description: `Status alterado manualmente pelo administrador para: ${data.status}`
      });
    }
    if (data.internalNotes !== undefined && data.internalNotes !== current.internalNotes) {
      history.push({
        id: `h-${Date.now()}-n`,
        timestamp: now,
        type: 'note_added',
        description: 'Observação interna atualizada'
      });
    }

    const merged = sanitizeInvitationForFirestore({
      ...current,
      ...data,
      id: current.id,
      code: current.code,
      eventId: current.eventId,
      createdAt: current.createdAt,
      history,
      updatedAt: now
    });

    await setDoc(ref, merged);
    return merged;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleCheckin(
  id: string,
  options?: { checkedInCount?: number; undo?: boolean }
): Promise<Invitation> {
  await ensureSeeded();
  const path = `invitations/${id}`;
  try {
    const ref = doc(db, 'invitations', id);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      throw new Error('Convite não encontrado');
    }
    const inv = snap.data() as Invitation;
    const now = new Date().toISOString();
    const shouldUndo = options?.undo ?? Boolean(inv.checkedInAt);

    const updated = sanitizeInvitationForFirestore({
      ...inv,
      status: shouldUndo ? 'confirmed' : 'checked_in',
      checkedInAt: shouldUndo ? null : now,
      checkedInCount: shouldUndo ? 0 : options?.checkedInCount ?? (inv.participantCount || 1),
      history: [
        ...(Array.isArray(inv.history) ? inv.history : []),
        {
          id: `h-${Date.now()}`,
          timestamp: now,
          type: shouldUndo ? 'checkin_undone' : 'checked_in',
          description: shouldUndo ? 'Check-in desfeito' : 'Check-in presencial realizado'
        }
      ],
      updatedAt: now
    });

    await setDoc(ref, updated);
    return updated;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function logWhatsAppOpened(id: string, templateType: string): Promise<void> {
  await ensureSeeded();
  const path = `invitations/${id}`;
  try {
    const ref = doc(db, 'invitations', id);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const inv = snap.data() as Invitation;
    const now = new Date().toISOString();
    const updated = sanitizeInvitationForFirestore({
      ...inv,
      history: [
        ...(Array.isArray(inv.history) ? inv.history : []),
        {
          id: `h-${Date.now()}`,
          timestamp: now,
          type: 'whatsapp_opened',
          description: `Disparo WhatsApp aberto (${templateType})`
        }
      ],
      updatedAt: now
    });
    await setDoc(ref, updated);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInvitation(id: string): Promise<void> {
  await ensureSeeded();
  const path = `invitations/${id}`;
  try {
    const ref = doc(db, 'invitations', id);
    const snap = await getDoc(ref);
    const code = snap.exists() ? (snap.data() as Invitation)?.code : undefined;

    await deleteDoc(ref);
    await recordDeletedInvitationTombstone(id, code);

    // Best-effort sync deletion to legacy Express /api if present (ignored on static hosts like Netlify)
    if (typeof window !== 'undefined') {
      try {
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), 1500) : null;
        await fetch(`/api/invitations/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          signal: controller?.signal
        });
        if (timer) clearTimeout(timer);
      } catch {
        // ignore on static hosting
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// -------------------------------------------------------------
// NOTIFICATIONS
// -------------------------------------------------------------

export async function fetchNotifications(eventId?: string): Promise<NotificationItem[]> {
  await ensureSeeded();
  const path = 'notifications';
  try {
    let targetEventId = eventId;
    if (!targetEventId) {
      const { event } = await getActiveEventPublic();
      targetEventId = event.id;
    }
    const q = query(collection(db, path), where('eventId', '==', targetEventId), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as NotificationItem)
      .sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function markNotificationRead(id: string): Promise<void> {
  await ensureSeeded();
  const path = `notifications/${id}`;
  try {
    await updateDoc(doc(db, 'notifications', id), { read: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markAllNotificationsRead(eventId?: string): Promise<void> {
  await ensureSeeded();
  const path = 'notifications';
  try {
    const notifs = await fetchNotifications(eventId);
    const unread = notifs.filter((n) => !n.read);
    if (unread.length === 0) return;
    const batch = writeBatch(db);
    unread.forEach((n) => {
      batch.update(doc(db, 'notifications', n.id), { read: true });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function clearAllNotifications(eventId?: string): Promise<void> {
  await ensureSeeded();
  const path = 'notifications';
  try {
    const notifs = await fetchNotifications(eventId);
    if (notifs.length === 0) return;
    const batch = writeBatch(db);
    notifs.forEach((n) => {
      batch.delete(doc(db, 'notifications', n.id));
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// -------------------------------------------------------------
// ADMIN PIN AUTH (HASHED IN FIRESTORE)
// -------------------------------------------------------------

export async function loginAdmin(pin: string): Promise<{ success: boolean; token: string }> {
  await ensureSeeded();
  const path = 'settings/admin';
  try {
    const adminRef = doc(db, 'settings', 'admin');
    const adminSnap = await getDoc(adminRef);
    const enteredHash = await hashPin(pin.trim());

    if (!adminSnap.exists()) {
      const defaultHash = await hashPin('admin123');
      await setDoc(adminRef, {
        id: 'admin',
        pinHash: defaultHash,
        updatedAt: new Date().toISOString()
      });
      if (enteredHash === defaultHash) {
        return { success: true, token: `admin-fb-token-${Date.now()}` };
      }
      throw new Error('Senha ou PIN incorreto');
    }

    const storedHash = adminSnap.data()?.pinHash;
    if (enteredHash === storedHash) {
      return { success: true, token: `admin-fb-token-${Date.now()}` };
    }
    throw new Error('Senha ou PIN incorreto');
  } catch (error) {
    if (error instanceof Error && error.message.includes('incorreto')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function changeAdminPassword(
  currentPin: string,
  newPin: string
): Promise<{ success: boolean; message: string }> {
  await ensureSeeded();
  const path = 'settings/admin';
  try {
    if (!newPin || newPin.trim().length < 4) {
      throw new Error('Nova senha deve ter pelo menos 4 caracteres');
    }
    const adminRef = doc(db, 'settings', 'admin');
    const adminSnap = await getDoc(adminRef);
    const currentHash = await hashPin(currentPin.trim());
    const storedHash = adminSnap.exists() ? adminSnap.data()?.pinHash : await hashPin('admin123');

    if (currentHash !== storedHash) {
      throw new Error('Senha atual inválida');
    }

    const nextHash = await hashPin(newPin.trim());
    await setDoc(adminRef, {
      id: 'admin',
      pinHash: nextHash,
      updatedAt: new Date().toISOString()
    });
    return { success: true, message: 'Senha alterada e sincronizada com sucesso!' };
  } catch (error) {
    if (error instanceof Error && (error.message.includes('inválida') || error.message.includes('caracteres'))) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// -------------------------------------------------------------
// CHECK-IN API CLIENT
// -------------------------------------------------------------

export interface CheckInAttendeeItem {
  id: string;
  name: string;
  age?: string;
  isResponsible: boolean;
  checkedIn: boolean;
}

export interface CheckInVerifyResponse {
  success: boolean;
  invitation?: Invitation;
  event?: CondoEvent;
  isConfirmed?: boolean;
  isDeclined?: boolean;
  isAlreadyCheckedIn?: boolean;
  checkedInAt?: string | null;
  checkedInCount?: number;
  checkedInGuests?: string[];
  checkedInBy?: string;
  attendees?: CheckInAttendeeItem[];
  warning?: string | null;
  error?: string;
}

export async function verifyCheckInCode(code: string): Promise<CheckInVerifyResponse> {
  await ensureSeeded();
  const { event } = await getActiveEventPublic();
  const allInvs = await fetchInvitations(event.id);
  const clean = code.trim().toUpperCase().replace(/^#/, '').replace(/^CHK-/, '');

  const inv = allInvs.find(
    (i) =>
      i.code.toUpperCase() === clean ||
      i.id === clean ||
      (i.checkInCode && i.checkInCode.toUpperCase().includes(clean))
  );

  if (!inv) {
    throw new Error(`Código "${code}" não localizado. Verifique o código ou busque pelo nome.`);
  }

  const isConfirmed = inv.status === 'confirmed' || inv.status === 'checked_in';
  const isAlreadyCheckedIn = inv.status === 'checked_in';
  const resp = inv.responsibleName || inv.managerName || 'Responsável';

  const attendees: CheckInAttendeeItem[] = [
    {
      id: 'resp',
      name: resp,
      isResponsible: true,
      checkedIn: true
    }
  ];

  if (Array.isArray(inv.guestsList)) {
    inv.guestsList.forEach((g, idx) => {
      if (g.name) {
        attendees.push({
          id: g.id || `g-${idx}`,
          name: g.name,
          age: g.age,
          isResponsible: false,
          checkedIn: true
        });
      }
    });
  }

  return {
    success: true,
    invitation: inv,
    event,
    isConfirmed,
    isDeclined: inv.status === 'declined',
    isAlreadyCheckedIn,
    checkedInAt: inv.checkedInAt,
    checkedInCount: inv.checkedInCount,
    checkedInGuests: inv.checkedInGuests || [],
    attendees,
    warning: isAlreadyCheckedIn
      ? `Atenção: Este convite já foi registrado às ${
          inv.checkedInAt ? new Date(inv.checkedInAt).toLocaleTimeString() : ''
        }.`
      : null
  };
}

export async function confirmGuestCheckIn(data: {
  invitationId: string;
  checkedInCount?: number;
  checkedInGuests?: string[];
  staffName?: string;
  force?: boolean;
}): Promise<{ success: boolean; invitation: Invitation; message: string }> {
  await ensureSeeded();
  const path = `invitations/${data.invitationId}`;
  try {
    const ref = doc(db, 'invitations', data.invitationId);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      throw new Error('Convite não encontrado');
    }

    const inv = snap.data() as Invitation;
    const now = new Date().toISOString();
    const guests = data.checkedInGuests || [];
    const count = data.checkedInCount || (guests.length > 0 ? guests.length : inv.participantCount || 1);

    const updated = sanitizeInvitationForFirestore({
      ...inv,
      status: 'checked_in',
      checkedInAt: now,
      checkedInCount: count,
      checkedInGuests: guests,
      checkedInBy: data.staffName || 'Recepção',
      history: [
        ...(Array.isArray(inv.history) ? inv.history : []),
        {
          id: `h-${Date.now()}`,
          timestamp: now,
          type: 'checked_in',
          description: `Check-in realizado (${count} pessoa${count > 1 ? 's' : ''}) por ${data.staffName || 'Recepção'}`
        }
      ],
      updatedAt: now
    });

    const notif = sanitizeNotificationForFirestore({
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      eventId: updated.eventId,
      title: 'Check-in Realizado',
      message: `${updated.responsibleName || updated.managerName} deu entrada na festa (${count} pessoa${count > 1 ? 's' : ''}).`,
      timestamp: now,
      type: 'check_in',
      invitationCode: updated.code,
      read: false
    });

    const batch = writeBatch(db);
    batch.set(ref, updated);
    batch.set(doc(db, 'notifications', notif.id), notif);
    await batch.commit();

    return {
      success: true,
      invitation: updated,
      message: `Entrada de ${updated.responsibleName || updated.managerName} registrada!`
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function undoGuestCheckIn(
  invitationId: string,
  staffName?: string
): Promise<{ success: boolean; invitation: Invitation; message: string }> {
  await ensureSeeded();
  const path = `invitations/${invitationId}`;
  try {
    const ref = doc(db, 'invitations', invitationId);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      throw new Error('Convite não encontrado');
    }

    const inv = snap.data() as Invitation;
    const now = new Date().toISOString();

    const updated = sanitizeInvitationForFirestore({
      ...inv,
      status: 'confirmed',
      checkedInAt: null,
      checkedInCount: 0,
      checkedInGuests: [],
      checkedInBy: '',
      history: [
        ...(Array.isArray(inv.history) ? inv.history : []),
        {
          id: `h-${Date.now()}`,
          timestamp: now,
          type: 'checkin_undone',
          description: `Check-in desfeito por ${staffName || 'Recepção'}`
        }
      ],
      updatedAt: now
    });

    await setDoc(ref, updated);
    return {
      success: true,
      invitation: updated,
      message: 'Check-in desfeito com sucesso.'
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function searchCheckInGuests(searchQuery: string, eventId?: string): Promise<Invitation[]> {
  await ensureSeeded();
  let targetEventId = eventId;
  if (!targetEventId) {
    const { event } = await getActiveEventPublic();
    targetEventId = event.id;
  }
  const all = await fetchInvitations(targetEventId);
  const q = searchQuery.toLowerCase().trim();
  return all.filter((i) => {
    if (i.status !== 'confirmed' && i.status !== 'checked_in') return false;
    if (!q) return true;
    const resp = (i.responsibleName || i.managerName || '').toLowerCase();
    const fam = (i.familyOrGroup || i.condoName || '').toLowerCase();
    const guests = (i.guestsNames || i.janitorName || '').toLowerCase();
    const code = (i.code || '').toLowerCase();
    return resp.includes(q) || fam.includes(q) || guests.includes(q) || code.includes(q);
  });
}

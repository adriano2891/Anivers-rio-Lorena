import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  X,
  ArrowLeft,
  User,
  UserPlus,
  Trash2,
  Phone,
  Users,
  MapPin,
  ExternalLink,
  Download,
  Share2,
  Copy,
  Check,
  Sparkles,
  Heart,
  Baby,
  AlertTriangle,
  Calendar,
  Clock
} from 'lucide-react';
import { CondoEvent, Invitation, GuestPerson } from '../types';
import { fireCelebrationConfetti } from '../lib/confetti';
import { formatDateBR } from '../lib/utils';

export interface GuestItem {
  id: string;
  name: string;
  age: string;
}

interface FullscreenRsvpModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: CondoEvent;
  invitation: Invitation | null;
  showSuccessCard: boolean;
  showDeclinedCard: boolean;
  qrDataUrl: string;
  submitting: boolean;
  // Birthday fields
  responsibleName: string;
  setResponsibleName: (val: string) => void;
  familyOrGroup: string;
  setFamilyOrGroup: (val: string) => void;
  whatsapp: string;
  handlePhoneChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  guestList: GuestItem[];
  onAddGuest: () => void;
  onRemoveGuest: (id: string) => void;
  onGuestChange: (id: string, field: 'name' | 'age', value: string) => void;
  guestsNames?: string;
  setGuestsNames?: (val: string) => void;
  adultsCount?: number;
  setAdultsCount?: React.Dispatch<React.SetStateAction<number>>;
  childrenCount?: number;
  setChildrenCount?: React.Dispatch<React.SetStateAction<number>>;
  specialNeeds: string;
  setSpecialNeeds: (val: string) => void;
  availableSlots?: number;
  handleConfirm: (e: React.FormEvent) => void;
  handleDecline: () => void;
  setShowSuccessCard: (val: boolean) => void;
  setShowDeclinedCard: (val: boolean) => void;
  downloadCalendarFile: (event: CondoEvent) => void;
}

export const FullscreenRsvpModal: React.FC<FullscreenRsvpModalProps> = ({
  isOpen,
  onClose,
  event,
  invitation,
  showSuccessCard,
  showDeclinedCard,
  qrDataUrl,
  submitting,
  responsibleName,
  setResponsibleName,
  familyOrGroup,
  setFamilyOrGroup,
  whatsapp,
  handlePhoneChange,
  guestList,
  onAddGuest,
  onRemoveGuest,
  onGuestChange,
  guestsNames = '',
  setGuestsNames,
  adultsCount = 1,
  setAdultsCount,
  childrenCount = 0,
  setChildrenCount,
  specialNeeds,
  setSpecialNeeds,
  availableSlots = 150,
  handleConfirm,
  handleDecline,
  setShowSuccessCard,
  setShowDeclinedCard,
  downloadCalendarFile
}) => {
  const confettiFiredRef = useRef<string | null>(null);
  const [copiedShareLink, setCopiedShareLink] = useState(false);
  const [downloadingPass, setDownloadingPass] = useState(false);

  // Explosão de confetes ao exibir o passe QR Code / confirmação de presença
  useEffect(() => {
    if (isOpen && showSuccessCard) {
      const triggerKey = `${invitation?.code || 'confirmed'}-${qrDataUrl ? 'qr' : 'init'}`;
      if (confettiFiredRef.current !== triggerKey) {
        confettiFiredRef.current = triggerKey;
        const timer = setTimeout(() => {
          fireCelebrationConfetti();
        }, 150);
        return () => clearTimeout(timer);
      }
    } else if (!showSuccessCard) {
      confettiFiredRef.current = null;
    }
  }, [isOpen, showSuccessCard, qrDataUrl, invitation?.code]);

  // ESC key listener to close modal
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !event) return null;

  const validGuests = (guestList || []).filter((g) => g.name && g.name.trim().length > 0);
  const totalPeople = Math.max(1, 1 + validGuests.length);
  const isCapacityReached = availableSlots <= 0;
  const isNearCapacity = availableSlots > 0 && availableSlots <= 20;

  const handleDownloadTicket = async () => {
    if (!invitation) return;
    setDownloadingPass(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 1120;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context not available');

      // Background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 800, 1120);
      bgGrad.addColorStop(0, '#fdf2f8');
      bgGrad.addColorStop(0.5, '#ffffff');
      bgGrad.addColorStop(1, '#f0f9ff');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 800, 1120);

      // Card outer border
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 6;
      ctx.strokeRect(30, 30, 740, 1060);

      // Inner border
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.3)';
      ctx.lineWidth = 2;
      ctx.strokeRect(42, 42, 716, 1036);

      // Top Title
      ctx.fillStyle = '#db2777';
      ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✨ ANIVERSÁRIO DA LORENA • 9 ANOS ✨', 400, 95);

      ctx.fillStyle = '#0f172a';
      ctx.font = '900 34px system-ui, -apple-system, sans-serif';
      ctx.fillText('PASSE OFICIAL DE ENTRADA', 400, 145);

      ctx.fillStyle = '#64748b';
      ctx.font = '16px system-ui, -apple-system, sans-serif';
      ctx.fillText('Apresente este QR Code na recepção para check-in rápido', 400, 185);

      // QR Code Container
      if (qrDataUrl) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = qrDataUrl;
        });

        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(0,0,0,0.1)';
        ctx.shadowBlur = 25;
        ctx.shadowOffsetY = 10;
        ctx.beginPath();
        ctx.roundRect(220, 220, 360, 360, 24);
        ctx.fill();
        ctx.shadowColor = 'transparent';

        ctx.drawImage(img, 245, 245, 310, 310);
      }

      // Ticket Code Tag
      ctx.fillStyle = '#fdf2f8';
      ctx.beginPath();
      ctx.roundRect(260, 600, 280, 52, 26);
      ctx.fill();
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#be185d';
      ctx.font = 'bold 26px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`#${invitation.code}`, 400, 636);

      // Info Card
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(70, 675, 660, 340, 24);
      ctx.fill();
      ctx.strokeStyle = '#fbcfe8';
      ctx.lineWidth = 2;
      ctx.stroke();

      const respName = invitation.responsibleName || invitation.managerName || 'Responsável';
      const famName = invitation.familyOrGroup || invitation.condoName || respName;
      const count = invitation.participantCount || totalPeople;

      ctx.textAlign = 'left';
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 15px system-ui, -apple-system, sans-serif';
      ctx.fillText('RESPONSÁVEL ADULTO:', 105, 720);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
      ctx.fillText(respName.substring(0, 32), 105, 750);

      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 15px system-ui, -apple-system, sans-serif';
      ctx.fillText('GRUPO / FAMÍLIA:', 105, 800);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
      ctx.fillText(famName.substring(0, 35), 105, 830);

      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 15px system-ui, -apple-system, sans-serif';
      ctx.fillText('TOTAL DE PESSOAS CONFIRMADAS:', 105, 880);
      ctx.fillStyle = '#db2777';
      ctx.font = '900 22px system-ui, -apple-system, sans-serif';
      ctx.fillText(`${count} pessoas confirmadas`, 105, 910);

      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 15px system-ui, -apple-system, sans-serif';
      ctx.fillText('DATA & HORÁRIO:', 105, 955);
      ctx.fillStyle = '#334155';
      ctx.font = '16px system-ui, -apple-system, sans-serif';
      ctx.fillText(
        `${event?.date ? formatDateBR(event.date) : '09/01/2027'} • ${event?.time || '17h'}`,
        105,
        982
      );

      // Venue Footer
      const passAddress =
        event?.address ||
        'Avenida Rotary, número 1520, Vila das Bandeiras, em Guarulhos, no Condomínio PIN Internacional Guarulhos';
      const passVenue =
        event?.location && !passAddress.includes(event.location)
          ? `${event.location} • ${passAddress}`
          : passAddress;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#94a3b8';
      ctx.font = '13px system-ui, -apple-system, sans-serif';
      ctx.fillText(passVenue, 400, 1060);

      canvas.toBlob((blob) => {
        if (!blob) throw new Error('Blob generation failed');
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `passe-aniversario-lorena-${invitation.code}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 'image/png');
    } catch (err) {
      console.warn('Canvas export failed, falling back to direct QR code download:', err);
      if (qrDataUrl) {
        const a = document.createElement('a');
        a.href = qrDataUrl;
        a.download = `passe-qr-${invitation.code}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } finally {
      setDownloadingPass(false);
    }
  };

  const handleShareTicket = async () => {
    if (!invitation) return;
    const ticket = invitation.checkInCode || `CHK-${invitation.code}`;
    const passUrl = `${window.location.origin}/checkin?ticket=${ticket}`;
    const resp = invitation.responsibleName || invitation.managerName || 'Responsável';
    const text = `🎉 Passe de Entrada para o Aniversário da Lorena (9 Anos)!\nResponsável: ${resp}\nCódigo do Passe: #${invitation.code}\nAcesse o passe com QR Code para entrada:`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Passe de Entrada • Aniversário da Lorena',
          text,
          url: passUrl
        });
        return;
      } catch (e) {
        // User cancelled or share unavailable, fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(`${text}\n${passUrl}`);
      setCopiedShareLink(true);
      setTimeout(() => setCopiedShareLink(false), 3000);
    } catch {
      const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(`${text}\n${passUrl}`)}`;
      window.open(waUrl, '_blank');
    }
  };

  return (
    <div
      id="fullscreen-rsvp-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fullscreen-modal-title"
      className="fixed inset-0 z-[9999] w-screen w-[100dvw] h-screen h-[100dvh] flex flex-col overflow-hidden text-slate-800 animate-in fade-in duration-150"
      style={{
        overscrollBehavior: 'none',
        background:
          'radial-gradient(1100px 650px at 50% 0%, rgba(244, 114, 182, 0.15) 0%, transparent 65%), radial-gradient(900px 600px at 10% 90%, rgba(186, 230, 253, 0.2) 0%, transparent 60%), linear-gradient(160deg, #fdf2f8 0%, #ffffff 40%, #f0f9ff 100%)'
      }}
    >
      {/* Barra Superior Fixa com Botão Fechar */}
      <header className="shrink-0 w-full bg-white/95 border-b border-pink-200/80 px-4 py-3 flex items-center justify-between backdrop-blur-md z-10 pt-[max(0.75rem,env(safe-area-inset-top))] shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-pink-100 border border-pink-300 flex items-center justify-center text-pink-600 shrink-0 shadow-2xs">
            <Heart size={16} className="fill-pink-500 text-pink-500" />
          </div>
          <div className="min-w-0">
            <h1 id="fullscreen-modal-title" className="text-xs sm:text-sm font-black text-slate-900 truncate">
              {showSuccessCard ? 'Presença Confirmada 🎉' : 'Confirmar Presença'}
            </h1>
            <p className="text-[10px] text-pink-700 font-semibold truncate">
              {event.title} • {event.date ? formatDateBR(event.date) : '09/01/2027'}
            </p>
          </div>
        </div>

        {/* Botão × Fechar */}
        <button
          type="button"
          id="btn-close-fullscreen-top"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-pink-50 text-slate-700 hover:text-pink-700 border border-pink-200 text-xs sm:text-sm font-bold transition shadow-2xs cursor-pointer select-none"
          aria-label="Fechar formulário e voltar ao convite"
        >
          <span className="text-lg font-bold leading-none select-none">×</span>
          <span>Fechar</span>
        </button>
      </header>

      {/* Área Central Rolável */}
      <div
        className="flex-1 overflow-y-auto overscroll-contain px-3 sm:px-4 py-4 sm:py-6 flex flex-col items-center justify-start pb-[max(2rem,env(safe-area-inset-bottom))]"
        style={{ touchAction: 'pan-y' }}
      >
        <div className="w-full max-w-lg md:max-w-xl mx-auto py-1">
          {showSuccessCard ? (
            /* TELA DE SUCESSO APÓS CONFIRMAÇÃO */
            <div
              id="rsvp-success-fullscreen-card"
              className="border border-pink-200 rounded-3xl p-5 sm:p-7 shadow-2xl text-slate-900 text-center animate-in fade-in zoom-in-95 duration-200"
              style={{
                background: 'linear-gradient(155deg, #ffffff 0%, #fff7fa 50%, #f0f9ff 100%)'
              }}
            >
              <div
                onClick={() => fireCelebrationConfetti()}
                title="Comemorar confirmação!"
                className="w-16 h-16 bg-pink-100 text-pink-600 hover:bg-pink-200 cursor-pointer active:scale-95 rounded-full flex items-center justify-center mx-auto mb-3 border border-pink-300 shadow-md transition-transform"
              >
                <CheckCircle2 size={36} className="text-pink-600" />
              </div>

              <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-950 tracking-tight mb-1.5">
                Presença Confirmada com Sucesso! 🎉
              </h2>
              <p className="text-slate-700 text-xs sm:text-sm font-medium mb-4 sm:mb-5 leading-relaxed max-w-md mx-auto">
                Estamos muito felizes em celebrar este dia especial com você e sua família! Guarde seu passe de entrada abaixo.
              </p>

              {/* Botão Voltar ao Convite */}
              <div className="mb-4 sm:mb-5">
                <button
                  type="button"
                  id="btn-voltar-ao-convite"
                  onClick={onClose}
                  className="w-full bg-pink-600 hover:bg-pink-700 active:bg-pink-800 text-white font-black py-3 sm:py-3.5 px-6 rounded-2xl shadow-lg shadow-pink-600/25 transition text-sm sm:text-base tracking-wide flex items-center justify-center gap-2 min-h-[48px] cursor-pointer"
                >
                  <ArrowLeft size={18} />
                  <span>Voltar ao convite</span>
                </button>
              </div>

              {/* Passe QR Code Oficial */}
              {qrDataUrl && invitation && (
                <div
                  onClick={() => fireCelebrationConfetti()}
                  title="Clique para comemorar!"
                  className="bg-white hover:bg-pink-50/40 active:scale-[0.98] transition cursor-pointer border border-pink-200 rounded-3xl p-4 sm:p-5 max-w-[280px] sm:max-w-[300px] mx-auto mb-4 shadow-sm text-center"
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-pink-600 mb-1.5 flex items-center justify-center gap-1">
                    <Sparkles size={12} /> Passe Oficial de Entrada
                  </div>
                  <img
                    src={qrDataUrl}
                    alt={`QR Code ${invitation.code}`}
                    className="w-40 h-40 mx-auto rounded-2xl bg-white p-2 border border-pink-100 object-contain block shadow-2xs"
                  />
                  <div className="mt-2 font-mono font-black text-sm sm:text-base tracking-widest text-pink-700 bg-pink-50 py-1 px-3.5 rounded-xl border border-pink-200 inline-block">
                    #{invitation.code}
                  </div>

                  {/* Action buttons: Salvar e Compartilhar */}
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2 mt-3 pt-2.5 border-t border-pink-100">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadTicket();
                      }}
                      disabled={downloadingPass}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer active:scale-95 disabled:opacity-50"
                      title="Salvar imagem do passe com QR Code no celular"
                    >
                      <Download size={14} />
                      <span>{downloadingPass ? 'Gerando...' : 'Salvar Imagem'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleShareTicket();
                      }}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-white hover:bg-pink-50 text-pink-700 border border-pink-200 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer active:scale-95"
                      title="Compartilhar passe com sua família"
                    >
                      {copiedShareLink ? <Check size={14} className="text-emerald-600" /> : <Share2 size={14} />}
                      <span>{copiedShareLink ? 'Copiado!' : 'Compartilhar'}</span>
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-2 leading-tight">
                    Apresente este QR Code na chegada. A equipe fará o check-in no celular.
                  </p>
                </div>
              )}

              {/* Resumo dos Dados Confirmados */}
              {invitation && (
                <div className="bg-white/80 rounded-2xl p-4 border border-pink-100 text-left mb-5 space-y-2.5 text-xs sm:text-sm shadow-2xs">
                  <div className="flex items-center justify-between gap-2 py-1 border-b border-pink-100">
                    <span className="text-slate-500 font-medium">Responsável adulto:</span>
                    <span className="font-bold text-slate-900 text-right truncate pl-2">
                      {invitation.responsibleName || invitation.managerName}
                    </span>
                  </div>

                  {(invitation.familyOrGroup || invitation.condoName) && (
                    <div className="flex items-center justify-between gap-2 py-1 border-b border-pink-100">
                      <span className="text-slate-500 font-medium">Família / Grupo:</span>
                      <span className="font-semibold text-slate-800 text-right truncate pl-2">
                        {invitation.familyOrGroup || invitation.condoName}
                      </span>
                    </div>
                  )}

                  {/* Lista de convidados com Nome e Idade */}
                  {validGuests && validGuests.length > 0 ? (
                    <div className="py-1.5 border-b border-pink-100">
                      <span className="text-slate-500 font-medium block mb-1">Convidados:</span>
                      <div className="space-y-1 pl-1">
                        {validGuests.map((g, idx) => (
                          <div
                            key={g.id || idx}
                            className="flex items-center justify-between text-slate-800 text-xs font-semibold py-0.5"
                          >
                            <span className="flex items-center gap-1.5 truncate">
                              <span className="w-1.5 h-1.5 rounded-full bg-pink-500 shrink-0" />
                              <span className="truncate">{g.name}</span>
                            </span>
                            {g.age && (
                              <span className="text-pink-700 bg-pink-50 px-2 py-0.5 rounded-md text-[11px] font-bold border border-pink-200 shrink-0">
                                {g.age.toLowerCase().includes('ano') ? g.age : `${g.age} anos`}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (invitation.guestsNames || invitation.janitorName) ? (
                    <div className="flex items-start justify-between gap-2 py-1 border-b border-pink-100">
                      <span className="text-slate-500 font-medium shrink-0">Convidados:</span>
                      <span className="font-semibold text-slate-800 text-right pl-2">
                        {invitation.guestsNames || invitation.janitorName}
                      </span>
                    </div>
                  ) : null}

                  <div className="flex items-center justify-between gap-2 py-1 border-b border-pink-100">
                    <span className="text-slate-500 font-medium">Total de Pessoas:</span>
                    <span className="font-black text-pink-700 text-right">
                      {invitation.adultsCount !== undefined
                        ? `${invitation.adultsCount + (invitation.childrenCount || 0)} pessoas (${invitation.adultsCount} adultos, ${invitation.childrenCount || 0} crianças)`
                        : `${invitation.participantCount || 1} pessoas`}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-1 border-b border-pink-100">
                    <span className="text-slate-500 font-medium">Data & Horário:</span>
                    <span className="font-bold text-slate-900 text-right">
                      {event?.date ? formatDateBR(event.date) : '09/01/2027'} • {event?.time || '17h'}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-2 py-1">
                    <span className="text-slate-500 font-medium shrink-0">Local da Festa:</span>
                    <span className="font-bold text-slate-900 text-right pl-2">
                      {(() => {
                        const addr =
                          event?.address ||
                          'Avenida Rotary, número 1520, Vila das Bandeiras, em Guarulhos, no Condomínio PIN Internacional Guarulhos';
                        return event?.location && !addr.includes(event.location)
                          ? `${event.location} • ${addr}`
                          : addr;
                      })()}
                    </span>
                  </div>
                </div>
              )}

              {/* Ações complementares */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const addr =
                      event?.address ||
                      'Avenida Rotary, número 1520, Vila das Bandeiras, em Guarulhos, no Condomínio PIN Internacional Guarulhos';
                    const query =
                      event?.location && !addr.includes(event.location)
                        ? `${event.location}, ${addr}`
                        : addr;
                    const mapsUrl = `https://maps.google.com/?q=${encodeURIComponent(query)}`;
                    window.open(mapsUrl, '_blank', 'noopener,noreferrer');
                  }}
                  className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold py-3 px-4 rounded-xl transition shadow-xs text-xs sm:text-sm min-h-[44px] cursor-pointer"
                >
                  <MapPin size={16} />
                  <span>Como chegar (Google Maps)</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadCalendarFile(event)}
                  className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 bg-pink-600 hover:bg-pink-700 active:bg-pink-800 text-white font-bold py-3 px-4 rounded-xl transition shadow-xs text-xs sm:text-sm min-h-[44px] cursor-pointer"
                >
                  <Download size={16} />
                  <span>Salvar na Agenda (.ics)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowSuccessCard(false)}
                  className="w-full sm:flex-1 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 font-bold py-3 px-4 rounded-xl border border-slate-300 transition text-xs sm:text-sm min-h-[44px] cursor-pointer"
                >
                  Editar Confirmação
                </button>
              </div>
            </div>
          ) : showDeclinedCard && invitation ? (
            /* RESPOSTA REGISTRADA: NÃO PODERÁ COMPARECER */
            <div className="bg-white border border-rose-200 rounded-3xl p-5 sm:p-7 shadow-2xl text-slate-900 text-center">
              <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-3 border border-rose-200">
                <XCircle size={36} />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-1.5 tracking-tight">
                Resposta Registrada
              </h2>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-5 max-w-md mx-auto">
                Registramos que você e sua família não poderão comparecer desta vez. Sentiremos sua falta e agradecemos muito pelo carinho de nos avisar!
              </p>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowDeclinedCard(false);
                    setShowSuccessCard(false);
                  }}
                  className="w-full bg-pink-600 hover:bg-pink-700 active:bg-pink-800 text-white font-bold py-3.5 px-6 rounded-2xl transition text-xs sm:text-sm shadow-md min-h-[44px] cursor-pointer"
                >
                  Mudei de ideia: Desejo Confirmar Presença 🎉
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 font-bold py-3 px-4 rounded-xl border border-slate-300 transition text-xs sm:text-sm min-h-[44px] cursor-pointer"
                >
                  Voltar ao convite
                </button>
              </div>
            </div>
          ) : (
            /* FORMULÁRIO DE CONFIRMAÇÃO */
            <div
              className="border border-pink-200 rounded-3xl p-4 sm:p-6 md:p-7 shadow-2xl text-slate-900 animate-in fade-in zoom-in-95 duration-150"
              style={{
                background: 'linear-gradient(155deg, #ffffff 0%, #fff7fa 50%, #f0f9ff 100%)'
              }}
            >
              {/* Top info */}
              <div className="flex items-start justify-between gap-3 mb-4 pb-3 border-b border-pink-100">
                <div>
                  <div className="flex items-center gap-1.5 text-pink-600 font-bold text-[11px] tracking-wider uppercase mb-0.5">
                    <Sparkles size={13} className="text-pink-600 shrink-0" />
                    <span>Confirmação de Presença</span>
                  </div>
                  <h2 className="text-lg sm:text-xl md:text-2xl font-black text-slate-950 tracking-tight leading-tight">
                    Aniversário da Lorena 🎉
                  </h2>
                  <p className="text-slate-600 text-xs sm:text-sm mt-0.5 leading-normal">
                    Preencha os dados abaixo para confirmar sua presença e emitir o passe oficial da festa.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-pink-50 transition cursor-pointer shrink-0 min-w-[40px] min-h-[40px] flex items-center justify-center"
                  title="Fechar formulário"
                  aria-label="Fechar formulário"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Event Date & Location quick pill */}
              <div className="mb-4 bg-white/90 border border-pink-200/80 rounded-2xl p-3 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs">
                <div className="flex items-center gap-2">
                  <Calendar size={15} className="text-pink-600 shrink-0" />
                  <span className="font-bold text-slate-900">
                    {event?.date ? formatDateBR(event.date) : '09/01/2027'} • {event?.time || '17h'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 text-[11px] min-w-0">
                  <MapPin size={14} className="text-sky-600 shrink-0" />
                  <span className="truncate">
                    {(() => {
                      const addr =
                        event?.address ||
                        'Avenida Rotary, número 1520, Vila das Bandeiras, em Guarulhos, no Condomínio PIN Internacional Guarulhos';
                      return event?.location && !addr.includes(event.location)
                        ? `${addr} • ${event.location}`
                        : addr;
                    })()}
                  </span>
                </div>
              </div>

              {/* Capacity Warnings */}
              {isCapacityReached ? (
                <div className="mb-4 bg-rose-50 border border-rose-200 rounded-2xl p-4 text-xs text-rose-800 flex items-start gap-2.5">
                  <AlertTriangle size={18} className="text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-black text-rose-900 text-sm mb-0.5">
                      Capacidade Máxima Atingida
                    </strong>
                    Todas as 150 vagas para o Aniversário da Lorena já foram preenchidas. Entre em contato com os organizadores caso precise de assistência.
                  </div>
                </div>
              ) : isNearCapacity ? (
                <div className="mb-4 bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs text-amber-800 flex items-center gap-2">
                  <AlertTriangle size={16} className="text-amber-600 shrink-0" />
                  <span>
                    <strong>Últimas Vagas:</strong> Restam apenas <strong>{availableSlots}</strong> vagas para atingir a capacidade máxima (150 pessoas).
                  </span>
                </div>
              ) : null}

              <form id="rsvp-form" onSubmit={handleConfirm} className="space-y-3.5">
                {/* 1. Nome do responsável adulto (campo obrigatório) */}
                <div>
                  <label htmlFor="input-resp-name" className="block text-[11px] sm:text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">
                    Nome do responsável adulto <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <User size={18} />
                    </div>
                    <input
                      id="input-resp-name"
                      type="text"
                      required
                      value={responsibleName}
                      onChange={(e) => setResponsibleName(e.target.value)}
                      placeholder="Nome completo do responsável adulto"
                      className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 sm:py-3 text-slate-900 font-semibold placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-xs sm:text-sm shadow-2xs min-h-[48px]"
                    />
                  </div>
                </div>

                {/* 2. Família / Grupo & WhatsApp */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="input-family-name" className="block text-[11px] sm:text-xs font-bold text-slate-900 uppercase tracking-wider mb-1 truncate">
                      Família / Grupo (Opcional)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Users size={18} />
                      </div>
                      <input
                        id="input-family-name"
                        type="text"
                        value={familyOrGroup}
                        onChange={(e) => setFamilyOrGroup(e.target.value)}
                        placeholder="Ex: Família Silva / Tios"
                        className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 sm:py-3 text-slate-900 font-semibold placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-xs sm:text-sm shadow-2xs min-h-[48px]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="input-whatsapp" className="block text-[11px] sm:text-xs font-bold text-slate-900 uppercase tracking-wider mb-1 truncate">
                      WhatsApp do Responsável <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Phone size={18} />
                      </div>
                      <input
                        id="input-whatsapp"
                        type="tel"
                        required
                        value={whatsapp}
                        onChange={handlePhoneChange}
                        placeholder="+55 (11) 99999-9999"
                        className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 sm:py-3 text-slate-900 font-mono font-semibold placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-xs sm:text-sm shadow-2xs min-h-[48px]"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Seção Convidados: nome e idade de cada pessoa */}
                <div className="bg-white border border-pink-200 rounded-2xl p-3.5 sm:p-4 shadow-2xs space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2 border-b border-pink-100">
                    <div>
                      <h3 className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-1.5">
                        <Users size={16} className="text-pink-600" />
                        <span>Convidados</span>
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Cadastre o nome e a idade de cada pessoa que acompanhará você.
                      </p>
                    </div>
                    <div className="text-[11px] font-bold text-pink-700 bg-pink-50 px-2.5 py-1 rounded-lg border border-pink-200 w-fit">
                      {validGuests.length === 0
                        ? '1 responsável adulto'
                        : `Total: ${totalPeople} ${totalPeople === 1 ? 'pessoa' : 'pessoas'} (1 responsável + ${validGuests.length} ${validGuests.length === 1 ? 'convidado' : 'convidados'})`}
                    </div>
                  </div>

                  {/* Lista Dinâmica de Convidados */}
                  {guestList.length === 0 ? (
                    <div className="text-center py-3.5 px-3 bg-pink-50/40 rounded-xl border border-dashed border-pink-200">
                      <p className="text-xs text-slate-600 font-medium">
                        Nenhum convidado adicional cadastrado.
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Clique no botão abaixo para adicionar acompanhantes.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {guestList.map((guest, index) => (
                        <div
                          key={guest.id}
                          className="p-3 bg-slate-50/80 hover:bg-slate-50 border border-slate-200 rounded-xl transition shadow-2xs"
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[11px] font-extrabold text-pink-700 uppercase tracking-wider flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-pink-100 text-pink-700 flex items-center justify-center text-[10px] font-black">
                                {index + 1}
                              </span>
                              <span>Convidado {index + 1}</span>
                            </span>

                            {/* Botão Remover */}
                            <button
                              type="button"
                              onClick={() => onRemoveGuest(guest.id)}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 active:bg-rose-100 px-2 py-1 rounded-lg transition border border-transparent hover:border-rose-200 cursor-pointer"
                              title="Remover convidado"
                              aria-label={`Remover convidado ${index + 1}`}
                            >
                              <Trash2 size={13} />
                              <span>Remover</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            {/* Campo Nome */}
                            <div className="sm:col-span-2">
                              <label
                                htmlFor={`guest-name-${guest.id}`}
                                className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1"
                              >
                                Nome
                              </label>
                              <input
                                id={`guest-name-${guest.id}`}
                                type="text"
                                value={guest.name}
                                onChange={(e) => onGuestChange(guest.id, 'name', e.target.value)}
                                placeholder="Nome do convidado"
                                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-semibold placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-xs sm:text-sm min-h-[40px]"
                              />
                            </div>

                            {/* Campo Idade */}
                            <div>
                              <label
                                htmlFor={`guest-age-${guest.id}`}
                                className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1"
                              >
                                Idade
                              </label>
                              <input
                                id={`guest-age-${guest.id}`}
                                type="text"
                                value={guest.age}
                                onChange={(e) => onGuestChange(guest.id, 'age', e.target.value)}
                                placeholder="Ex: 8 anos"
                                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-semibold placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-xs sm:text-sm min-h-[40px]"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Botão Adicionar Convidado */}
                  <button
                    type="button"
                    id="btn-adicionar-convidado"
                    onClick={onAddGuest}
                    className="w-full py-2.5 px-4 bg-pink-50 hover:bg-pink-100 active:bg-pink-200 text-pink-700 font-extrabold rounded-xl border border-dashed border-pink-300 transition text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-2xs min-h-[42px]"
                  >
                    <UserPlus size={16} />
                    <span>Adicionar convidado</span>
                  </button>
                </div>

                {/* 5. Observações e necessidades especiais */}
                <div>
                  <label htmlFor="input-special-needs" className="block text-[11px] sm:text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">
                    Observações e Necessidades Especiais (Opcional)
                  </label>
                  <textarea
                    id="input-special-needs"
                    rows={2}
                    value={specialNeeds}
                    onChange={(e) => setSpecialNeeds(e.target.value)}
                    placeholder="Ex: Alergia a amendoim, bebê de 6 meses (cadeirão), cadeira de rodas..."
                    className="w-full bg-white border border-slate-300 rounded-xl p-3 text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-xs sm:text-sm shadow-2xs"
                  />
                </div>

                {/* Botões de Ação */}
                <div className="pt-2 space-y-2">
                  <button
                    type="submit"
                    id="btn-confirmar-presenca-submit"
                    disabled={submitting || isCapacityReached}
                    className="w-full bg-pink-600 hover:bg-pink-700 active:bg-pink-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black py-3.5 px-6 rounded-2xl shadow-lg shadow-pink-600/30 transition text-sm sm:text-base tracking-wide flex items-center justify-center gap-2 min-h-[48px] cursor-pointer"
                  >
                    <CheckCircle2 size={18} />
                    <span>
                      {submitting
                        ? 'Confirmando presença...'
                        : isCapacityReached
                        ? 'Capacidade Esgotada'
                        : `Confirmar Presença (${totalPeople} ${totalPeople === 1 ? 'pessoa' : 'pessoas'})`}
                    </span>
                  </button>

                  {invitation && (
                    <button
                      type="button"
                      onClick={handleDecline}
                      disabled={submitting}
                      className="w-full bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-700 font-bold py-2.5 px-4 rounded-xl border border-slate-300 hover:border-rose-300 transition text-xs min-h-[40px] cursor-pointer"
                    >
                      Infelizmente não poderei comparecer
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

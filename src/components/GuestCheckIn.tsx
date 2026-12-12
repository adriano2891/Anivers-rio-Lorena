import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Camera,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Users,
  QrCode,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Lock,
  Volume2,
  VolumeX,
  RefreshCw,
  Clock,
  UserCheck,
  UserX,
  SlidersHorizontal,
  ChevronRight,
  Zap,
  PartyPopper,
  Image as ImageIcon,
  HelpCircle,
  Upload
} from 'lucide-react';
import jsQR from 'jsqr';
import { PWAInstallButton } from './PWAInstallButton';
import { Invitation, CondoEvent } from '../types';
import {
  verifyCheckInCode,
  confirmGuestCheckIn,
  undoGuestCheckIn,
  searchCheckInGuests,
  loginAdmin,
  subscribeToEvents,
  subscribeToEventInvitations,
  CheckInVerifyResponse,
  CheckInAttendeeItem
} from '../lib/api';
import { formatDateTimeBR, formatDateBR } from '../lib/utils';
import { fireCelebrationConfetti } from '../lib/confetti';

interface Props {
  initialEvent?: CondoEvent | null;
  onBackToAdmin?: () => void;
  onBackToInvitation?: () => void;
  initialTicketCode?: string | null;
}

// Pleasant Web Audio synthesizer for scan chime feedback
function playChime(success: boolean = true) {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (success) {
      // Pleasant rising two-tone chime
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.08); // A5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } else {
      // Gentle warning low tone
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, ctx.currentTime);
      osc.frequency.setValueAtTime(220, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    }
  } catch (e) {
    // Audio context may be restricted by autoplay policy
  }
}

export const GuestCheckIn: React.FC<Props> = ({
  initialEvent,
  onBackToAdmin,
  onBackToInvitation,
  initialTicketCode
}) => {
  // Staff Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return !!localStorage.getItem('admin_session_token') || !!localStorage.getItem('checkin_staff_auth');
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinLoading, setPinLoading] = useState(false);
  const [rememberPin, setRememberPin] = useState(true);

  // Active Mode: 'scan' | 'search' | 'recent'
  const [activeMode, setActiveMode] = useState<'scan' | 'search' | 'recent'>('scan');

  // Scanner States
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraErrorDetails, setCameraErrorDetails] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [torchOn, setTorchOn] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [availableCameras, setAvailableCameras] = useState<{ id: string; label: string }[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [cameraStarting, setCameraStarting] = useState(false);
  const [showPermissionHelp, setShowPermissionHelp] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const scanLoopRef = useRef<number | null>(null);
  const isScanningRef = useRef<boolean>(false);

  // Verification & Guest Modal / Sheet States
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<CheckInVerifyResponse | null>(null);
  const [selectedAttendees, setSelectedAttendees] = useState<Record<string, boolean>>({});
  const [submittingCheckIn, setSubmittingCheckIn] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Manual Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Invitation[]>([]);
  const [searching, setSearching] = useState(false);

  // Recent Check-ins Timeline
  const [recentCheckIns, setRecentCheckIns] = useState<Invitation[]>([]);

  // Show Toast Helper
  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setFeedbackToast({ text, type });
    setTimeout(() => {
      setFeedbackToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  // Check Staff PIN Authentication
  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinInput.trim()) {
      setPinError('Digite o PIN de acesso.');
      return;
    }
    setPinLoading(true);
    setPinError(null);
    try {
      await loginAdmin(pinInput.trim());
      if (rememberPin) {
        localStorage.setItem('checkin_staff_auth', 'true');
        localStorage.setItem('admin_session_token', 'staff-token-' + Date.now());
      }
      setIsAuthenticated(true);
      showToast('Acesso autorizado! Câmera pronta para leitura.', 'success');
    } catch (err: any) {
      setPinError(err.message || 'PIN incorreto. Tente novamente.');
    } finally {
      setPinLoading(false);
    }
  };

  // Initial ticket code parameter from URL
  useEffect(() => {
    if (initialTicketCode && isAuthenticated) {
      handleVerifyCode(initialTicketCode);
    }
  }, [initialTicketCode, isAuthenticated]);

  // Load Initial Search / Recent Check-ins
  const refreshLists = async () => {
    try {
      const results = await searchCheckInGuests('');
      setRecentCheckIns(
        results
          .filter((i) => i.status === 'checked_in')
          .sort((a, b) => new Date(b.checkedInAt || 0).getTime() - new Date(a.checkedInAt || 0).getTime())
          .slice(0, 15)
      );
      setSearchResults(results);
    } catch (err) {
      console.warn('Failed to load check-in lists:', err);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    refreshLists();

    let unsubInvs: (() => void) | null = null;
    let activeEvtId: string | null = initialEvent?.id || null;

    const attachInvListener = (evtId: string) => {
      if (unsubInvs) unsubInvs();
      unsubInvs = subscribeToEventInvitations(evtId, (all) => {
        const confirmed = all.filter((i) => i.status === 'confirmed' || i.status === 'checked_in');
        setRecentCheckIns(
          confirmed
            .filter((i) => i.status === 'checked_in')
            .sort((a, b) => new Date(b.checkedInAt || 0).getTime() - new Date(a.checkedInAt || 0).getTime())
            .slice(0, 15)
        );
        const q = searchQuery.toLowerCase().trim();
        setSearchResults(
          confirmed.filter((i) => {
            if (!q) return true;
            const resp = (i.responsibleName || i.managerName || '').toLowerCase();
            const fam = (i.familyOrGroup || i.condoName || '').toLowerCase();
            const guests = (i.guestsNames || i.janitorName || '').toLowerCase();
            const c = (i.code || '').toLowerCase();
            return resp.includes(q) || fam.includes(q) || guests.includes(q) || c.includes(q);
          })
        );
      });
    };

    if (activeEvtId) {
      attachInvListener(activeEvtId);
    }

    const unsubEvents = subscribeToEvents((evts) => {
      if (evts.length === 0) return;
      const chosen = evts.find((e) => e.status === 'active') || evts[0];
      if (chosen && chosen.id !== activeEvtId) {
        activeEvtId = chosen.id;
        attachInvListener(chosen.id);
      }
    });

    return () => {
      unsubEvents();
      if (unsubInvs) unsubInvs();
    };
  }, [isAuthenticated, initialEvent?.id]);

  // Search Debounce
  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const results = await searchCheckInGuests(searchQuery);
        setSearchResults(results);
      } catch (err) {
        console.warn('Search failed:', err);
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, isAuthenticated]);

  // Handle Verify Code
  const handleVerifyCode = async (rawCode: string) => {
    if (!rawCode || verifying) return;
    setVerifying(true);
    setCameraError(null);

    try {
      const res = await verifyCheckInCode(rawCode);
      if (soundEnabled) {
        playChime(!res.isAlreadyCheckedIn && res.isConfirmed);
      }
      if (navigator.vibrate) {
        navigator.vibrate([60, 40, 60]);
      }

      setVerifyResult(res);

      // Pre-select attendees
      const initialMap: Record<string, boolean> = {};
      if (res.attendees && res.attendees.length > 0) {
        res.attendees.forEach((att) => {
          initialMap[att.id] = att.checkedIn;
        });
      } else {
        initialMap['resp'] = true;
      }
      setSelectedAttendees(initialMap);

      // Temporarily pause scanner while verifying
      stopCamera();
    } catch (err: any) {
      if (soundEnabled) playChime(false);
      if (navigator.vibrate) navigator.vibrate([150]);
      showToast(err.message || 'Código não encontrado. Tente buscar pelo nome.', 'error');
    } finally {
      setVerifying(false);
    }
  };

  // Stop scanning loop
  const stopScanningLoop = () => {
    isScanningRef.current = false;
    if (scanLoopRef.current) {
      cancelAnimationFrame(scanLoopRef.current);
      scanLoopRef.current = null;
    }
  };

  // Start real-time hardware QR scanning loop
  const startScanningLoop = () => {
    stopScanningLoop();
    isScanningRef.current = true;

    let hasBarcodeDetector = false;
    let detector: any = null;
    if (typeof window !== 'undefined' && 'BarcodeDetector' in window) {
      try {
        detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
        hasBarcodeDetector = true;
      } catch (e) {
        console.warn('BarcodeDetector init error:', e);
      }
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    let lastScanTime = 0;

    const checkFrame = async () => {
      if (!isScanningRef.current) return;

      const video = videoRef.current;
      if (video && video.readyState >= 2 && !verifying) {
        const now = performance.now();
        // Check frame every 120ms
        if (now - lastScanTime > 120) {
          lastScanTime = now;

          // Method 1: Chrome Android native hardware BarcodeDetector
          if (hasBarcodeDetector && detector) {
            try {
              const barcodes = await detector.detect(video);
              if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
                handleVerifyCode(barcodes[0].rawValue);
                return;
              }
            } catch (e) {
              // Frame drop, ignore
            }
          }

          // Method 2: jsQR Pure JS on Offscreen Canvas
          if (ctx && video.videoWidth > 0 && video.videoHeight > 0) {
            try {
              const scale = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
              const w = Math.floor(video.videoWidth * scale);
              const h = Math.floor(video.videoHeight * scale);
              canvas.width = w;
              canvas.height = h;
              ctx.drawImage(video, 0, 0, w, h);
              const imageData = ctx.getImageData(0, 0, w, h);
              const qr = jsQR(imageData.data, w, h, { inversionAttempts: 'dontInvert' });
              if (qr && qr.data) {
                handleVerifyCode(qr.data);
                return;
              }
            } catch (canvasErr) {
              // Canvas read error, ignore
            }
          }
        }
      }

      if (isScanningRef.current) {
        scanLoopRef.current = requestAnimationFrame(checkFrame);
      }
    };

    scanLoopRef.current = requestAnimationFrame(checkFrame);
  };

  // Stop Camera cleanly
  const stopCamera = () => {
    stopScanningLoop();
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (e) {}
      });
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setTorchOn(false);
  };

  // Start Camera with resilient multi-step fallback
  const startCamera = async (forceCameraId?: string) => {
    setCameraStarting(true);
    setCameraError(null);
    setCameraErrorDetails(null);
    stopCamera();

    // Check Chrome permission state if available
    if (typeof navigator !== 'undefined' && navigator.permissions && navigator.permissions.query) {
      try {
        const perm = await navigator.permissions.query({ name: 'camera' as any });
        if (perm.state === 'denied') {
          setCameraError(
            'A permissão de câmera está bloqueada no Google Chrome. Siga o passo a passo abaixo para liberar.'
          );
          setCameraErrorDetails('NotAllowedError: Permissão negada nas configurações do Chrome');
          setShowPermissionHelp(true);
          setCameraStarting(false);
          return;
        }
      } catch (e) {}
    }

    try {
      let stream: MediaStream | null = null;
      let lastErr: any = null;

      const attempts: MediaStreamConstraints[] = [];

      const targetDevice = forceCameraId || selectedCameraId;
      if (targetDevice) {
        attempts.push({
          video: { deviceId: { exact: targetDevice } },
          audio: false
        });
      }

      // Attempt 1: FacingMode ideal (Android back camera)
      attempts.push({
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });

      // Attempt 2: Simple FacingMode
      attempts.push({
        video: {
          facingMode: facingMode
        },
        audio: false
      });

      // Attempt 3: Any video device
      attempts.push({
        video: true,
        audio: false
      });

      for (const constraint of attempts) {
        try {
          stream = await navigator.mediaDevices.getUserMedia(constraint);
          if (stream) break;
        } catch (err: any) {
          lastErr = err;
          console.warn('getUserMedia attempt constraint failed:', constraint, err);
        }
      }

      if (!stream) {
        throw lastErr || new Error('Não foi possível obter vídeo da câmera.');
      }

      mediaStreamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch (playErr) {
          console.warn('video.play() warning:', playErr);
        }
      }

      // Enumerate cameras once permission is granted
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = devices.filter((d) => d.kind === 'videoinput');
        if (videoInputs.length > 0) {
          setAvailableCameras(
            videoInputs.map((d, idx) => ({
              id: d.deviceId,
              label: d.label || `Lente ${idx + 1}`
            }))
          );
        }
        const activeTrack = stream.getVideoTracks()[0];
        if (activeTrack) {
          const settings = activeTrack.getSettings();
          if (settings.deviceId) {
            setSelectedCameraId(settings.deviceId);
          }
        }
      } catch (enumErr) {
        console.warn('Camera enumeration error:', enumErr);
      }

      setCameraActive(true);
      setCameraError(null);
      startScanningLoop();
    } catch (err: any) {
      console.error('Camera initialization failed:', err);
      setCameraActive(false);

      const errName = err?.name || '';
      const errMsg = (err?.message || '').toLowerCase();
      setCameraErrorDetails(`${errName || 'Erro'}: ${err?.message || 'Sem detalhes'}`);

      if (
        errName === 'NotAllowedError' ||
        errName === 'PermissionDeniedError' ||
        errMsg.includes('permission') ||
        errMsg.includes('denied')
      ) {
        setCameraError(
          'O Google Chrome bloqueou o acesso à câmera neste site. Para destravar, siga os passos abaixo.'
        );
        setShowPermissionHelp(true);
      } else if (
        errName === 'NotReadableError' ||
        errName === 'TrackStartError' ||
        errMsg.includes('in use') ||
        errMsg.includes('could not start')
      ) {
        setCameraError(
          'A câmera do celular está em uso por outro aplicativo (WhatsApp, Câmera ou outro app). Feche os outros aplicativos e tente novamente.'
        );
      } else if (errName === 'OverconstrainedError') {
        setCameraError(
          'A resolução solicitada não é compatível com a lente traseira deste aparelho.'
        );
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setCameraError('Nenhuma câmera foi encontrada neste dispositivo.');
      } else {
        setCameraError(
          'Não foi possível abrir a transmissão de vídeo no Chrome. Use o botão "Tirar Foto do QR" para ler o código com o aplicativo de câmera do celular.'
        );
      }
    } finally {
      setCameraStarting(false);
    }
  };

  // Toggle Camera Facing Mode (Back / Front)
  const handleToggleFacingMode = async () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    setSelectedCameraId('');
    stopCamera();
    setTimeout(() => startCamera(), 100);
  };

  // Select Specific Camera Device
  const handleSelectCameraDevice = async (deviceId: string) => {
    setSelectedCameraId(deviceId);
    stopCamera();
    setTimeout(() => startCamera(deviceId), 100);
  };

  // Handle Scan from Photo / File Upload (Works 100% via Native Android Camera)
  const handleScanFromFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    setVerifying(true);
    setCameraError(null);

    try {
      const bitmap = await createImageBitmap(file);
      let detectedCode: string | null = null;

      // 1. Try BarcodeDetector
      if (typeof window !== 'undefined' && 'BarcodeDetector' in window) {
        try {
          const detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
          const barcodes = await detector.detect(bitmap);
          if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
            detectedCode = barcodes[0].rawValue;
          }
        } catch (e) {}
      }

      // 2. Try jsQR on Canvas
      if (!detectedCode) {
        const canvas = document.createElement('canvas');
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(bitmap, 0, 0);
          const imgData = ctx.getImageData(0, 0, bitmap.width, bitmap.height);
          const qr = jsQR(imgData.data, bitmap.width, bitmap.height, {
            inversionAttempts: 'attemptBoth'
          });
          if (qr && qr.data) {
            detectedCode = qr.data;
          }
        }
      }

      if (detectedCode) {
        handleVerifyCode(detectedCode);
      } else {
        showToast('Nenhum QR Code legível detectado na foto. Aproxime a foto do QR Code e tente novamente.', 'error');
      }
    } catch (err: any) {
      showToast('Erro ao ler a imagem. Tente novamente ou use a busca por nome.', 'error');
    } finally {
      setVerifying(false);
    }
  };

  // Lifecycle for Camera Mode
  useEffect(() => {
    if (isAuthenticated && activeMode === 'scan' && !verifyResult) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isAuthenticated, activeMode, verifyResult, facingMode]);

  // Toggle Torch if supported
  const handleToggleTorch = async () => {
    if (!mediaStreamRef.current) return;
    try {
      const track = mediaStreamRef.current.getVideoTracks()[0];
      if (track && (track as any).applyConstraints) {
        const next = !torchOn;
        await (track as any).applyConstraints({
          advanced: [{ torch: next }]
        });
        setTorchOn(next);
      }
    } catch (e) {
      console.warn('Torch toggle not supported:', e);
    }
  };

  // Confirm Check-in Action
  const handleConfirmAttendance = async () => {
    if (!verifyResult || !verifyResult.invitation) return;
    const inv = verifyResult.invitation;
    setSubmittingCheckIn(true);

    try {
      // Build selected names
      const attendees = verifyResult.attendees || [];
      const selectedNames: string[] = [];

      attendees.forEach((att) => {
        if (selectedAttendees[att.id]) {
          selectedNames.push(att.name);
        }
      });

      const checkedInCount = selectedNames.length > 0 ? selectedNames.length : (inv.participantCount || 1);

      const res = await confirmGuestCheckIn({
        invitationId: inv.id,
        checkedInCount,
        checkedInGuests: selectedNames,
        staffName: 'Recepção Celular',
        force: true
      });

      fireCelebrationConfetti();
      if (soundEnabled) playChime(true);

      showToast(
        `Check-in de ${inv.responsibleName || inv.managerName} confirmado com sucesso (${checkedInCount} presentes)!`,
        'success'
      );

      // Close modal and refresh
      setVerifyResult(null);
      await refreshLists();
    } catch (err: any) {
      showToast(err.message || 'Erro ao registrar check-in.', 'error');
    } finally {
      setSubmittingCheckIn(false);
    }
  };

  // Undo Check-in Action
  const handleUndoAttendance = async (invitationId: string) => {
    setSubmittingCheckIn(true);
    try {
      await undoGuestCheckIn(invitationId, 'Recepção Celular');
      showToast('Check-in desfeito com sucesso.', 'info');
      setVerifyResult(null);
      await refreshLists();
    } catch (err: any) {
      showToast(err.message || 'Erro ao desfazer check-in.', 'error');
    } finally {
      setSubmittingCheckIn(false);
    }
  };

  // Toggle Attendee Checkbox
  const handleToggleAttendee = (id: string) => {
    setSelectedAttendees((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Select All / Deselect All
  const handleSelectAll = (checked: boolean) => {
    if (!verifyResult?.attendees) return;
    const updated: Record<string, boolean> = {};
    verifyResult.attendees.forEach((att) => {
      updated[att.id] = checked;
    });
    setSelectedAttendees(updated);
  };

  const selectedCount = Object.values(selectedAttendees).filter(Boolean).length;
  const totalAttendeesCount = verifyResult?.attendees?.length || 1;

  // Real-time statistics
  const confirmedInvitations = useMemo(
    () => searchResults.filter((i) => i.status === 'confirmed' || i.status === 'checked_in'),
    [searchResults]
  );
  const checkedInInvitations = useMemo(
    () => searchResults.filter((i) => i.status === 'checked_in'),
    [searchResults]
  );

  const totalConfirmedPeople = useMemo(() => {
    return confirmedInvitations.reduce((acc, curr) => {
      const adults = curr.adultsCount !== undefined ? curr.adultsCount : (curr.participantCount || 1);
      const children = curr.childrenCount || 0;
      return acc + (curr.adultsCount !== undefined ? adults + children : (curr.participantCount || 1));
    }, 0);
  }, [confirmedInvitations]);

  const totalCheckedInPeople = useMemo(() => {
    return checkedInInvitations.reduce((acc, curr) => {
      if (curr.checkedInCount !== undefined && curr.checkedInCount > 0) {
        return acc + curr.checkedInCount;
      }
      const adults = curr.adultsCount !== undefined ? curr.adultsCount : (curr.participantCount || 1);
      const children = curr.childrenCount || 0;
      return acc + (curr.adultsCount !== undefined ? adults + children : (curr.participantCount || 1));
    }, 0);
  }, [checkedInInvitations]);

  const remainingPeople = Math.max(0, totalConfirmedPeople - totalCheckedInPeople);
  const attendanceRate = totalConfirmedPeople > 0 ? Math.round((totalCheckedInPeople / totalConfirmedPeople) * 100) : 0;

  // -------------------------------------------------------------
  // STAFF LOGIN SCREEN (PIN PROTECTION)
  // -------------------------------------------------------------
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm bg-slate-800 border border-slate-700 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-400 flex items-center justify-center shadow-lg shadow-pink-500/30">
              <Lock size={26} className="text-white" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Recepção & Check-in
            </h1>
            <p className="text-xs text-slate-400">
              Acesso restrito à equipe autorizada do Aniversário da Lorena.
            </p>
          </div>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                PIN da Equipe
              </label>
              <input
                type="password"
                inputMode="text"
                autoFocus
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(null);
                }}
                placeholder="Digite a senha (padrão: admin123)"
                className="w-full bg-slate-900 border border-slate-700 focus:border-pink-500 rounded-2xl px-4 py-3.5 text-center text-lg font-bold tracking-widest text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-pink-500 transition"
              />
            </div>

            {pinError && (
              <div className="text-xs font-semibold text-rose-400 bg-rose-950/50 border border-rose-800 rounded-xl p-3 text-center">
                {pinError}
              </div>
            )}

            <label className="flex items-center gap-2.5 cursor-pointer text-xs text-slate-400 select-none">
              <input
                type="checkbox"
                checked={rememberPin}
                onChange={(e) => setRememberPin(e.target.checked)}
                className="rounded text-pink-600 focus:ring-pink-500 w-4 h-4 bg-slate-900 border-slate-700 cursor-pointer"
              />
              <span>Lembrar autorização neste celular</span>
            </label>

            <button
              type="submit"
              disabled={pinLoading}
              className="w-full py-3.5 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 active:scale-[0.98] text-white font-bold rounded-2xl transition shadow-lg shadow-pink-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <QrCode size={18} />
              <span>{pinLoading ? 'Verificando...' : 'Entrar na Recepção'}</span>
            </button>
          </form>

          {onBackToInvitation && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={onBackToInvitation}
                className="text-xs text-slate-400 hover:text-white transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>Voltar ao Convite</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // MAIN CHECK-IN INTERFACE
  // -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-pink-500 selection:text-white">
      {/* Top Floating Feedback Toast */}
      {feedbackToast && (
        <div className="fixed top-4 left-4 right-4 z-50 max-w-md mx-auto animate-in fade-in slide-in-from-top duration-200">
          <div
            className={`px-4 py-3 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-between shadow-2xl border ${
              feedbackToast.type === 'success'
                ? 'bg-emerald-900/95 text-emerald-100 border-emerald-500'
                : feedbackToast.type === 'error'
                ? 'bg-rose-900/95 text-rose-100 border-rose-500'
                : 'bg-slate-800/95 text-slate-100 border-slate-600'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {feedbackToast.type === 'success' && <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />}
              {feedbackToast.type === 'error' && <AlertTriangle size={18} className="text-rose-400 shrink-0" />}
              {feedbackToast.type === 'info' && <Clock size={18} className="text-sky-400 shrink-0" />}
              <span>{feedbackToast.text}</span>
            </div>
            <button
              onClick={() => setFeedbackToast(null)}
              className="text-slate-400 hover:text-white ml-2 text-sm cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Top Mobile App Header */}
      <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 py-3">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {onBackToAdmin ? (
              <button
                onClick={onBackToAdmin}
                className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition shrink-0 cursor-pointer"
                title="Voltar ao Painel Geral"
              >
                <ArrowLeft size={18} />
              </button>
            ) : onBackToInvitation ? (
              <button
                onClick={onBackToInvitation}
                className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition shrink-0 cursor-pointer"
                title="Ver Convite"
              >
                <ArrowLeft size={18} />
              </button>
            ) : null}

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-pink-400 text-[10px] font-bold uppercase tracking-wider">
                <Sparkles size={11} /> Recepção • Check-in
              </div>
              <h1 className="text-sm font-black text-white truncate">
                {initialEvent?.title || 'Aniversário da Lorena'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <PWAInstallButton variant="compact" />

            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold transition cursor-pointer ${
                soundEnabled ? 'bg-slate-800 text-pink-400' : 'bg-slate-800 text-slate-500'
              }`}
              title={soundEnabled ? 'Som ativado' : 'Som silenciado'}
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>

            <button
              onClick={refreshLists}
              className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition cursor-pointer"
              title="Atualizar lista em tempo real"
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* Glance Stats Bar */}
      <div className="bg-slate-900/60 border-b border-slate-800/80 py-2.5 px-4">
        <div className="max-w-xl mx-auto grid grid-cols-3 gap-2 text-center text-xs">
          <div className="bg-slate-800/70 border border-slate-700/60 rounded-xl py-2 px-1">
            <div className="text-[10px] uppercase font-bold text-slate-400">Confirmados</div>
            <div className="text-base font-black text-white">{totalConfirmedPeople}</div>
          </div>
          <div className="bg-emerald-950/40 border border-emerald-800/60 rounded-xl py-2 px-1">
            <div className="text-[10px] uppercase font-bold text-emerald-400 flex items-center justify-center gap-1">
              <CheckCircle2 size={10} /> Entraram
            </div>
            <div className="text-base font-black text-emerald-300">
              {totalCheckedInPeople} <span className="text-[11px] font-semibold text-emerald-500">({attendanceRate}%)</span>
            </div>
          </div>
          <div className="bg-pink-950/40 border border-pink-800/60 rounded-xl py-2 px-1">
            <div className="text-[10px] uppercase font-bold text-pink-400">Aguardando</div>
            <div className="text-base font-black text-pink-300">{remainingPeople}</div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-xl w-full mx-auto p-4 space-y-4 pb-24">
        {/* Navigation Tabs (Leitor QR / Busca Manual / Histórico) */}
        <div className="grid grid-cols-3 gap-1 bg-slate-900 p-1 rounded-2xl border border-slate-800 text-xs font-bold">
          <button
            onClick={() => setActiveMode('scan')}
            className={`py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeMode === 'scan'
                ? 'bg-pink-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Camera size={15} />
            <span>Câmera QR</span>
          </button>

          <button
            onClick={() => setActiveMode('search')}
            className={`py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeMode === 'search'
                ? 'bg-pink-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Search size={15} />
            <span>Buscar Nome</span>
          </button>

          <button
            onClick={() => setActiveMode('recent')}
            className={`py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeMode === 'recent'
                ? 'bg-pink-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Clock size={15} />
            <span>Entradas ({recentCheckIns.length})</span>
          </button>
        </div>

        {/* MODE: SCANNER */}
        {activeMode === 'scan' && (
          <div className="space-y-3">
            {/* PWA Install Banner */}
            <PWAInstallButton variant="banner" />

            {/* Quick Action Helper Banner */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 flex items-center justify-between gap-3 text-xs shadow-md">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 shrink-0">
                  <Camera size={16} />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-white text-xs">Leitor de QR Code</div>
                  <div className="text-[11px] text-slate-400 truncate">Ao vivo ou tirando foto do código</div>
                </div>
              </div>

              {/* Direct Native Camera Snap Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 bg-pink-600 hover:bg-pink-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center gap-1.5 shrink-0 cursor-pointer"
                title="Tirar foto do QR code usando o aplicativo de câmera do celular"
              >
                <Camera size={13} />
                <span>Tirar Foto</span>
              </button>
            </div>

            {/* Viewfinder Card */}
            <div className="relative bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl min-h-[320px] sm:min-h-[360px]">
              {/* Native System Camera Photo Fallback Input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleScanFromFile}
              />

              {/* Direct HTML5 Video Stream */}
              <video
                ref={videoRef}
                playsInline
                autoPlay
                muted
                className="w-full h-full min-h-[320px] sm:min-h-[360px] object-cover bg-black"
              />

              {/* Overlay Aiming Reticle (Visible when camera is active) */}
              {cameraActive && (
                <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-6">
                  <div className="relative w-56 h-56 border-2 border-pink-500/80 rounded-3xl shadow-[0_0_20px_rgba(236,72,153,0.3)] flex items-center justify-center">
                    {/* Animated Scanning Laser */}
                    <div className="absolute inset-x-2 h-0.5 bg-gradient-to-r from-transparent via-pink-400 to-transparent shadow-[0_0_12px_#ec4899] animate-bounce" />
                    <div className="text-[10px] font-bold text-pink-300/80 bg-slate-950/70 px-2.5 py-1 rounded-full backdrop-blur-xs">
                      Aponte para o QR Code
                    </div>
                  </div>
                </div>
              )}

              {/* Camera Error Message Overlay */}
              {cameraError && (
                <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center p-5 text-center space-y-3 z-20 overflow-y-auto">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <AlertTriangle size={26} />
                  </div>
                  <div className="space-y-1 max-w-sm">
                    <h4 className="text-sm font-bold text-white">Atenção com a Câmera</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">{cameraError}</p>
                    {cameraErrorDetails && (
                      <div className="text-[10px] font-mono text-slate-400 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 mt-1 break-all">
                        {cameraErrorDetails}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1 w-full max-w-xs">
                    <button
                      onClick={() => startCamera()}
                      disabled={cameraStarting}
                      className="flex-1 min-w-[130px] px-4 py-2.5 bg-pink-600 hover:bg-pink-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <RefreshCw size={14} className={cameraStarting ? 'animate-spin' : ''} />
                      <span>{cameraStarting ? 'Iniciando...' : 'Tentar Novamente'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 min-w-[130px] px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Camera size={14} />
                      <span>Tirar Foto com Celular</span>
                    </button>
                  </div>

                  {/* Chrome Permission Tip Accordion */}
                  <div className="w-full max-w-xs pt-1">
                    <button
                      type="button"
                      onClick={() => setShowPermissionHelp(!showPermissionHelp)}
                      className="text-[11px] text-pink-400 hover:text-pink-300 font-semibold flex items-center justify-center gap-1 mx-auto underline cursor-pointer"
                    >
                      <HelpCircle size={13} />
                      <span>{showPermissionHelp ? 'Ocultar instruções do Chrome' : 'Como destravar a câmera no Chrome?'}</span>
                    </button>

                    {showPermissionHelp && (
                      <div className="mt-2 text-left bg-slate-900/95 border border-slate-800 rounded-xl p-3 text-[11px] text-slate-300 space-y-1.5 shadow-inner">
                        <div className="font-bold text-white flex items-center gap-1.5">
                          <Lock size={12} className="text-pink-400" />
                          <span>Passo a passo no Chrome do celular:</span>
                        </div>
                        <ol className="list-decimal list-inside space-y-1.5 text-slate-300 leading-normal">
                          <li>Olhe a barra de endereços no topo do Chrome.</li>
                          <li>Toque no ícone de <strong>ajustes / opções</strong> ao lado de <span className="font-mono text-pink-300 text-[10px]">https://</span>.</li>
                          <li>Toque em <strong>Permissões</strong>.</li>
                          <li>Alterne a chave de <strong>Câmera</strong> para <strong>Permitir</strong>.</li>
                          <li>Depois toque em <strong>Tentar Novamente</strong> acima.</li>
                        </ol>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      onClick={handleToggleFacingMode}
                      className="text-xs text-slate-400 hover:text-slate-200 underline cursor-pointer"
                    >
                      Alternar Câmera
                    </button>
                    <span className="text-slate-600">•</span>
                    <button
                      onClick={() => setActiveMode('search')}
                      className="text-xs text-pink-400 hover:text-pink-300 underline font-semibold cursor-pointer"
                    >
                      Buscar por Nome
                    </button>
                  </div>
                </div>
              )}

              {/* Viewport Control Bar */}
              <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-1.5 pointer-events-auto">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleToggleFacingMode}
                    className="px-3 py-1.5 bg-slate-900/80 hover:bg-slate-900 text-slate-300 text-xs font-bold rounded-xl backdrop-blur-md border border-slate-700/60 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw size={13} />
                    <span>{facingMode === 'environment' ? 'Traseira' : 'Frontal'}</span>
                  </button>

                  {/* Multi-lens switcher if available */}
                  {availableCameras.length > 1 && (
                    <select
                      value={selectedCameraId}
                      onChange={(e) => handleSelectCameraDevice(e.target.value)}
                      className="px-2 py-1.5 bg-slate-900/80 text-slate-300 text-xs font-semibold rounded-xl backdrop-blur-md border border-slate-700/60 focus:outline-none"
                    >
                      {availableCameras.map((cam, idx) => (
                        <option key={cam.id} value={cam.id} className="bg-slate-900 text-white">
                          {cam.label || `Lente ${idx + 1}`}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {/* Photo QR Snap Button */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1.5 bg-slate-900/80 hover:bg-slate-800 text-slate-300 text-xs font-bold rounded-xl backdrop-blur-md border border-slate-700/60 transition flex items-center gap-1 cursor-pointer"
                    title="Tirar foto do QR ou carregar imagem"
                  >
                    <Camera size={13} className="text-pink-400" />
                    <span className="hidden sm:inline">Foto QR</span>
                  </button>

                  <button
                    onClick={handleToggleTorch}
                    className={`px-3 py-1.5 rounded-xl backdrop-blur-md border transition flex items-center gap-1.5 text-xs font-bold cursor-pointer ${
                      torchOn
                        ? 'bg-amber-500/90 text-slate-950 border-amber-400'
                        : 'bg-slate-900/80 text-slate-300 border-slate-700/60'
                    }`}
                  >
                    <Zap size={13} />
                    <span>{torchOn ? 'Ligada' : 'Lanterna'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Manual Code Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const input = form.elements.namedItem('directCode') as HTMLInputElement;
                if (input && input.value) {
                  handleVerifyCode(input.value);
                  input.value = '';
                }
              }}
              className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-2xl p-1.5"
            >
              <div className="relative flex-1">
                <input
                  name="directCode"
                  type="text"
                  placeholder="Digitar código do convite (ex: AB12)..."
                  className="w-full bg-transparent px-3 py-2 text-xs font-mono font-bold text-white placeholder-slate-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Localizar
              </button>
            </form>
          </div>
        )}

        {/* MODE: SEARCH */}
        {activeMode === 'search' && (
          <div className="space-y-3">
            {/* Search Input */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search size={16} />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                placeholder="Buscar por nome do responsável, família ou código..."
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-10 pr-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-pink-500 transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-white cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Search Result List */}
            <div className="space-y-2">
              {searching ? (
                <div className="text-center py-8 text-xs text-slate-500 font-semibold">
                  Pesquisando lista de convidados...
                </div>
              ) : searchResults.length === 0 ? (
                <div className="text-center py-10 bg-slate-900/50 rounded-2xl border border-slate-800/80 p-6 space-y-2">
                  <UserX size={32} className="mx-auto text-slate-600" />
                  <p className="text-xs font-bold text-slate-400">Nenhum convidado encontrado</p>
                  <p className="text-[11px] text-slate-500">
                    Tente digitar parte do primeiro nome ou o código do convite.
                  </p>
                </div>
              ) : (
                searchResults.map((inv) => {
                  const resp = inv.responsibleName || inv.managerName || 'Sem nome';
                  const fam = inv.familyOrGroup || inv.condoName;
                  const isEntered = inv.status === 'checked_in';
                  const isNotConfirmed = inv.status !== 'confirmed' && inv.status !== 'checked_in';
                  const count = inv.adultsCount !== undefined ? inv.adultsCount + (inv.childrenCount || 0) : (inv.participantCount || 1);

                  return (
                    <div
                      key={inv.id}
                      onClick={() => handleVerifyCode(inv.checkInCode || inv.code)}
                      className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-3 active:scale-[0.99] ${
                        isEntered
                          ? 'bg-purple-950/30 border-purple-800/60 hover:border-purple-600'
                          : isNotConfirmed
                          ? 'bg-slate-900/40 border-slate-800 hover:border-slate-700 opacity-70'
                          : 'bg-slate-900 border-slate-800 hover:border-pink-500/60'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-sm text-white truncate">{resp}</span>
                          <span className="font-mono text-[10px] text-pink-400 bg-pink-950/60 border border-pink-900/80 px-1.5 py-0.5 rounded-md">
                            #{inv.code}
                          </span>
                        </div>

                        {fam && fam !== resp && (
                          <div className="text-xs text-slate-400 truncate">{fam}</div>
                        )}

                        <div className="text-[11px] text-slate-500 flex items-center gap-2 pt-0.5">
                          <span>{count} {count === 1 ? 'pessoa' : 'pessoas'}</span>
                          {inv.guestsNames && (
                            <>
                              <span>•</span>
                              <span className="truncate max-w-[180px]">{inv.guestsNames}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center gap-2">
                        {isEntered ? (
                          <div className="text-right">
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-400 bg-purple-950 px-2 py-1 rounded-lg border border-purple-800">
                              <CheckCircle2 size={12} /> Presente
                            </span>
                            {inv.checkedInAt && (
                              <div className="text-[10px] text-slate-500 mt-0.5">
                                {new Date(inv.checkedInAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                              </div>
                            )}
                          </div>
                        ) : isNotConfirmed ? (
                          <span className="text-[11px] font-semibold text-slate-400 bg-slate-800 px-2 py-1 rounded-lg">
                            Não confirmado
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-1 rounded-lg border border-emerald-800">
                            Confirmado
                          </span>
                        )}
                        <ChevronRight size={16} className="text-slate-500" />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* MODE: RECENT CHECK-INS */}
        {activeMode === 'recent' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400 font-bold px-1">
              <span>Últimas Entradas Registradas</span>
              <span>{recentCheckIns.length} convidados</span>
            </div>

            {recentCheckIns.length === 0 ? (
              <div className="text-center py-12 bg-slate-900/50 rounded-2xl border border-slate-800/80 p-6 space-y-2">
                <Clock size={32} className="mx-auto text-slate-600" />
                <p className="text-xs font-bold text-slate-400">Nenhum check-in realizado ainda</p>
                <p className="text-[11px] text-slate-500">
                  Os convidados que entrarem aparecerão aqui em tempo real.
                </p>
              </div>
            ) : (
              recentCheckIns.map((inv) => {
                const resp = inv.responsibleName || inv.managerName || 'Responsável';
                const time = inv.checkedInAt
                  ? new Date(inv.checkedInAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
                  : '--:--';
                const count = inv.checkedInCount || inv.participantCount || 1;

                return (
                  <div
                    key={inv.id}
                    className="p-3.5 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white truncate">{resp}</span>
                        <span className="text-xs text-purple-400 font-bold bg-purple-950/80 border border-purple-800 px-2 py-0.5 rounded-md">
                          {count} {count === 1 ? 'presente' : 'presentes'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-2">
                        <Clock size={12} className="text-slate-500" />
                        <span>Entrada às {time}</span>
                        {inv.checkedInBy && <span>• {inv.checkedInBy}</span>}
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <button
                        onClick={() => handleUndoAttendance(inv.id)}
                        className="px-2.5 py-1.5 text-xs text-rose-400 hover:text-rose-300 bg-rose-950/40 hover:bg-rose-950/80 border border-rose-900/60 rounded-xl font-bold transition flex items-center gap-1 cursor-pointer"
                        title="Desfazer check-in caso tenha sido marcado por engano"
                      >
                        <RotateCcw size={12} />
                        <span>Desfazer</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>

      {/* ------------------------------------------------------------- */}
      {/* CHECK-IN VERIFICATION SHEET / MODAL                            */}
      {/* ------------------------------------------------------------- */}
      {verifyResult && verifyResult.invitation && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col justify-end sm:justify-center p-0 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border-t sm:border border-slate-800 rounded-t-3xl sm:rounded-3xl max-w-lg w-full mx-auto max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                    verifyResult.isAlreadyCheckedIn
                      ? 'bg-amber-950 text-amber-400 border border-amber-800'
                      : !verifyResult.isConfirmed
                      ? 'bg-rose-950 text-rose-400 border border-rose-800'
                      : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  }`}
                >
                  {verifyResult.isAlreadyCheckedIn ? (
                    <AlertTriangle size={20} />
                  ) : !verifyResult.isConfirmed ? (
                    <XCircle size={20} />
                  ) : (
                    <UserCheck size={20} />
                  )}
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-black text-white truncate">
                    {verifyResult.invitation.responsibleName || verifyResult.invitation.managerName}
                  </h2>
                  <p className="text-xs text-slate-400 truncate">
                    {verifyResult.invitation.familyOrGroup || verifyResult.invitation.condoName || 'Família Convidada'} • #{verifyResult.invitation.code}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setVerifyResult(null);
                  if (activeMode === 'scan') startCamera();
                }}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
              {/* Status Banner */}
              {verifyResult.isAlreadyCheckedIn ? (
                <div className="p-3.5 bg-amber-950/60 border border-amber-700/80 rounded-2xl text-amber-200 text-xs font-semibold space-y-1">
                  <div className="flex items-center gap-1.5 font-black text-amber-300 text-sm">
                    <AlertTriangle size={16} className="shrink-0" />
                    <span>Atenção: Entrada já registrada!</span>
                  </div>
                  <p>
                    {verifyResult.warning ||
                      `Este convite já teve entrada confirmada às ${
                        verifyResult.checkedInAt
                          ? new Date(verifyResult.checkedInAt).toLocaleTimeString('pt-BR')
                          : ''
                      }.`}
                  </p>
                </div>
              ) : !verifyResult.isConfirmed ? (
                <div className="p-3.5 bg-rose-950/60 border border-rose-800 rounded-2xl text-rose-200 text-xs font-semibold space-y-1">
                  <div className="flex items-center gap-1.5 font-black text-rose-300 text-sm">
                    <XCircle size={16} className="shrink-0" />
                    <span>Atenção: Convite Não Confirmado</span>
                  </div>
                  <p>
                    {verifyResult.isDeclined
                      ? 'O convidado marcou no formulário que não comparecerá à festa.'
                      : 'Este convite ainda não foi confirmado pelos responsáveis.'}
                  </p>
                </div>
              ) : (
                <div className="p-3.5 bg-emerald-950/60 border border-emerald-800/80 rounded-2xl text-emerald-200 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
                  <span>Confirmação válida! Selecione abaixo quem está presente.</span>
                </div>
              )}

              {/* Special Needs Alert */}
              {verifyResult.invitation.specialNeeds && (
                <div className="p-3 bg-pink-950/40 border border-pink-900/80 rounded-xl text-xs text-pink-300">
                  <span className="font-bold">Restrição alimentar / Observação:</span>{' '}
                  {verifyResult.invitation.specialNeeds}
                </div>
              )}

              {/* Guest Attendance Checklist */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <span>Lista de Convidados ({selectedCount} de {totalAttendeesCount} presentes)</span>
                  <div className="flex items-center gap-2 text-pink-400 text-[11px]">
                    <button
                      type="button"
                      onClick={() => handleSelectAll(true)}
                      className="hover:underline cursor-pointer"
                    >
                      Marcar todos
                    </button>
                    <span>|</span>
                    <button
                      type="button"
                      onClick={() => handleSelectAll(false)}
                      className="hover:underline cursor-pointer"
                    >
                      Desmarcar
                    </button>
                  </div>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {verifyResult.attendees && verifyResult.attendees.length > 0 ? (
                    verifyResult.attendees.map((att) => {
                      const isChecked = !!selectedAttendees[att.id];

                      return (
                        <label
                          key={att.id}
                          className={`flex items-center justify-between p-3 rounded-2xl border transition cursor-pointer select-none ${
                            isChecked
                              ? 'bg-pink-950/30 border-pink-700/80 text-white'
                              : 'bg-slate-800/40 border-slate-700 text-slate-400'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleAttendee(att.id)}
                              className="w-5 h-5 rounded-lg text-pink-600 bg-slate-900 border-slate-700 focus:ring-pink-500 cursor-pointer shrink-0"
                            />
                            <div className="min-w-0">
                              <span className="font-bold text-xs sm:text-sm truncate block">
                                {att.name}
                              </span>
                              {att.age && (
                                <span className="text-[10px] text-pink-400 font-medium">
                                  {att.age}
                                </span>
                              )}
                            </div>
                          </div>

                          {att.isResponsible && (
                            <span className="text-[10px] font-bold text-pink-400 bg-pink-950/80 border border-pink-900 px-2 py-0.5 rounded-full shrink-0">
                              Responsável
                            </span>
                          )}
                        </label>
                      );
                    })
                  ) : (
                    <div className="p-3 text-xs text-slate-400 bg-slate-800/40 rounded-xl">
                      {verifyResult.invitation.responsibleName || 'Responsável'} (1 pessoa)
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer Action Buttons */}
            <div className="p-4 sm:p-5 border-t border-slate-800 bg-slate-900/90 space-y-2 shrink-0">
              <button
                type="button"
                onClick={handleConfirmAttendance}
                disabled={submittingCheckIn || selectedCount === 0}
                className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 active:scale-[0.99] text-white text-sm font-black rounded-2xl transition shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 size={18} />
                <span>
                  {verifyResult.isAlreadyCheckedIn
                    ? `Salvar Presença (${selectedCount} presentes)`
                    : `Confirmar Entrada (${selectedCount} presentes)`}
                </span>
              </button>

              <div className="flex items-center gap-2">
                {verifyResult.isAlreadyCheckedIn && (
                  <button
                    type="button"
                    onClick={() => handleUndoAttendance(verifyResult.invitation!.id)}
                    disabled={submittingCheckIn}
                    className="flex-1 py-2.5 bg-rose-950/60 hover:bg-rose-950 border border-rose-800 text-rose-300 text-xs font-bold rounded-xl transition cursor-pointer"
                  >
                    Desfazer Entrada
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setVerifyResult(null);
                    if (activeMode === 'scan') startCamera();
                  }}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Voltar ao Leitor
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

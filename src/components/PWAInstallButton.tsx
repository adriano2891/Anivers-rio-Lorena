import React, { useState } from 'react';
import { Download, Smartphone, Share2, PlusSquare, X, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '../lib/usePWAInstall';

interface Props {
  variant?: 'button' | 'banner' | 'compact';
  className?: string;
}

export const PWAInstallButton: React.FC<Props> = ({ variant = 'button', className = '' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  // If already installed or dismissed as banner, don't show
  if (isInstalled || dismissed) {
    return null;
  }

  // Not installable and not iOS
  if (!isInstallable && !isIOS) {
    return null;
  }

  // COMPACT VARIANT (for Header bar)
  if (variant === 'compact') {
    if (isInstallable) {
      return (
        <button
          onClick={install}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold shadow-sm transition active:scale-95 cursor-pointer ${className}`}
          title="Instalar App de Check-in no Celular"
        >
          <Download size={14} className="animate-bounce" />
          <span>Instalar App</span>
        </button>
      );
    }

    if (isIOS) {
      return (
        <>
          <button
            onClick={() => setShowIOSGuide(true)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-pink-300 text-xs font-bold border border-pink-500/30 transition cursor-pointer ${className}`}
            title="Instalar App no iPhone"
          >
            <Smartphone size={13} />
            <span>Instalar</span>
          </button>

          {showIOSGuide && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
              <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-700 p-6 shadow-2xl text-slate-100 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-pink-400 font-bold text-sm">
                    <Smartphone size={18} />
                    <span>Instalar no iPhone / iPad</span>
                  </div>
                  <button
                    onClick={() => setShowIOSGuide(false)}
                    className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Tenha o leitor de Check-in em tela cheia como um aplicativo no seu iPhone:
                </p>

                <div className="bg-slate-950/80 rounded-2xl p-4 border border-slate-800 space-y-3 text-xs">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-pink-500/20 text-pink-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Share2 size={13} />
                    </div>
                    <div>
                      <strong>1.</strong> No Safari, toque no botão <strong>Compartilhar</strong> (ícone de quadrado com seta para cima na barra inferior).
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <PlusSquare size={13} />
                    </div>
                    <div>
                      <strong>2.</strong> Role a lista para baixo e toque em <strong>"Adicionar à Tela de Início"</strong>.
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 size={13} />
                    </div>
                    <div>
                      <strong>3.</strong> Toque em <strong>Adicionar</strong> no canto superior direito.
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="w-full py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold transition cursor-pointer"
                >
                  Entendi
                </button>
              </div>
            </div>
          )}
        </>
      );
    }
  }

  // BANNER VARIANT (for Check-in top of view)
  if (variant === 'banner') {
    return (
      <>
        <div className={`relative bg-gradient-to-r from-pink-950/60 via-slate-900 to-slate-900 border border-pink-500/40 rounded-2xl p-3.5 shadow-lg flex items-center justify-between gap-3 ${className}`}>
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-600 to-rose-700 flex items-center justify-center text-white shadow-md shrink-0">
              <Smartphone size={20} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <span>Instalar App do Check-in</span>
                <span className="text-[10px] bg-pink-500/30 text-pink-300 font-semibold px-1.5 py-0.5 rounded-md">PWA</span>
              </div>
              <p className="text-[11px] text-slate-300 truncate">
                Abra direto na recepção sem barra de navegador
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isInstallable ? (
              <button
                onClick={install}
                className="px-3 py-1.5 bg-pink-600 hover:bg-pink-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer"
              >
                <Download size={13} />
                <span>Instalar</span>
              </button>
            ) : isIOS ? (
              <button
                onClick={() => setShowIOSGuide(true)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-pink-300 text-xs font-bold rounded-xl border border-pink-500/40 transition cursor-pointer"
              >
                Como Instalar
              </button>
            ) : null}

            <button
              onClick={() => setDismissed(true)}
              className="w-7 h-7 rounded-lg text-slate-500 hover:text-slate-300 flex items-center justify-center transition cursor-pointer"
              title="Dispensar aviso"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
            <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-700 p-6 shadow-2xl text-slate-100 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-pink-400 font-bold text-sm">
                  <Smartphone size={18} />
                  <span>Instalar no iPhone / iPad</span>
                </div>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Adicione o leitor de Check-in à tela inicial do seu iPhone para funcionar em tela cheia:
              </p>

              <div className="bg-slate-950/80 rounded-2xl p-4 border border-slate-800 space-y-3 text-xs">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-pink-500/20 text-pink-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Share2 size={13} />
                  </div>
                  <div>
                    <strong>1.</strong> No Safari, toque no botão <strong>Compartilhar</strong> (ícone de quadrado com seta para cima).
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <PlusSquare size={13} />
                  </div>
                  <div>
                    <strong>2.</strong> Role para baixo e selecione <strong>"Adicionar à Tela de Início"</strong>.
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 size={13} />
                  </div>
                  <div>
                    <strong>3.</strong> Confirme tocando em <strong>Adicionar</strong> no topo.
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold transition cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  // STANDARD BUTTON VARIANT
  return (
    <>
      <button
        onClick={isInstallable ? install : () => setShowIOSGuide(true)}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 active:scale-95 text-white text-xs font-bold shadow-md transition cursor-pointer ${className}`}
      >
        <Download size={15} />
        <span>Instalar App no Celular</span>
      </button>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-700 p-6 shadow-2xl text-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-pink-400 font-bold text-sm">
                <Smartphone size={18} />
                <span>Instalar no iPhone / iPad</span>
              </div>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Adicione o leitor de Check-in à tela inicial do seu iPhone:
            </p>

            <div className="bg-slate-950/80 rounded-2xl p-4 border border-slate-800 space-y-3 text-xs">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-lg bg-pink-500/20 text-pink-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Share2 size={13} />
                </div>
                <div>
                  <strong>1.</strong> Toque no botão <strong>Compartilhar</strong> na barra do Safari.
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <PlusSquare size={13} />
                </div>
                <div>
                  <strong>2.</strong> Selecione <strong>"Adicionar à Tela de Início"</strong>.
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 size={13} />
                </div>
                <div>
                  <strong>3.</strong> Toque em <strong>Adicionar</strong>.
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold transition cursor-pointer"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
};

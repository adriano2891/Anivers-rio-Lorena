import React, { useState } from 'react';
import {
  FileDown,
  Printer,
  Copy,
  Check,
  Sparkles,
  Video,
  Layers,
  ArrowLeft,
  Share2,
  ExternalLink,
  Smartphone,
  QrCode,
  ShieldCheck,
  ChevronRight,
  Info
} from 'lucide-react';
import {
  MARKETING_SCENES,
  GOOGLE_FLOW_CONSOLIDATED_PROMPT,
  generateMarketingScriptPdf,
  SceneData
} from '../lib/marketingScriptPdf';

interface Props {
  onBackToApp?: () => void;
  onNavigateToAdmin?: () => void;
  onNavigateToCheckIn?: () => void;
}

export const MarketingScriptView: React.FC<Props> = ({
  onBackToApp,
  onNavigateToAdmin,
  onNavigateToCheckIn
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleDownloadPdf = () => {
    setIsGeneratingPdf(true);
    try {
      generateMarketingScriptPdf();
    } catch (err) {
      console.error('Erro ao gerar PDF:', err);
    } finally {
      setTimeout(() => setIsGeneratingPdf(false), 800);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500 selection:text-slate-950 pb-20 print:bg-white print:text-slate-900 print:pb-0">
      {/* Top Floating Action Bar (Hidden in Print) */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/80 border-b border-slate-800 px-4 py-3 print:hidden">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {onBackToApp && (
              <button
                onClick={onBackToApp}
                className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                title="Voltar ao Convite"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  <Sparkles className="w-3 h-3 mr-1" />
                  PDF & Roteiro
                </span>
                <span className="text-xs text-slate-400">Vídeo Marketing 60s</span>
              </div>
              <h1 className="text-sm sm:text-base font-bold text-white tracking-tight">
                Roteiro & Prompts de IA para Apresentação
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-medium transition-colors border border-slate-700"
              title="Imprimir ou Salvar via Navegador"
            >
              <Printer className="w-4 h-4 text-slate-400" />
              <span>Imprimir</span>
            </button>

            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-amber-500/20 hover:shadow-amber-500/30 transition-all active:scale-95 disabled:opacity-50"
            >
              <FileDown className="w-4 h-4" />
              <span>{isGeneratingPdf ? 'Gerando...' : 'Salvar em PDF'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 print:px-0 print:pt-0 print:max-w-none">
        {/* Printable Document Paper Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-10 space-y-10 print:bg-white print:border-none print:shadow-none print:p-0 print:text-slate-900">
          {/* Header Banner */}
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-800 p-6 sm:p-8 text-center sm:text-left print:bg-slate-100 print:border print:border-slate-300">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-semibold print:text-amber-800 print:bg-amber-100">
                  <Video className="w-3.5 h-3.5" />
                  Roteiro Oficial de Vídeo Comercial (1 Minuto)
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight print:text-slate-900">
                  Convite em Vídeo Digital Interativo com IA
                </h2>
                <p className="text-sm sm:text-base text-slate-300 max-w-2xl print:text-slate-700">
                  Apresentação cinematográfica com quebra de objeção: <strong className="text-amber-300 print:text-amber-700">sem gravação de vídeo</strong>, tecnologia de clone de imagem e voz para casamentos, aniversários, 15 anos e eventos corporativos.
                </p>
              </div>

              <div className="shrink-0 flex flex-col items-center sm:items-end gap-2 print:hidden">
                <button
                  onClick={handleDownloadPdf}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-md transition-all active:scale-95"
                >
                  <FileDown className="w-4 h-4" />
                  Baixar Documento em PDF
                </button>
                <span className="text-xs text-slate-400">PDF pronto para envio ou impressão</span>
              </div>
            </div>

            {/* Quick Specs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-800/80 print:border-slate-300 text-xs">
              <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 print:bg-white print:border-slate-300">
                <span className="block text-slate-400 font-medium">DURAÇÃO</span>
                <span className="text-sm font-bold text-white print:text-slate-900">60 Segundos</span>
              </div>
              <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 print:bg-white print:border-slate-300">
                <span className="block text-slate-400 font-medium">FORMATO</span>
                <span className="text-sm font-bold text-white print:text-slate-900">16:9 ou 9:16 (Reels)</span>
              </div>
              <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 print:bg-white print:border-slate-300">
                <span className="block text-slate-400 font-medium">TECNOLOGIA</span>
                <span className="text-sm font-bold text-white print:text-slate-900">Clone IA (Voz & Avatar)</span>
              </div>
              <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 print:bg-white print:border-slate-300">
                <span className="block text-slate-400 font-medium">GRAVAÇÃO</span>
                <span className="text-sm font-bold text-emerald-400 print:text-emerald-700">100% Sem Câmeras</span>
              </div>
            </div>
          </div>

          {/* Section 1: Strategic Hook */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2 print:border-slate-300">
              <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs">
                1
              </span>
              <h3 className="text-lg font-bold text-white tracking-tight print:text-slate-900">
                Estratégia de Posicionamento & Quebra de Objeções
              </h3>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed print:text-slate-700">
              O maior medo dos clientes é <strong>ter que gravar vídeos</strong>, falar em frente a câmeras ou não ter boa oratória. A mensagem central deste vídeo quebra essa barreira nos primeiros segundos: <em>basta uma simples foto e o texto</em> para que a inteligência artificial crie um anfitrião virtual realista, com voz natural e presença de alto padrão.
            </p>
          </div>

          {/* Section 2: Storyboard Scene-by-Scene */}
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 print:border-slate-300">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs">
                  2
                </span>
                <h3 className="text-lg font-bold text-white tracking-tight print:text-slate-900">
                  Storyboard Cena a Cena (60 Segundos)
                </h3>
              </div>
              <span className="text-xs text-slate-400 print:text-slate-600">5 Cenas Sincronizadas</span>
            </div>

            <div className="space-y-6">
              {MARKETING_SCENES.map((scene) => (
                <div
                  key={scene.number}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 overflow-hidden shadow-md print:bg-white print:border-slate-300 print:shadow-none print:break-inside-avoid"
                >
                  {/* Scene Header */}
                  <div className="px-4 py-2.5 bg-slate-800/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 print:bg-slate-100 print:border-slate-300">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-xs font-black">
                        CENA {scene.number}
                      </span>
                      <span className="text-xs font-mono font-semibold text-amber-300 print:text-amber-800">
                        [{scene.timecode}]
                      </span>
                      <span className="text-sm font-bold text-white print:text-slate-900">
                        {scene.title}
                      </span>
                    </div>
                  </div>

                  {/* Scene Body */}
                  <div className="p-4 sm:p-5 space-y-4">
                    {/* Visual Description */}
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Ação Visual / Enquadramento:
                      </span>
                      <p className="text-sm text-slate-200 print:text-slate-800">
                        {scene.visualDescription}
                      </p>
                    </div>

                    {/* Audio Voiceover */}
                    <div className="p-3 rounded-lg bg-amber-500/10 border-l-4 border-amber-500 text-amber-100 print:bg-amber-50 print:text-amber-950 print:border-amber-600">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-400 print:text-amber-800 block mb-1">
                        🎙️ Locução (Áudio Falado):
                      </span>
                      <p className="text-sm font-medium italic">
                        {scene.voiceover}
                      </p>
                    </div>

                    {/* Visual Direction Notes */}
                    <div className="text-xs text-slate-400 print:text-slate-600">
                      <strong>Direção:</strong> {scene.visualDirection}
                    </div>

                    {/* Prompts for AI Generators */}
                    <div className="space-y-2 pt-2 border-t border-slate-800/80 print:border-slate-200">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                          Prompt para Gerar a Imagem (Inglês - Midjourney / Flux / Google Flow):
                        </span>
                        <button
                          onClick={() => handleCopy(scene.promptEN, `prompt-en-${scene.number}`)}
                          className="inline-flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300 font-medium px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 transition-colors print:hidden"
                        >
                          {copiedId === `prompt-en-${scene.number}` ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-emerald-400">Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copiar Prompt</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 font-mono text-xs text-slate-300 break-words print:bg-slate-50 print:border-slate-200 print:text-slate-800">
                        {scene.promptEN}
                      </div>

                      <details className="text-xs text-slate-400 print:hidden">
                        <summary className="cursor-pointer hover:text-slate-300 transition-colors py-1">
                          Ver versão do prompt em Português
                        </summary>
                        <div className="mt-1 p-2 rounded bg-slate-900/60 border border-slate-800/60 font-sans text-xs text-slate-300">
                          {scene.promptPT}
                        </div>
                      </details>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Master Consolidated Prompt for Google Flow */}
          <div className="space-y-3 print:break-inside-avoid">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 print:border-slate-300">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs">
                  3
                </span>
                <h3 className="text-lg font-bold text-white tracking-tight print:text-slate-900">
                  Prompt Master para Google Flow / Google Vids
                </h3>
              </div>

              <button
                onClick={() => handleCopy(GOOGLE_FLOW_CONSOLIDATED_PROMPT, 'master-flow')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-semibold border border-amber-500/30 transition-colors print:hidden"
              >
                {copiedId === 'master-flow' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Prompt Master Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar Prompt Master</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 print:text-slate-700">
              Copie e cole este bloco completo diretamente no <strong>Google Flow</strong> ou <strong>Google Vids</strong> para gerar o roteiro e a montagem automatizada:
            </p>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-200 leading-relaxed whitespace-pre-line print:bg-slate-50 print:border-slate-300 print:text-slate-900">
              {GOOGLE_FLOW_CONSOLIDATED_PROMPT}
            </div>
          </div>

          {/* Section 4: Performance & Conversion Tips */}
          <div className="space-y-3 print:break-inside-avoid">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2 print:border-slate-300">
              <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs">
                4
              </span>
              <h3 className="text-lg font-bold text-white tracking-tight print:text-slate-900">
                Dicas de Conversão & Tráfego Pago
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 print:bg-slate-50 print:border-slate-300 space-y-1">
                <span className="font-bold text-amber-400 print:text-amber-800 block">
                  🎣 Gancho dos Primeiros 3 Segundos
                </span>
                <p className="text-slate-300 print:text-slate-700">
                  Comece imediatamente com a quebra de padrão: <em>"Você ainda entrega papel que vai pro lixo?"</em>. Isso aumenta em até 3x a taxa de retenção nos anúncios do Instagram e TikTok.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 print:bg-slate-50 print:border-slate-300 space-y-1">
                <span className="font-bold text-amber-400 print:text-amber-800 block">
                  🎯 Demonstração Interativa na Prática
                </span>
                <p className="text-slate-300 print:text-slate-700">
                  Insira um link na bio que abre o modelo real interativo. Quando o cliente toca nos botões e vê o vídeo funcionando, a taxa de fechamento dispara.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 print:bg-slate-50 print:border-slate-300 space-y-1">
                <span className="font-bold text-amber-400 print:text-amber-800 block">
                  💎 Efeito VIP com Check-in QR Code
                </span>
                <p className="text-slate-300 print:text-slate-700">
                  Ressalte a segurança e a recepção VIP com leitura de QR Code. Isso conquista noivos e anfitriões que desejam controle e exclusividade no grande dia.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 print:bg-slate-50 print:border-slate-300 space-y-1">
                <span className="font-bold text-amber-400 print:text-amber-800 block">
                  🎁 Oferta Irresistível
                </span>
                <p className="text-slate-300 print:text-slate-700">
                  Ofereça: <em>"Envie uma foto sua no WhatsApp e receba uma prévia gratuita do seu convite falado em até 10 minutos"</em>.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Action Footer (Hidden in print) */}
          <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
            <div className="flex items-center gap-3">
              {onNavigateToAdmin && (
                <button
                  onClick={onNavigateToAdmin}
                  className="text-xs text-slate-400 hover:text-slate-200 underline transition-colors"
                >
                  Ir para Painel Administrativo
                </button>
              )}
              {onNavigateToCheckIn && (
                <button
                  onClick={onNavigateToCheckIn}
                  className="text-xs text-slate-400 hover:text-slate-200 underline transition-colors"
                >
                  Ir para Recepção / Check-in
                </button>
              )}
            </div>

            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/20 transition-all active:scale-95 disabled:opacity-50"
            >
              <FileDown className="w-5 h-5" />
              <span>{isGeneratingPdf ? 'Gerando Arquivo PDF...' : 'Baixar Roteiro Completo em PDF'}</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

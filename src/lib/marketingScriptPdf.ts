import { jsPDF } from 'jspdf';

export interface SceneData {
  number: number;
  timecode: string;
  title: string;
  visualDescription: string;
  voiceover: string;
  promptPT: string;
  promptEN: string;
  visualDirection: string;
}

export const MARKETING_SCENES: SceneData[] = [
  {
    number: 1,
    timecode: '0:00 - 0:10 (10s)',
    title: 'O Passado: O Velho Modo Esquecido',
    visualDescription:
      'Close-up dramático de convites tradicionais de papel amassados, esquecidos sobre uma mesa ao lado de correspondências, ou um PDF estático ignorado no WhatsApp sem interação.',
    voiceover:
      '"Você ainda convida as pessoas mais importantes da sua vida com um papel que vai para o lixo... ou com um PDF estático que ninguém lê?"',
    promptPT:
      'Foto cinematográfica em close-up de convites de papel tradicionais amassados e panfletos impressos genéricos jogados e esquecidos em uma mesa de centro de madeira, iluminação dramática e melancólica, foco seletivo com fundo desfocado, fotorrealista 8k.',
    promptEN:
      'Cinematic close-up shot of old traditional crumpled paper invitations and outdated printed party flyers tossed forgotten on a wooden coffee table alongside junk mail, moody dramatic low-key lighting, shallow depth of field, representing dull and forgotten classic paper invites, photorealistic 8k, cinematic film look --ar 16:9',
    visualDirection:
      'Iluminação sombria, tons dessaturados (preto e branco suave), transição rápida de quebra de padrão.',
  },
  {
    number: 2,
    timecode: '0:10 - 0:25 (15s)',
    title: 'O Futuro: Convite em Vídeo Interativo',
    visualDescription:
      'Transição luminosa e sofisticada. Um smartphone topo de linha exibe o convite em vídeo interativo em tela cheia com anfitrião realista sorrindo, falando e botões reluzentes de RSVP, Mapa e Calendário.',
    voiceover:
      '"Conheça a nova era dos eventos: o Convite em Vídeo Digital Interativo. Seu anfitrião ganha vida na tela do celular, fala diretamente com o convidado e reúne confirmação de presença, localização e fotos em um só clique."',
    promptPT:
      'Um smartphone topo de linha moderno e elegante segurado delicadamente em mãos femininas bem cuidadas, exibindo um convite interativo em vídeo de luxo em tela cheia com anfitriã digital carismática e elegante sorrindo e falando em vídeo ultra HD, com botões dourados interativos de RSVP, Mapa e Calendário, fundo com luzes bokeh quentes, fotorrealista 8k.',
    promptEN:
      'A sleek premium flagship smartphone held gracefully in hand displaying an ultra-luxurious interactive video invitation. On the bezel-less phone screen, a charismatic elegant digital host is smiling and speaking in high definition video, with interactive glowing buttons below reading RSVP, Location and Add to Calendar. Luxurious warm bokeh background with soft golden celebration lights, crisp photorealistic 8k commercial quality --ar 16:9',
    visualDirection:
      'Cores vibrantes, dourado, brilho elegante e sensação de inovação imediata.',
  },
  {
    number: 3,
    timecode: '0:25 - 0:40 (15s)',
    title: 'A Mágica: Clone de Imagem e Voz (Sem Gravar)',
    visualDescription:
      'Visualização futurista e sofisticada. Uma única foto de estúdio sobre um tablet de vidro ganhando vida e movimento labial perfeito com ondas sonoras de IA e partículas douradas brilhantes.',
    voiceover:
      '"E o mais impressionante: você não precisa gravar nada! Com a nossa tecnologia avançada de clone de imagem e voz, transformamos qualquer foto sua em uma apresentação perfeita, natural e inesquecível."',
    promptPT:
      'Conceito visual moderno e sofisticado de tecnologia de clonagem de IA. Uma fotografia de estúdio em um tablet de vidro futurista transformando-se suavemente em um clone humano digital 3D hiper-realista que ganha vida e fala, cercado por elegantes ondas sonoras douradas de áudio e partículas luminosas em estúdio criativo clean, fotorrealismo 8k.',
    promptEN:
      'Futuristic and clean visualization of AI avatar and voice clone technology. A still portrait photograph on a luminous glass tablet smoothly transitioning into a speaking photorealistic digital human clone, surrounded by elegant golden audio soundwaves and delicate luminous neural data streams, sleek creative studio background, 8k resolution, cinematic commercial aesthetic, hyper-detailed --ar 16:9',
    visualDirection:
      'Quebra de objeção chave: destacar o texto "Sem câmeras, sem timidez, sem complicação".',
  },
  {
    number: 4,
    timecode: '0:40 - 0:50 (10s)',
    title: 'Versatilidade: Qualquer Tipo de Celebração',
    visualDescription:
      'Composição panorâmica ou cortes rápidos sincronizados com a batida: Casamento elegante com taças de champanhe, Aniversário moderno com iluminação festiva, e Encontro Corporativo executivo.',
    voiceover:
      '"Perfeito para casamentos emocionantes, festas de 15 anos, aniversários memoráveis ou encontros corporativos de alto padrão. Um formato versátil que valoriza o seu evento desde o primeiro segundo."',
    promptPT:
      'Composição cinematográfica panorâmica elegante mostrando três celebrações especiais: casamento de luxo com flores e champanhe, festa de aniversário moderna com luzes douradas, e evento executivo corporativo moderno. Atmosfera festiva e premium, golden hour, 8k.',
    promptEN:
      'A luxurious cinematic panoramic showcase of multiple special occasions: a romantic upscale wedding banquet with fairy lights and champagne flutes, an elegant birthday celebration with warm joyful lights and stylish decor, and a high-end corporate gala. Sophisticated festive atmosphere, cinematic golden hour lighting, hyperrealistic 8k --ar 16:9',
    visualDirection:
      'Ritmo ágil, dinamismo e apelo visual para múltiplos públicos e datas comemorativas.',
  },
  {
    number: 5,
    timecode: '0:50 - 1:00 (10s)',
    title: 'Recepção VIP com QR Code & Chamada Final',
    visualDescription:
      'Convidado chegando a um evento noturno deslumbrante, mostrando o passe digital VIP com QR Code no smartphone, sendo escaneado em 1 segundo pela recepção com tapete vermelho.',
    voiceover:
      '"E no grande dia: recepção VIP com check-in rápido por QR Code e lista inteligente em tempo real. Surpreenda seus convidados. Peça sua demonstração gratuita agora mesmo!"',
    promptPT:
      'Convidado elegante e sorridente na entrada iluminada de um evento noturno exclusivo, apresentando um smartphone com o passe digital VIP com QR Code na tela sendo lido instantaneamente na recepção, tapete vermelho e luzes festivas ao fundo, fotorrealista 8k.',
    promptEN:
      'A chic, happy guest at the grand illuminated entrance of a luxury evening event, holding up a smartphone displaying a glowing VIP QR code digital badge, being smoothly scanned at the reception desk by a smiling hostess, red carpet and warm ambient party bokeh in the background, 8k photorealistic cinematic scene --ar 16:9',
    visualDirection:
      'Fechamento com logotipo, botão de ação ("Toque em Saiba Mais / Link na Bio") e sensação de exclusividade.',
  },
];

export const GOOGLE_FLOW_CONSOLIDATED_PROMPT = `Crie um vídeo comercial cinematográfico de 60 segundos com o tema: "A Revolução do Convite de Eventos - Do Papel ao Vídeo Digital com Clone de Voz e IA".
Estilo visual: Sofisticado, elegante, moderno, padrão comercial de luxo (Apple / Netflix).
Público-alvo: Pessoas planejando casamentos, aniversários, formaturas, 15 anos e eventos corporativos.
Destaque principal: O anfitrião NÃO precisa gravar vídeo; usamos tecnologia proprietária de clonagem hiper-realista de imagem e voz para gerar o anfitrião digital personalizado com fala, música e interatividade.
Inclui:
- Cena 1 (0:00-0:10): Contraste com convites de papel esquecidos e PDFs estáticos ignorados.
- Cena 2 (0:10-0:25): Revelação do smartphone exibindo o convite interativo em vídeo com botões de RSVP e mapa.
- Cena 3 (0:25-0:40): A mágica da tecnologia de clone de imagem e voz a partir de 1 foto (sem precisar gravar).
- Cena 4 (0:40-0:50): Versatilidade para casamentos, 15 anos, aniversários e eventos corporativos.
- Cena 5 (0:50-1:00): Recepção com QR Code VIP no celular e chamada forte para ação ("Peça sua demonstração gratuita").
Música de fundo: Trilha moderna e envolvente, iniciando com piano suave e crescendo para uma batida eletrônica contemporânea e elegante.`;

/**
 * Generates a multi-page, executive-level PDF containing the full marketing script,
 * scene-by-scene storyboard, voiceover copy, image prompts (PT and EN), and Google Flow prompts.
 */
export function generateMarketingScriptPdf(): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let currentY = margin;

  const checkPageBreak = (neededHeight: number) => {
    if (currentY + neededHeight > pageHeight - 16) {
      doc.addPage();
      currentY = margin;
      drawPageHeader();
    }
  };

  const drawPageHeader = () => {
    // Subtle top running header
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(140, 140, 150);
    doc.text('CONVITE VÍDEO DIGITAL COM IA  |  ROTEIRO & PROMPTS DE PRODUÇÃO', margin, 10);
    doc.setDrawColor(230, 230, 235);
    doc.setLineWidth(0.3);
    doc.line(margin, 12, pageWidth - margin, 12);
    currentY = Math.max(currentY, 16);
  };

  // ==========================================
  // PAGE 1: COVER & EXECUTIVE OVERVIEW
  // ==========================================

  // Header Banner Background
  doc.setFillColor(24, 24, 36); // Deep Navy Slate
  doc.roundedRect(margin, currentY, contentWidth, 38, 3, 3, 'F');

  // Gold accent bar
  doc.setFillColor(217, 119, 6); // Amber Gold
  doc.rect(margin, currentY + 36, contentWidth, 2, 'F');

  // Title inside banner
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('ROTEIRO & STORYBOARD COMERCIAL', margin + 6, currentY + 12);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(245, 158, 11);
  doc.text('Convite em Vídeo Digital Interativo com IA (Clone de Imagem & Voz)', margin + 6, currentY + 19);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(200, 200, 215);
  doc.text(
    'Guia completo de produção para Google Flow, Vids, Midjourney e Campanhas de Tráfego Pago',
    margin + 6,
    currentY + 28
  );

  currentY += 44;

  // Metadata Specs Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, currentY, contentWidth, 22, 2, 2, 'FD');

  const metaCols = [
    { label: 'DURAÇÃO', val: '60 Segundos (1 min)' },
    { label: 'FORMATO', val: '16:9 / 9:16 (Reels/Flow)' },
    { label: 'PRODUÇÃO', val: 'Clone de Imagem & Voz IA' },
    { label: 'GRAVAÇÃO', val: '100% Sem Câmeras' },
  ];

  const colWidth = contentWidth / 4;
  metaCols.forEach((col, idx) => {
    const colX = margin + idx * colWidth + 4;
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text(col.label, colX, currentY + 7);

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text(col.val, colX, currentY + 14);
  });

  currentY += 28;

  // Strategic Executive Summary
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('1. Estratégia de Posicionamento & Quebra de Objeções', margin, currentY);
  currentY += 6;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  const summaryText =
    'Este roteiro foi desenhado para eliminar a maior barreira de entrada dos clientes: a vergonha ou falta de tempo para gravar vídeos. Enfatizamos que a tecnologia de clonagem de voz e avatar recria o anfitrião com perfeição a partir de uma foto e texto, garantindo elegância extrema para qualquer tipo de evento (casamentos, 15 anos, aniversários e reuniões executivas). Além disso, fecha com o diferencial tecnológico do passe VIP com leitura de QR Code no check-in.';
  const splitSummary = doc.splitTextToSize(summaryText, contentWidth);
  doc.text(splitSummary, margin, currentY);
  currentY += splitSummary.length * 4.5 + 4;

  // Scene Breakdown Section Title
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('2. Storyboard Cena a Cena (Roteiro, Locução & Prompts)', margin, currentY);
  currentY += 7;

  // Render Each Scene
  MARKETING_SCENES.forEach((scene) => {
    // Estimate card height: Title(8) + Visual(14) + Voiceover(16) + Prompt(28) + Spacing(12) ~ 78mm
    checkPageBreak(74);

    // Scene Card Container
    const cardY = currentY;
    const isFirstOrSecond = scene.number <= 2;
    doc.setFillColor(scene.number === 1 ? 254 : 255, scene.number === 1 ? 242 : 255, scene.number === 1 ? 242 : 255);
    if (scene.number === 2) {
      doc.setFillColor(254, 252, 232); // Light yellow highlight for the hero reveal
    } else if (scene.number === 3) {
      doc.setFillColor(240, 253, 250); // Light emerald for the tech magic
    } else {
      doc.setFillColor(248, 250, 252);
    }

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);

    // Header strip for the scene
    doc.setFillColor(30, 41, 59);
    doc.roundedRect(margin, currentY, contentWidth, 7, 1.5, 1.5, 'F');

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text(`CENA ${scene.number} [${scene.timecode}]: ${scene.title.toUpperCase()}`, margin + 4, currentY + 4.8);

    currentY += 10;

    // Visual Description
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text('AÇÃO VISUAL:', margin + 3, currentY);

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    const splitVisual = doc.splitTextToSize(scene.visualDescription, contentWidth - 30);
    doc.text(splitVisual, margin + 27, currentY);
    currentY += Math.max(splitVisual.length * 4, 5) + 3;

    // Voiceover (Highlighted)
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(217, 119, 6);
    doc.text('LOCUÇÃO (ÁUDIO):', margin + 3, currentY);

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bolditalic');
    doc.setTextColor(30, 41, 59);
    const splitVoice = doc.splitTextToSize(scene.voiceover, contentWidth - 30);
    doc.text(splitVoice, margin + 27, currentY);
    currentY += splitVoice.length * 4.2 + 3;

    // Visual Direction / Camera
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text('DIREÇÃO DE CENA:', margin + 3, currentY);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    const splitDir = doc.splitTextToSize(scene.visualDirection, contentWidth - 30);
    doc.text(splitDir, margin + 27, currentY);
    currentY += splitDir.length * 3.8 + 3;

    // Prompt Box (English optimized for AI Generators)
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);

    const promptText = `PROMPT IA (MIDJOURNEY / GOOGLE FLUX):\n${scene.promptEN}`;
    const splitPrompt = doc.splitTextToSize(promptText, contentWidth - 10);
    const boxHeight = splitPrompt.length * 3.6 + 5;

    doc.roundedRect(margin + 2, currentY, contentWidth - 4, boxHeight, 1.5, 1.5, 'FD');

    doc.setFontSize(7.2);
    doc.setFont('courier', 'normal');
    doc.setTextColor(30, 41, 59);
    doc.text(splitPrompt, margin + 5, currentY + 4);

    currentY += boxHeight + 6;
  });

  // ==========================================
  // FINAL PAGE: CONSOLIDATED PROMPT & STRATEGY
  // ==========================================
  checkPageBreak(110);

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('3. Prompt Master Consolidado para o Google Flow / Vids', margin, currentY);
  currentY += 6;

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(
    'Copie e cole o bloco abaixo diretamente na caixa de criação do Google Flow ou no assistente do Google Vids:',
    margin,
    currentY
  );
  currentY += 5;

  // Master Prompt Box
  doc.setFillColor(15, 23, 42); // Dark slate
  const splitMaster = doc.splitTextToSize(GOOGLE_FLOW_CONSOLIDATED_PROMPT, contentWidth - 12);
  const masterBoxH = splitMaster.length * 4 + 8;

  doc.roundedRect(margin, currentY, contentWidth, masterBoxH, 2, 2, 'F');
  doc.setFontSize(8);
  doc.setFont('courier', 'normal');
  doc.setTextColor(226, 232, 240);
  doc.text(splitMaster, margin + 6, currentY + 6);
  currentY += masterBoxH + 8;

  // Conversion & Traffic Advice
  checkPageBreak(50);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('4. Recomendações de Tráfego Pago & Conversão', margin, currentY);
  currentY += 6;

  const tips = [
    '• Tráfego Pago (Instagram & TikTok): Utilize os primeiros 3 segundos para quebrar o padrão com a frase da Cena 1. Ela gera alta taxa de retenção (hook rate).',
    '• Link de Demonstração Interativa: Na legenda e na bio, forneça sempre o link direto de demonstração interativa para que o cliente teste a confirmação de presença no próprio celular.',
    '• Segmentação Ideal: Noivos(as) e noivados recentes, pais de debutantes (15 anos), organizadores de eventos sociais e secretárias executivas corporativas.',
    '• Chamada para Ação (CTA): Finalize sempre oferecendo uma "Prévia Gratuita com a foto do cliente" para fechar vendas de alto valor no WhatsApp.',
  ];

  tips.forEach((tip) => {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    const splitTip = doc.splitTextToSize(tip, contentWidth);
    doc.text(splitTip, margin, currentY);
    currentY += splitTip.length * 4 + 1.5;
  });

  // Footer on all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 11, pageWidth - margin, pageHeight - 11);

    const nowFormatted = new Date().toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    doc.text(`Gerado em ${nowFormatted} | Documento Oficial de Planejamento de Vídeo`, margin, pageHeight - 7);
    doc.text(`Página ${i} de ${totalPages}`, pageWidth - margin - 22, pageHeight - 7);
  }

  // Trigger browser download
  doc.save('Roteiro_Apresentacao_Convite_Video_IA.pdf');
}

import React, { useEffect, useState } from 'react';
import { Tape, RansomHeader } from './CollageElements';
import { sound } from '../utils/audio';
import { Tv, Sparkles, Volume2, ArrowRight, Flame, Heart, Zap, Award } from 'lucide-react';

export interface CommercialAd {
  brand: string;
  tagline: string;
  category: string;
  badge: string;
  description: string;
  accentColor: string;
  themeBg: string;
  emoji: string;
  features: string[];
  disclaimer: string;
}

const STATIC_ADS: CommercialAd[] = [
  // 1ª Propaganda: Eletromidia
  {
    brand: 'Eletromidia',
    tagline: 'Conectando cidades, pessoas e marcas onde quer que você vá.',
    category: 'MÍDIA OUT-OF-HOME & TELAS DIGITAIS',
    badge: '★ PATROCINADOR MASTER ★',
    description: 'A maior empresa de comunicação out-of-home do Brasil! Dos telões gigantes da Av. Paulista aos painéis interativos de metrôs, aeroportos e elevadores. Se o seu momento não passou nas telas da Eletromidia, ele nem existiu!',
    accentColor: '#E6FF00',
    themeBg: 'bg-black text-white',
    emoji: '🏙️',
    features: [
      'Mais de 70 mil telas pelo Brasil',
      'Impactando mais de 29 milhões de pessoas/dia',
      'Apoiadora oficial do Melhores do Ano Fat Family'
    ],
    disclaimer: '* Anuncie onde todo mundo vê. Transmissão autorizada pela diretoria da Fat Family.'
  },
  // 2ª Propaganda: Diê Velas
  {
    brand: 'Diê Velas',
    tagline: 'Aconchego, aromas exclusivos e luz para iluminar até as noites mais caóticas.',
    category: 'VELAS ARTESANAIS & SOFISTICAÇÃO',
    badge: '✨ EXPERIÊNCIA OLFATIVA ✨',
    description: 'Velas aromáticas 100% artesanais e sustentáveis com ceras vegetais e queima lenta. Fragrâncias especiais e aconchegantes desenvolvidas para trazer paz mental antes, durante e depois da apuração dos votos!',
    accentColor: '#FF94E8',
    themeBg: 'bg-[#2E182D] text-[#FFF2FB]',
    emoji: '🕯️',
    features: [
      'Cera de coco e soja 100% livre de toxinas',
      'Essências exclusivas: Lavanda Relax, Vanilla Glow & Canela Spicy',
      'Pavio de algodão com queima limpa e duradoura'
    ],
    disclaimer: '* Acenda sua Diê Vela e inspire boas energias enquanto os vencedores sobem ao pódio.'
  },
  // 3ª Propaganda: Chácara do Shio
  {
    brand: 'Chácara do Shio',
    tagline: 'O verdadeiro paraíso dos churrascos, piscina gelada e rolês inesquecíveis.',
    category: 'ESPAÇO DE EVENTOS & LAZER ÉPICO',
    badge: '🌴 PONTO DE ENCONTRO OFICIAL 🌴',
    description: 'A lendária sede dos maiores encontros da Fat Family. Piscina sempre pronta pro tchibum, quiosque com churrasqueira turbinada, campo de society e o gramado onde as melhores histórias (e maiores vexames) são criados!',
    accentColor: '#22FF88',
    themeBg: 'bg-[#0E2818] text-[#EDFFF4]',
    emoji: '🥩',
    features: [
      'Churrasqueira master & freezer sempre lotado de litrão',
      'Piscina com sol o dia inteiro e garantia de risadas',
      'O que acontece na Chácara do Shio, vira categoria no ano que vem'
    ],
    disclaimer: '* Reservas exclusivas para membros aprovados na cerimônia. Leve sua toalha!'
  },
  // 4ª Propaganda Automática: Bar do Litrão & Gela Guela
  {
    brand: 'Bar do Litrão & Gela Guela',
    tagline: 'Cerveja trincando na canela, porção honesta e fiado só na próxima reencarnação.',
    category: 'DISTRIBUIDORA OFICIAL DE RESENHA',
    badge: '🍻 HIDRATAÇÃO ETÍLICA 🍻',
    description: 'O quartel-general dos cachaceiros do ano. Aqui o litrão sai com capa de gelo, o garçom sabe seu nome e os problemas do trabalho desaparecem na primeira rodada.',
    accentColor: '#FFD700',
    themeBg: 'bg-[#291B00] text-[#FFF9E6]',
    emoji: '🍺',
    features: [
      'Amendoim na mesa cortesia da casa',
      'Mesa de sinuca com taco torto regulamentado',
      'Se beber, não mande áudio no grupo da família'
    ],
    disclaimer: '* Aprecie com moderação (ou não, se estiver na Fat Family).'
  },
  // 5ª Propaganda Automática: CLT Motors & Bilhete Único VIP
  {
    brand: 'CLT Motors & Passe Integrado',
    tagline: 'Transportando guerreiros com emoção e ar-condicionado desligado desde 1998.',
    category: 'TRANSPORTE & HORA EXTRA',
    badge: '💼 DIGNIDADE CORPORATIVA 💼',
    description: 'Patrocinador master da categoria Escravo CLT! A empresa que te leva de metrô lotado às 7h da manhã para enriquecer o chefe e voltar às 20h respondendo email pelo celular.',
    accentColor: '#00F0FF',
    themeBg: 'bg-[#0B1C2E] text-[#E8F8FF]',
    emoji: '🚇',
    features: [
      'Conexão garantida entre desespero e o próximo salário',
      'Bate o ponto até piscando o olho',
      'Atestado médico só se for em PDF original'
    ],
    disclaimer: '* A empresa não se responsabiliza por surtos durante o expediente.'
  },
  // 6ª Propaganda Automática: Disk-Fofoca 24 Horas
  {
    brand: 'Agência Disk-Fofoca VIP',
    tagline: 'Você piscou, a gente printou. A central de notícias mais veloz da madrugada.',
    category: 'JORNALISMO INVESTIGATIVO DO GRUPO',
    badge: '📢 RADAR DE BABADO 📢',
    description: 'Apoiadora master de Fofoqueiro do Ano e Lenda Urbana! Nós monitoramos status apagados em 5 segundos, curtidas suspeitas às 3h da manhã e novos seguidores.',
    accentColor: '#FF2A85',
    themeBg: 'bg-[#2B0515] text-[#FFE8F2]',
    emoji: '👀',
    features: [
      'Prints salvos em nuvem triplamente criptografada',
      'Detector de sumiço em rolês',
      'Central de apuração de ficadas secretas'
    ],
    disclaimer: '* Qualquer semelhança com fatos reais não é mera coincidência.'
  },
  // 7ª Propaganda Automática: Óticas Chico Moedas
  {
    brand: 'Óticas Chico Moedas',
    tagline: 'Lentes polarizadas com filtro anti-vacilo para você enxergar as ciladas a quilômetros.',
    category: 'PROTEÇÃO VISUAL CONTRA ILUSÕES',
    badge: '💔 VACILO PREVENTIVO 💔',
    description: 'Porque a carne é fraca, mas sua visão não precisa ser! Desenvolvidas com tecnologia de ponta para não cair em lábia de boteco e promessas de amor eterno ao som de bossa nova.',
    accentColor: '#FF4444',
    themeBg: 'bg-[#260B0B] text-[#FFF0F0]',
    emoji: '🕶️',
    features: [
      'Bloqueio 100% de cantadas de WhatsApp às 2h',
      'Proteção contra promessas de "desta vez vai ser diferente"',
      'Garantia vitalícia contra corações partidos'
    ],
    disclaimer: '* Não nos responsabilizamos por recaídas pós-quinto copo.'
  },
  // 8ª Propaganda Automática: Farmácia Ressaca Prime
  {
    brand: 'Kit Ressaca Prime & Engov Max',
    tagline: 'Reabilitação express pós-cerimônia para quem bebeu como se não houvesse amanhã.',
    category: 'FARMÁCIA & SUPORTE À VIDA',
    badge: '💊 SALVA-VIDAS 💊',
    description: 'Composto efervescente ultra-turbinado contendo glicose pura, eletrólitos, oração dos amigos e piedade cósmica para você acordar pronto pro churrasco do dia seguinte.',
    accentColor: '#22FF88',
    themeBg: 'bg-[#002B13] text-[#E0FFE8]',
    emoji: '💧',
    features: [
      'Água de coco em dosagem industrial',
      'Anti-enjoo com efeito placebo turbinado',
      'Vem com desculpa pré-formatada para faltar no trabalho'
    ],
    disclaimer: '* Mantenha fora do alcance de abstêmios.'
  }
];

function getAdForIndex(commercialIndex: number): CommercialAd {
  if (commercialIndex < STATIC_ADS.length) {
    return STATIC_ADS[commercialIndex];
  }
  // Procedural generator for even more ads
  const adNum = commercialIndex + 1;
  const emojis = ['⚡', '💎', '🚀', '🔮', '🎉', '🏆', '🔥'];
  const colors = ['#E6FF00', '#00F0FF', '#FF2A85', '#22FF88', '#FFD700', '#FF94E8'];
  const chosenColor = colors[commercialIndex % colors.length];
  const chosenEmoji = emojis[commercialIndex % emojis.length];

  return {
    brand: `Patrocinador Misterioso #${adNum}`,
    tagline: `Garantindo a transmissão dos Melhores do Ano com qualidade e bom humor!`,
    category: `ANUNCIANTE ESPECIAL TURNO #${adNum}`,
    badge: `★ PROPAGANDA EXCLUSIVA ★`,
    description: `Este intervalo comercial é oferecido pelos amigos e parceiros da Fat Family. Apoiando a democracia, a zoeira sadia e as melhores lembranças do nosso grupo!`,
    accentColor: chosenColor,
    themeBg: 'bg-black text-white',
    emoji: chosenEmoji,
    features: [
      `Espaço publicitário garantido no intervalo #${adNum}`,
      'Apoio irrestrito à transparência dos votos',
      'A transmissão volta em instantes'
    ],
    disclaimer: '* Comercial gerado automaticamente pelo sistema da Fat Family.'
  };
}

interface CommercialBreakScreenProps {
  commercialIndex: number;
  nextCategoryTitle: string;
  nextCategoryIndex: number;
  totalCategories: number;
  isHost: boolean;
  onResume: () => void;
}

export const CommercialBreakScreen: React.FC<CommercialBreakScreenProps> = ({
  commercialIndex,
  nextCategoryTitle,
  nextCategoryIndex,
  totalCategories,
  isHost,
  onResume,
}) => {
  const ad = getAdForIndex(commercialIndex);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  useEffect(() => {
    sound.playCommercialJingle();

    const interval = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [commercialIndex]);

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6 animate-fade-in">
      {/* Top TV Broadcast Bumper */}
      <div className="flex items-center justify-between bg-black text-[#E6FF00] border-2 border-black px-4 py-2 font-mono text-xs font-black shadow-brutal mb-4 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Tv className="w-4 h-4 animate-pulse text-[#FF2A85]" />
          <span className="tracking-widest uppercase">
            INTERVALO COMERCIAL • FAT FAMILY TV
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="bg-[#FF2A85] text-white px-2 py-0.5 border border-black uppercase text-[10px] animate-pulse">
            NO AR ({secondsElapsed}s)
          </span>
          <span className="text-white text-[11px]">
            BREAK #{commercialIndex + 1}
          </span>
        </div>
      </div>

      {/* Main Commercial Ad Billboard */}
      <div
        className={`border-3 border-black p-6 md:p-8 shadow-brutal-xl relative overflow-hidden transition-all ${ad.themeBg}`}
        style={{
          boxShadow: `8px 8px 0px 0px #000000, 0 0 25px ${ad.accentColor}33`,
        }}
      >
        {/* Decorative Tape & Badge */}
        <div className="flex items-center justify-between flex-wrap gap-2 mb-6">
          <div className="inline-block">
            <Tape color="yellow" rotate="-2deg" className="text-xs md:text-sm font-black px-4 py-1">
              {ad.badge}
            </Tape>
          </div>
          <span
            className="font-mono text-xs font-bold uppercase tracking-wider px-3 py-1 border border-black bg-white/10 backdrop-blur-sm"
            style={{ color: ad.accentColor }}
          >
            {ad.category}
          </span>
        </div>

        {/* Brand Billboard Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-4xl md:text-5xl">{ad.emoji}</span>
            <div>
              <h2
                className="font-display font-black text-3xl md:text-5xl tracking-tight leading-none"
                style={{ color: ad.accentColor }}
              >
                {ad.brand}
              </h2>
              <p className="font-sans font-bold text-base md:text-lg opacity-90 mt-1 italic">
                "{ad.tagline}"
              </p>
            </div>
          </div>
        </div>

        {/* Ad Description Box */}
        <div className="bg-white/10 border-2 border-current/30 p-4 md:p-5 backdrop-blur-sm mb-6 rounded-none">
          <p className="font-sans text-sm md:text-base leading-relaxed opacity-95">
            {ad.description}
          </p>
        </div>

        {/* Features Bullet Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
          {ad.features.map((feat, idx) => (
            <div
              key={idx}
              className="bg-black/30 border border-white/20 p-3 flex items-start gap-2 text-xs font-mono font-medium"
            >
              <Sparkles
                className="w-4 h-4 flex-shrink-0 mt-0.5"
                style={{ color: ad.accentColor }}
              />
              <span>{feat}</span>
            </div>
          ))}
        </div>

        {/* Disclaimer / Small Text */}
        <p className="font-mono text-[10px] opacity-60 text-center border-t border-white/20 pt-3">
          {ad.disclaimer}
        </p>
      </div>

      {/* Up Next Banner & Return Controls */}
      <div className="mt-6 bg-[#FFFDF9] border-2 border-black p-4 shadow-brutal flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] font-bold text-neutral-500 uppercase block">
            A SEGUIR NA TRANSMISSÃO:
          </span>
          <h4 className="font-display font-black text-base md:text-lg text-black">
            Categoria {nextCategoryIndex + 1}/{totalCategories}: {nextCategoryTitle}
          </h4>
        </div>

        {isHost ? (
          <button
            onClick={() => {
              sound.playClick();
              onResume();
            }}
            className="w-full md:w-auto px-6 py-3.5 bg-[#E6FF00] hover:bg-[#D5EE00] text-black font-display font-black text-sm uppercase tracking-wider border-2 border-black shadow-brutal active:translate-x-[1px] active:translate-y-[1px] active:shadow-none flex items-center justify-center gap-2 transition-all cursor-pointer flex-shrink-0"
          >
            VOLTAR PARA A APURAÇÃO
            <ArrowRight className="w-5 h-5 stroke-[2.5]" />
          </button>
        ) : (
          <div className="font-mono text-xs text-neutral-600 bg-[#EFE9DF] border border-black px-4 py-2 text-center w-full md:w-auto">
            ⏳ Aguarde o Apresentador encerrar o intervalo comercial...
          </div>
        )}
      </div>
    </div>
  );
};

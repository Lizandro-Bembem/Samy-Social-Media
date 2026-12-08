// ============================================================
// CONFIGURAÇÃO DO SITE — edite aqui, sem mexer no resto do código
// ============================================================

// Contatos: SUBSTITUA pelos dados reais de Samy.
export const CONTACT = {
  whatsapp: '5500000000000',          // DDI + DDD + número, só dígitos
  whatsappMsg: 'Olá, Samy! Vim pelo site e gostaria de um orçamento.',
  instagram: 'seu.instagram',         // sem @
  email: 'contato@exemplo.com',
};

export const CATEGORIES = [
  { id: 'design', label: 'Design gráfico' },
  { id: 'camisas', label: 'Camisas personalizadas' },
  { id: 'canecas', label: 'Canecas e produtos' },
  { id: 'fotografia', label: 'Fotografia' },
  { id: 'eventos', label: 'Cobertura de eventos' },
  { id: 'audiovisual', label: 'Produção audiovisual' },
];

// Portfólio. Itens sem `src` aparecem como DEMONSTRAÇÃO.
// Para inserir um trabalho real:
//   { cat: 'fotografia', title: 'Ensaio X', kind: 'image', src: 'assets/portfolio/ensaio-x.webp', ratio: '4/5' }
//   { cat: 'audiovisual', title: 'Clipe Y', kind: 'video', src: 'assets/portfolio/clipe.mp4', poster: 'assets/portfolio/clipe.webp', ratio: '16/9' }
// `model` (opcional) liga o item a um produto do Estúdio 3D.
export const PORTFOLIO = [
  { cat: 'design', title: 'Identidade visual', kind: 'image', ratio: '4/5', model: 'cartao' },
  { cat: 'camisas', title: 'Camisa estampada', kind: 'image', ratio: '1/1', model: 'camisa' },
  { cat: 'fotografia', title: 'Ensaio editorial', kind: 'image', ratio: '3/4' },
  { cat: 'audiovisual', title: 'Vídeo institucional', kind: 'video', ratio: '16/9' },
  { cat: 'canecas', title: 'Caneca personalizada', kind: 'image', ratio: '1/1', model: 'caneca' },
  { cat: 'eventos', title: 'Cobertura de evento', kind: 'image', ratio: '4/5' },
  { cat: 'design', title: 'Artes para redes sociais', kind: 'image', ratio: '1/1' },
  { cat: 'fotografia', title: 'Retrato profissional', kind: 'image', ratio: '4/5' },
  { cat: 'canecas', title: 'Embalagem de produto', kind: 'image', ratio: '3/4', model: 'embalagem' },
  { cat: 'eventos', title: 'Bastidores', kind: 'video', ratio: '16/9' },
  { cat: 'camisas', title: 'Coleção de camisas', kind: 'image', ratio: '3/4', model: 'camisa' },
  { cat: 'audiovisual', title: 'Reels / conteúdo vertical', kind: 'video', ratio: '9/16' },
  { cat: 'design', title: 'Banner e cartaz', kind: 'image', ratio: '3/4' },
];

// Produtos do Estúdio 3D.
// `glb`: caminho de um modelo .glb/.gltf (ex.: 'assets/models/camisa.glb').
// Se vazio, usa o modelo procedural embutido. No modelo GLB, o material
// que recebe a arte deve se chamar "estampa" (ou "print").
export const MODELS = [
  { id: 'camisa', label: 'Camisa', type: 'shirt', glb: '' },
  { id: 'caneca', label: 'Caneca', type: 'mug', glb: '' },
  { id: 'embalagem', label: 'Embalagem', type: 'box', glb: '' },
  { id: 'cartao', label: 'Cartão de visita', type: 'card', glb: '' },
];

// Artes aplicáveis nos produtos.
// Demonstração: { demo: 'orb' | 'geo' | 'type' }. Arte real: { src: 'assets/artes/arte.png' } (PNG transparente, quadrado, ~2048px).
export const ARTS = [
  { id: 'demo-1', label: 'Demo 01', demo: 'orb' },
  { id: 'demo-2', label: 'Demo 02', demo: 'geo' },
  { id: 'demo-3', label: 'Demo 03', demo: 'type' },
];

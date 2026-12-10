export interface StaticSpecification {
  label: string;
  value: string;
}

export interface StaticEquipmentInfo {
  id: string; // stable identifier matching equipment table
  slug: string;
  name: string;
  technique_code: string;
  technique_name: string;
  manufacturer: string;
  model: string;
  responsible_name: string;
  short_description: string;
  scientific_description?: string;
  specifications: StaticSpecification[];
  applications?: string[];
  sample_preparation?: string;
  usage_rules?: string;
  location_room?: string;
  image_url?: string;
  schematic_type?: 'drx_xe' | 'ldir' | 'mev' | 'met' | 'xps';
}

export interface StaticStaffMember {
  id: string;
  full_name: string;
  role_title: string;
  equipment_names: string[];
  bio?: string;
}

export interface StaticDocumentLink {
  id: string;
  title: string;
  category: string;
  description: string;
  status_note: string;
}

export const INSTITUTIONAL_INFO = {
  central_name: 'Central de Análises Multiusuário — CAM',
  central_acronym: 'CAM',
  institution_name: 'Instituto de Pesquisas Energéticas e Nucleares — IPEN',
  institution_acronym: 'IPEN',
  affiliation_name: 'Comissão Nacional de Energia Nuclear — CNEN',
  affiliation_acronym: 'CNEN',
  address: 'Av. Professor Lineu Prestes, 2242 — São Paulo, SP',
  phone: '(11) 2810-1660',
  email: 'centraldeanalises@ipen.br',
  previous_website_url: 'https://sites.google.com/view/centraldeanalisesipen/Inicio',
  institutional_description:
    'A Central de Análises Multiusuário (CAM) do Instituto de Pesquisas Energéticas e Nucleares disponibiliza infraestrutura científica e técnicas avançadas de caracterização de materiais, apoiando atividades de pesquisa, desenvolvimento e inovação.',
  hero_title: 'Central de Análises Multiusuário',
  hero_subtitle: 'Infraestrutura científica para pesquisa, caracterização de materiais e inovação.',
  hero_image_url: '/src/assets/images/hero_cam_laboratory_1796323198100.jpg',
};

export const ANALYTICAL_TECHNIQUES = [
  {
    code: 'MEV',
    name: 'Microscopia Eletrônica de Varredura',
    description: 'Caracterização morfológica, topográfica e microanálise elementar por EDS.',
  },
  {
    code: 'DRX',
    name: 'Difração de Raios X',
    description: 'Identificação de fases cristalinas, parâmetros estruturais e método de Rietveld.',
  },
  {
    code: 'MET',
    name: 'Microscopia Eletrônica de Transmissão',
    description: 'Análise estrutural e cristalográfica em escala nanométrica.',
  },
  {
    code: 'XPS',
    name: 'Espectroscopia de Fotoelétrons Excitados por Raios X',
    description: 'Análise química quantitativa e estados de oxidação em superfícies.',
  },
  {
    code: 'LDIR',
    name: 'Imagem Química por Infravermelho',
    description: 'Mapeamento químico molecular por espectroscopia no infravermelho.',
  },
];

export const STATIC_EQUIPMENT: StaticEquipmentInfo[] = [
  {
    id: 'eq-mev-jeol',
    slug: 'mev-jeol-jsm-it700hr',
    name: 'MEV — JEOL',
    technique_code: 'MEV',
    technique_name: 'Microscopia Eletrônica de Varredura',
    manufacturer: 'JEOL',
    model: 'JSM-IT700HR',
    responsible_name: 'A confirmar',
    short_description:
      'Microscópio eletrônico de varredura com fonte Schottky FEG, resolução de 1 nm e detectores SE, BSE, STEM e EDS.',
    scientific_description:
      'Sistema de microscopia eletrônica de varredura de alta resolução equipado com canhão de emissão de campo Schottky (FEG), operando de 0,5 a 30 kV com corrente máxima de 300 nA. Possui detectores SE, BSE, STEM e EDS integrados ao software SMILE VIEW Lab.',
    specifications: [
      { label: 'Fabricante', value: 'JEOL' },
      { label: 'Modelo', value: 'JSM-IT700HR' },
      { label: 'Fonte de elétrons', value: 'Schottky FEG' },
      { label: 'Tensão de aceleração', value: '0,5–30 kV' },
      { label: 'Resolução', value: '1 nm' },
      { label: 'Detectores', value: 'SE, BSE, STEM e EDS' },
      { label: 'Corrente máxima', value: '300 nA' },
      { label: 'Software', value: 'SMILE VIEW Lab' },
      { label: 'Duração padrão da sessão', value: '2 horas' },
    ],
    applications: [
      'Caracterização morfológica de nanomateriais e superfícies',
      'Microanálise elementar pontual e mapeamento por EDS',
      'Imageamento de materiais sensíveis em baixa tensão de aceleração',
    ],
    sample_preparation:
      'Amostras devem estar secas, livres de solventes voláteis e compatíveis com alto vácuo. Amostras não condutoras podem exigir recobrimento condutor prévio.',
    usage_rules:
      'Sessões padrão de 2 horas. Limite semanal de 4 sessões por usuário e limite mensal de 8 sessões por orientador responsável.',
    location_room: 'Laboratório de Microscopia — CAM/IPEN',
    image_url: 'https://www.jeol.com/products/assets/images/JSM-IT700HR_en.png',
    schematic_type: 'mev',
  },
  {
    id: 'eq-mev-thermo',
    slug: 'mev-thermo-fisher-phenom-pharos-g2',
    name: 'MEV — Thermo Fisher',
    technique_code: 'MEV',
    technique_name: 'Microscopia Eletrônica de Varredura',
    manufacturer: 'Thermo Fisher Scientific',
    model: 'Phenom Pharos G2',
    responsible_name: 'A confirmar',
    short_description:
      'Microscópio eletrônico de varredura FEG com ampliação de até 2.000.000×, estágio motorizado XY e detecção elementar de B a Cf.',
    scientific_description:
      'Equipamento de microscopia eletrônica de varredura com fonte FEG, tensão de aceleração de 1 a 20 kV e ampliação de até 2.000.000×. Inclui detectores SE, BSE e EDS (B a Cf), estágio motorizado XY e software Elemental Mapping.',
    specifications: [
      { label: 'Fabricante', value: 'Thermo Fisher Scientific' },
      { label: 'Modelo', value: 'Phenom Pharos G2' },
      { label: 'Fonte de elétrons', value: 'FEG' },
      { label: 'Tensão de aceleração', value: '1–20 kV' },
      { label: 'Ampliação', value: 'até 2.000.000×' },
      { label: 'Detectores', value: 'SE, BSE e EDS' },
      { label: 'Detecção elementar', value: 'B a Cf' },
      { label: 'Estágio', value: 'Estágio motorizado XY' },
      { label: 'Software', value: 'Elemental Mapping' },
      { label: 'Duração padrão da sessão', value: '2 horas' },
    ],
    applications: [
      'Inspeção rápida de microestruturas, pós e partículas',
      'Mapeamento elementar em amostras metalúrgicas e cerâmicas',
    ],
    sample_preparation:
      'Amostras fixadas em porta-amostras padrão com fita de carbono condutora, secas e desengorduradas.',
    usage_rules:
      'Sessões padrão de 2 horas. Limite semanal de 4 sessões por usuário e limite mensal de 8 sessões por orientador responsável.',
    location_room: 'Laboratório de Microscopia — CAM/IPEN',
    image_url:
      'https://www.thermofisher.com/content/dam/tfsite/images/storefront/electron-microscopy/products/phenom-pharos/Phenom-Pharos-Product-Image-1024x576.png',
    schematic_type: 'mev',
  },
  {
    id: 'eq-drx-smartlab',
    slug: 'drx-rigaku-smartlab-se',
    name: 'DRX — SmartLab SE',
    technique_code: 'DRX',
    technique_name: 'Difração de Raios X',
    manufacturer: 'Rigaku',
    model: 'SmartLab SE',
    responsible_name: 'Dr. Wellington Alves',
    short_description:
      'Difratômetro de raios X em geometria Bragg-Brentano, radiação Cu Kα, detector D/teX Ultra 250 e análise pelo método de Rietveld.',
    scientific_description:
      'Difratômetro de raios X Rigaku SmartLab SE configurado em geometria Bragg-Brentano, com intervalo angular de 2–140° (2θ), radiação Cu Kα (1,5418 Å) e detector D/teX Ultra 250. Operado via SmartLab Studio II, com suporte à análise quantitativa pelo método de Rietveld.',
    specifications: [
      { label: 'Fabricante', value: 'Rigaku' },
      { label: 'Modelo', value: 'SmartLab SE' },
      { label: 'Geometria', value: 'Bragg-Brentano' },
      { label: 'Intervalo angular', value: '2–140° (2θ)' },
      { label: 'Radiação', value: 'Cu Kα, 1,5418 Å' },
      { label: 'Detector', value: 'D/teX Ultra 250' },
      { label: 'Software', value: 'SmartLab Studio II' },
      { label: 'Análise quantitativa', value: 'Método de Rietveld' },
      { label: 'Duração padrão da sessão', value: '4 horas' },
    ],
    applications: [
      'Identificação qualitativa e quantitativa de fases cristalinas',
      'Refinamento estrutural pelo método de Rietveld',
    ],
    sample_preparation:
      'Amostras em pó devem estar finamente maceradas; amostras sólidas devem apresentar superfície plana compatível com o porta-amostras.',
    usage_rules:
      'Sessões padrão de 4 horas. Limite semanal de 2 sessões por usuário e limite mensal de 2 sessões por orientador responsável.',
    location_room: 'Laboratório de Difração de Raios X — CAM/IPEN',
    image_url:
      'https://rigaku.com/hs-fs/hubfs/2024%20Rigaku%20Global%20Site/Products/X-ray%20diffraction%20and%20Scattering/XRD/SmartLab%20SE/SmartLab%20SE%20highly%20versatile%20multipurpose%20X-ray%20diffractometer%20%28doors%20closed%29.jpg',
    schematic_type: 'drx_xe',
  },
  {
    id: 'eq-drx-xe',
    slug: 'drx-xe',
    name: 'DRX — XE',
    technique_code: 'DRX',
    technique_name: 'Difração de Raios X',
    manufacturer: 'A confirmar',
    model: 'A confirmar',
    responsible_name: 'A confirmar',
    short_description: 'Sistema de Difração de Raios X (DRX XE). Especificações técnicas a confirmar.',
    specifications: [],
    schematic_type: 'drx_xe',
  },
  {
    id: 'eq-met',
    slug: 'met-microscopia-eletronica-transmissao',
    name: 'MET',
    technique_code: 'MET',
    technique_name: 'Microscopia Eletrônica de Transmissão',
    manufacturer: 'A confirmar',
    model: 'A confirmar',
    responsible_name: 'A confirmar',
    short_description:
      'Sistema de Microscopia Eletrônica de Transmissão (MET). Especificações técnicas a confirmar.',
    specifications: [],
    image_url: '/src/assets/images/equip_met_tem_1796323199524.jpg',
    schematic_type: 'met',
  },
  {
    id: 'eq-xps',
    slug: 'xps-espectroscopia-fotoeletrons',
    name: 'XPS',
    technique_code: 'XPS',
    technique_name: 'Espectroscopia de Fotoelétrons Excitados por Raios X',
    manufacturer: 'A confirmar',
    model: 'A confirmar',
    responsible_name: 'A confirmar',
    short_description:
      'Sistema de Espectroscopia de Fotoelétrons Excitados por Raios X (XPS). Especificações técnicas a confirmar.',
    specifications: [],
    image_url: '/src/assets/images/equip_xps_vacuum_1796323200097.jpg',
    schematic_type: 'xps',
  },
  {
    id: 'eq-ldir',
    slug: 'ldir-imagem-quimica-infravermelho',
    name: 'LDIR',
    technique_code: 'LDIR',
    technique_name: 'Imagem Química por Infravermelho',
    manufacturer: 'A confirmar',
    model: 'A confirmar',
    responsible_name: 'A confirmar',
    short_description:
      'Sistema de Imagem Química por Infravermelho (LDIR). Especificações técnicas a confirmar.',
    specifications: [],
    schematic_type: 'ldir',
  },
];

export const STATIC_TEAM: StaticStaffMember[] = [
  {
    id: 'staff-wellington',
    full_name: 'Dr. Wellington Alves',
    role_title: 'Responsável Técnico — Difração de Raios X',
    equipment_names: ['DRX — SmartLab SE'],
    bio: 'Responsável pelo difratômetro de raios X Rigaku SmartLab SE na Central de Análises Multiusuário (CAM/IPEN).',
  },
];

export const STATIC_PROCESS_STEPS = [
  { step: '01', title: 'Realizar cadastro', desc: 'Crie ou acesse seu perfil de usuário na plataforma.' },
  { step: '02', title: 'Selecionar equipamento', desc: 'Escolha o instrumento adequado e verifique sua disponibilidade.' },
  { step: '03', title: 'Enviar solicitação', desc: 'Informe o projeto ou objetivo, orientador (quando aplicável) e amostras.' },
  { step: '04', title: 'Avaliação técnica', desc: 'A equipe da CAM analisa a viabilidade técnica e confirma o horário.' },
  { step: '05', title: 'Realizar análise', desc: 'Compareça na data confirmada seguindo as normas de utilização.' },
];

export const STATIC_GENERAL_RULES = [
  {
    title: '1. Cadastro e autorização',
    body: 'Os usuários devem estar cadastrados na plataforma. Solicitações de estudantes podem requerer ciência do orientador responsável e aprovação prévia do projeto de pesquisa.',
  },
  {
    title: '2. Avaliação de viabilidade e operação',
    body: 'A equipe técnica avalia a viabilidade das análises antes da confirmação. A operação dos equipamentos é restrita a pessoal autorizado e treinado, podendo exigir supervisão técnica.',
  },
  {
    title: '3. Limites de agendamento por técnica',
    body: 'MEV: sessões de 2 horas, limite semanal de 4 sessões por usuário e mensal de 8 sessões por orientador. DRX: sessões de 4 horas, limite semanal de 2 sessões por usuário e mensal de 2 sessões por orientador.',
  },
  {
    title: '4. Cancelamentos e indisponibilidade',
    body: 'Cancelamentos devem ser feitos com antecedência pela Área do Usuário para liberar o horário a outros pesquisadores. Períodos de manutenção impedem novos agendamentos.',
  },
];

export const STATIC_DOCUMENTS: StaticDocumentLink[] = [
  {
    id: 'doc-normas',
    title: 'Normas Gerais de Utilização da CAM-IPEN',
    category: 'Normas de utilização',
    description: 'Regras de acesso laboratorial, segurança e responsabilidades dos usuários.',
    status_note: 'Documento oficial a ser vinculado pela coordenação',
  },
  {
    id: 'doc-preparo-mev',
    title: 'Orientações de Preparo de Amostras para MEV',
    category: 'Preparação de amostras',
    description: 'Condições de vácuo, secagem e montagem de amostras para microscopia eletrônica.',
    status_note: 'Documento oficial a ser vinculado pela coordenação',
  },
  {
    id: 'doc-drx',
    title: 'Orientações para Análises de Difração de Raios X (SmartLab SE)',
    category: 'Manuais de equipamentos',
    description: 'Requisitos de granulometria e porta-amostras para ensaios em geometria Bragg-Brentano.',
    status_note: 'Documento oficial a ser vinculado pela coordenação',
  },
];

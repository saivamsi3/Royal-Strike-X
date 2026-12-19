/**
 * ROYAL STRIKE-X Authentic Cricket Brands
 * Features genuine international and Indian cricket equipment manufacturers
 * mapped accurately to the product categories they genuinely manufacture.
 */
export interface CricketBrand {
  id: string;
  name: string;
  slug: string;
  origin: string;
  established: number;
  description: string;
  categories: string[]; // slugs of categories this company makes
  logoText?: string;
  logoBg?: string;
  isPopular?: boolean;
}

export const BRANDS: CricketBrand[] = [
  // --- Global Major Bat & Full-Gear Manufacturers ---
  {
    id: 'mrf',
    name: 'MRF',
    slug: 'mrf',
    origin: 'India',
    established: 1946,
    description: 'Iconic manufacturer of world-championship bats wielded by Sachin Tendulkar, Brian Lara, and Virat Kohli.',
    categories: ['cricket-bats', 'cricket-balls', 'batting-gloves', 'batting-pads', 'helmets', 'cricket-shoes', 'cricket-kits', 'kit-bags', 'accessories'],
    logoText: 'MRF',
    logoBg: 'bg-red-700 text-white',
    isPopular: true
  },
  {
    id: 'ss',
    name: 'SS / TON',
    slug: 'ss',
    origin: 'India',
    established: 1969,
    description: 'Sareen Sports (SS) — globally renowned for TON English Willow bats with massive power edges and pro player pickup.',
    categories: ['cricket-bats', 'cricket-balls', 'batting-gloves', 'batting-pads', 'wicket-keeping-gloves', 'wicket-keeping-pads', 'helmets', 'cricket-kits', 'kit-bags', 'stumps', 'accessories'],
    logoText: 'SS',
    logoBg: 'bg-blue-900 text-white',
    isPopular: true
  },
  {
    id: 'sg',
    name: 'SG',
    slug: 'sg',
    origin: 'India',
    established: 1931,
    description: 'Sanspareils Greenlands — legendary Indian cricket equipment maker and producer of the official SG Test cricket ball.',
    categories: ['cricket-bats', 'cricket-balls', 'batting-gloves', 'batting-pads', 'wicket-keeping-gloves', 'wicket-keeping-pads', 'helmets', 'cricket-shoes', 'cricket-kits', 'kit-bags', 'stumps', 'accessories'],
    logoText: 'SG',
    logoBg: 'bg-blue-700 text-white',
    isPopular: true
  },
  {
    id: 'ceat',
    name: 'CEAT',
    slug: 'ceat',
    origin: 'India',
    established: 1958,
    description: 'Leading sports brand powerhouse known for the Hitman edition bats endorsed by Rohit Sharma and Shubman Gill.',
    categories: ['cricket-bats', 'batting-gloves', 'batting-pads', 'cricket-kits', 'kit-bags', 'accessories'],
    logoText: 'CEAT',
    logoBg: 'bg-orange-600 text-white',
    isPopular: true
  },
  {
    id: 'dsc',
    name: 'DSC',
    slug: 'dsc',
    origin: 'India',
    established: 1970,
    description: 'Delux Sports Company — innovators in lightweight, pronounced bow English Willow bats like the Condor and Krunch.',
    categories: ['cricket-bats', 'cricket-balls', 'batting-gloves', 'batting-pads', 'wicket-keeping-gloves', 'wicket-keeping-pads', 'helmets', 'cricket-shoes', 'cricket-kits', 'kit-bags', 'accessories'],
    logoText: 'DSC',
    logoBg: 'bg-emerald-800 text-white',
    isPopular: true
  },
  {
    id: 'kookaburra',
    name: 'Kookaburra',
    slug: 'kookaburra',
    origin: 'Australia',
    established: 1890,
    description: 'Australian powerhouse crafting the legendary Kahuna bat series and the official ICC Turf White & Pink match balls.',
    categories: ['cricket-bats', 'cricket-balls', 'batting-gloves', 'batting-pads', 'wicket-keeping-gloves', 'wicket-keeping-pads', 'helmets', 'cricket-shoes', 'cricket-kits', 'kit-bags', 'accessories'],
    logoText: 'KOOKABURRA',
    logoBg: 'bg-emerald-700 text-white',
    isPopular: true
  },
  {
    id: 'gray-nicolls',
    name: 'Gray-Nicolls',
    slug: 'gray-nicolls',
    origin: 'United Kingdom',
    established: 1855,
    description: 'Centuries-old English master craftsmen producing the benchmark Legend, Shockwave, and Alpha bat profiles.',
    categories: ['cricket-bats', 'cricket-balls', 'batting-gloves', 'batting-pads', 'wicket-keeping-gloves', 'wicket-keeping-pads', 'helmets', 'cricket-shoes', 'cricket-kits', 'kit-bags', 'stumps', 'accessories'],
    logoText: 'GN',
    logoBg: 'bg-red-800 text-white',
    isPopular: true
  },
  {
    id: 'gm',
    name: 'GM',
    slug: 'gm',
    origin: 'United Kingdom',
    established: 1885,
    description: 'Gunn & Moore — pioneers in DXM precision-engineered bats, crafting the Diamond series in collaboration with Ben Stokes.',
    categories: ['cricket-bats', 'batting-gloves', 'batting-pads', 'wicket-keeping-gloves', 'wicket-keeping-pads', 'helmets', 'cricket-shoes', 'cricket-kits', 'kit-bags', 'stumps', 'accessories'],
    logoText: 'GM',
    logoBg: 'bg-blue-800 text-white',
    isPopular: true
  },
  {
    id: 'dukes',
    name: 'Dukes',
    slug: 'dukes',
    origin: 'United Kingdom',
    established: 1760,
    description: 'Handmade British match balls featuring the prominent hand-stitched seam used in English Test match cricket.',
    categories: ['cricket-balls', 'accessories'],
    logoText: 'DUKES',
    logoBg: 'bg-amber-900 text-white',
    isPopular: true
  },
  {
    id: 'bas',
    name: 'BAS',
    slug: 'bas',
    origin: 'India',
    established: 1935,
    description: 'Beat All Sports — legendary Jalandhar master bat-makers favored by international stroke-makers for decades.',
    categories: ['cricket-bats', 'batting-gloves', 'batting-pads', 'wicket-keeping-gloves', 'wicket-keeping-pads', 'cricket-kits', 'kit-bags', 'accessories'],
    logoText: 'BAS',
    logoBg: 'bg-purple-900 text-white',
    isPopular: false
  },
  {
    id: 'bdm',
    name: 'BDM',
    slug: 'bdm',
    origin: 'India',
    established: 1925,
    description: 'B.D. Mahajan & Sons — classic heritage Meerut bat makers renowned for heavy blade power and durable willow.',
    categories: ['cricket-bats', 'cricket-balls', 'batting-gloves', 'batting-pads', 'wicket-keeping-gloves', 'wicket-keeping-pads', 'cricket-kits', 'kit-bags', 'accessories'],
    logoText: 'BDM',
    logoBg: 'bg-zinc-800 text-white',
    isPopular: false
  },
  {
    id: 'sf',
    name: 'SF / Stanford',
    slug: 'sf',
    origin: 'India',
    established: 1990,
    description: 'Stanford Cricket — makers of premium English Willow match bats with exquisite balance and ping.',
    categories: ['cricket-bats', 'cricket-balls', 'batting-gloves', 'batting-pads', 'wicket-keeping-gloves', 'wicket-keeping-pads', 'kit-bags', 'accessories'],
    logoText: 'SF',
    logoBg: 'bg-cyan-900 text-white',
    isPopular: false
  },
  {
    id: 'new-balance',
    name: 'New Balance',
    slug: 'new-balance',
    origin: 'United States',
    established: 1906,
    description: 'High-performance athletic gear, TC & DC bat ranges used by Joe Root and Steve Smith, and pro cricket footwear.',
    categories: ['cricket-bats', 'batting-gloves', 'batting-pads', 'helmets', 'cricket-shoes', 'kit-bags', 'accessories'],
    logoText: 'NB',
    logoBg: 'bg-red-600 text-white',
    isPopular: true
  },
  {
    id: 'adidas',
    name: 'Adidas',
    slug: 'adidas',
    origin: 'Germany',
    established: 1949,
    description: 'World-leading sporting goods giant producing the flagship Adizero 22 Yards spikes and XT batting ranges.',
    categories: ['cricket-bats', 'batting-gloves', 'batting-pads', 'cricket-shoes', 'kit-bags', 'accessories'],
    logoText: 'ADIDAS',
    logoBg: 'bg-neutral-900 text-white',
    isPopular: true
  },
  {
    id: 'puma',
    name: 'Puma',
    slug: 'puma',
    origin: 'Germany',
    established: 1948,
    description: 'Engineered performance cricket spikes and lightweight turf shoes with ProFoam cushioning and batting gear.',
    categories: ['cricket-bats', 'batting-gloves', 'batting-pads', 'cricket-shoes', 'kit-bags', 'accessories'],
    logoText: 'PUMA',
    logoBg: 'bg-amber-700 text-white',
    isPopular: true
  },
  {
    id: 'ca-sports',
    name: 'CA Sports',
    slug: 'ca-sports',
    origin: 'Pakistan',
    established: 1958,
    description: 'Master bat crafters famous for the CA Plus 15000 and Gold 10000 7-star match English Willow profiles.',
    categories: ['cricket-bats', 'batting-gloves', 'batting-pads', 'wicket-keeping-gloves', 'wicket-keeping-pads', 'kit-bags', 'accessories'],
    logoText: 'CA',
    logoBg: 'bg-green-900 text-white',
    isPopular: false
  },
  {
    id: 'mb-malik',
    name: 'MB Malik',
    slug: 'mb-malik',
    origin: 'Pakistan',
    established: 1964,
    description: 'Legendary bat carvers crafting the iconic MB Malik Bubber Sher and Ali Zia player edition bats.',
    categories: ['cricket-bats', 'batting-gloves', 'batting-pads', 'kit-bags', 'accessories'],
    logoText: 'MB',
    logoBg: 'bg-red-950 text-white',
    isPopular: false
  },
  {
    id: 'ihsan',
    name: 'Ihsan',
    slug: 'ihsan',
    origin: 'Pakistan',
    established: 1957,
    description: 'Renowned bat artisans known for the King, Falcon, and Inferno series of high-ping English Willow bats.',
    categories: ['cricket-bats', 'batting-gloves', 'batting-pads', 'kit-bags', 'accessories'],
    logoText: 'IHSAN',
    logoBg: 'bg-slate-800 text-white',
    isPopular: false
  },
  {
    id: 'hs',
    name: 'HS',
    slug: 'hs',
    origin: 'Pakistan',
    established: 1954,
    description: 'Historic sports maker crafting the HS 41 and HS 5-Star series renowned for expansive sweet spots.',
    categories: ['cricket-bats', 'batting-gloves', 'batting-pads', 'kit-bags', 'accessories'],
    logoText: 'HS',
    logoBg: 'bg-indigo-950 text-white',
    isPopular: false
  },
  {
    id: 'as',
    name: 'AS',
    slug: 'as',
    origin: 'Pakistan',
    established: 1968,
    description: 'Ali Sports (AS) — recognized for the classic V-10 and Titanium series with clean straight grains.',
    categories: ['cricket-bats', 'batting-gloves', 'batting-pads', 'kit-bags', 'accessories'],
    logoText: 'AS',
    logoBg: 'bg-blue-950 text-white',
    isPopular: false
  },
  {
    id: 'spartan',
    name: 'Spartan',
    slug: 'spartan',
    origin: 'Australia',
    established: 1953,
    description: 'High-octane cricket brand famously brandished by MS Dhoni and Chris Gayle with massive blade specs.',
    categories: ['cricket-bats', 'batting-gloves', 'batting-pads', 'cricket-balls', 'kit-bags', 'accessories'],
    logoText: 'SPARTAN',
    logoBg: 'bg-amber-600 text-white',
    isPopular: false
  },
  {
    id: 'slazenger',
    name: 'Slazenger',
    slug: 'slazenger',
    origin: 'United Kingdom',
    established: 1881,
    description: 'Heritage English brand famous for the V12 and V100 bats wielded by Sir Don Bradman and Jacques Kallis.',
    categories: ['cricket-bats', 'cricket-balls', 'batting-gloves', 'batting-pads', 'accessories'],
    logoText: 'SLAZENGER',
    logoBg: 'bg-teal-900 text-white',
    isPopular: false
  },
  {
    id: 'newbery',
    name: 'Newbery',
    slug: 'newbery',
    origin: 'United Kingdom',
    established: 1919,
    description: 'Bespoke Sussex bat crafters producing hand-finished luxury bats including the Excalibur and Master 100.',
    categories: ['cricket-bats', 'batting-gloves', 'batting-pads', 'kit-bags', 'accessories'],
    logoText: 'NEWBERY',
    logoBg: 'bg-amber-950 text-white',
    isPopular: false
  },
  {
    id: 'mh',
    name: 'M&H',
    slug: 'mh',
    origin: 'United Kingdom',
    established: 1987,
    description: 'Millichamp & Hall — master Somerset craftsmen renowned for exceptional balance and concaved spines.',
    categories: ['cricket-bats', 'batting-gloves', 'batting-pads', 'kit-bags', 'accessories'],
    logoText: 'M&H',
    logoBg: 'bg-emerald-950 text-white',
    isPopular: false
  },
  {
    id: 'chase-cricket',
    name: 'Chase Cricket',
    slug: 'chase-cricket',
    origin: 'United Kingdom',
    established: 1996,
    description: 'Hampshire bat artisans handcrafting the premium F158, Volante, and Finback English Willow blades.',
    categories: ['cricket-bats', 'batting-gloves', 'batting-pads', 'kit-bags', 'accessories'],
    logoText: 'CHASE',
    logoBg: 'bg-slate-900 text-white',
    isPopular: false
  },
  {
    id: 'salix',
    name: 'Salix',
    slug: 'salix',
    origin: 'United Kingdom',
    established: 1990,
    description: 'Independent Kent batmakers celebrated for meticulous pressed timber, round grains, and clean acoustics.',
    categories: ['cricket-bats', 'batting-gloves', 'batting-pads', 'kit-bags', 'accessories'],
    logoText: 'SALIX',
    logoBg: 'bg-stone-900 text-white',
    isPopular: false
  },
  {
    id: 'laver-wood',
    name: 'Laver & Wood',
    slug: 'laver-wood',
    origin: 'New Zealand',
    established: 1995,
    description: 'Custom bespoke batmaker James Laver hand-carving custom weight and pickup profiles in Hawke’s Bay.',
    categories: ['cricket-bats', 'accessories'],
    logoText: 'L&W',
    logoBg: 'bg-black text-white',
    isPopular: false
  },
  {
    id: 'bradbury',
    name: 'Bradbury',
    slug: 'bradbury',
    origin: 'Australia',
    established: 1994,
    description: 'Perth-based bespoke master bat artisans hand-shaping rare single-cleft willow for connoisseurs.',
    categories: ['cricket-bats', 'batting-gloves', 'batting-pads', 'accessories'],
    logoText: 'BRADBURY',
    logoBg: 'bg-yellow-950 text-white',
    isPopular: false
  },
  {
    id: 'thrax',
    name: 'Thrax',
    slug: 'thrax',
    origin: 'India',
    established: 2005,
    description: 'Performance cricket company offering club English Willow bats, balls, agility kits, and match gear.',
    categories: ['cricket-bats', 'cricket-balls', 'batting-gloves', 'batting-pads', 'stumps', 'accessories'],
    logoText: 'THRAX',
    logoBg: 'bg-red-900 text-white',
    isPopular: false
  },

  // --- Dedicated Helmet & Protection Brands ---
  {
    id: 'shrey',
    name: 'Shrey',
    slug: 'shrey',
    origin: 'India',
    established: 2013,
    description: 'The preferred cricket helmet brand of international teams, pioneering ultra-light titanium Koroyd helmets.',
    categories: ['helmets', 'batting-pads', 'batting-gloves', 'wicket-keeping-pads', 'kit-bags', 'accessories'],
    logoText: 'SHREY',
    logoBg: 'bg-blue-600 text-white',
    isPopular: true
  },
  {
    id: 'masuri',
    name: 'Masuri',
    slug: 'masuri',
    origin: 'United Kingdom',
    established: 1988,
    description: 'Pioneers in cricket head safety with patented Eye-Line, titanium grilles, and StemGuard neck protectors.',
    categories: ['helmets', 'batting-pads', 'batting-gloves', 'accessories'],
    logoText: 'MASURI',
    logoBg: 'bg-yellow-600 text-black',
    isPopular: true
  },
  {
    id: 'moonwalkr',
    name: 'Moonwalkr',
    slug: 'moonwalkr',
    origin: 'India',
    established: 2014,
    description: 'Aerodynamic ballistic composite cricket leg guards and dual thigh guards designed for sprint agility.',
    categories: ['batting-pads', 'wicket-keeping-pads', 'accessories'],
    logoText: 'MOONWALKR',
    logoBg: 'bg-cyan-600 text-white',
    isPopular: true
  },

  // --- Dedicated Balls, Shoes & Accessories Brands ---
  {
    id: 'cosco',
    name: 'COSCO',
    slug: 'cosco',
    origin: 'India',
    established: 1980,
    description: 'Leading sports brand for tournament heavy tennis cricket balls, practice pitch netting, and training cones.',
    categories: ['cricket-balls', 'stumps', 'accessories'],
    logoText: 'COSCO',
    logoBg: 'bg-green-700 text-white',
    isPopular: true
  },
  {
    id: 'nivia',
    name: 'Nivia',
    slug: 'nivia',
    origin: 'India',
    established: 1934,
    description: 'Pioneer Indian sports brand delivering tournament heavy tennis balls, cricket footwear, and training gear.',
    categories: ['cricket-balls', 'cricket-shoes', 'accessories'],
    logoText: 'NIVIA',
    logoBg: 'bg-orange-700 text-white',
    isPopular: true
  }
];

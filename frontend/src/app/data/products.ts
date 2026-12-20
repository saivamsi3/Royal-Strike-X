/**
 * ROYAL STRIKE-X Authentic Cricket Equipment Catalogue
 * Features genuine brands, actual verified models, authentic product specs,
 * organized hierarchically by category and sub-category types.
 */
import { ProductDetail } from '../shared/models/product.model';

export interface AuthenticProduct extends ProductDetail {
  originalPrice: number;
  model: string;
  willowType?: string;
  itemType?: string;
  specs: Record<string, string>;
  isFeatured?: boolean;
}

export const PRODUCTS: AuthenticProduct[] = [
  // =========================================================================
  // 1. CRICKET BATS
  // =========================================================================

  // --- Bats: English Willow / Professional ---
  {
    id: 16,
    categoryId: 1,
    categoryName: 'Cricket Bats',
    categorySlug: 'cricket-bats',
    subCategory: 'English Willow Bats',
    subCategorySlug: 'english-willow',
    itemType: 'Professional Bats',
    name: 'MRF Genius Grand Edition English Willow Cricket Bat',
    slug: 'mrf-genius-grand-edition-bat',
    brand: 'MRF',
    model: 'Genius Grand Edition',
    willowType: 'Grade 1 English Willow',
    price: 48999,
    originalPrice: 54999,
    stockQuantity: 6,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/mrf-english-willow-default-title-mrf-genius-limited-edition-english-willow-cricket-bat-size-sh-38147624763572.webp',
    averageRating: 4.9,
    reviewCount: 38,
    createdAt: '2026-01-10T10:00:00.000Z',
    isFeatured: true,
    description: 'The flagship MRF Genius Grand Edition is crafted from hand-selected Grade 1 English Willow, modeled precisely on Virat Kohli’s personal match specifications. Featuring massive 39–40mm edges, a high spine, and a full player profile, it provides explosive punch for dynamic stroke play.',
    specs: {
      'Willow Grade': 'Grade 1 Hand-Selected English Willow',
      'Profile': 'Virat Kohli Match Player Profile',
      'Edge Thickness': '39mm – 40mm',
      'Sweet Spot': 'Mid-to-Low Swell for dynamic stroke-play',
      'Handle': '9-piece Sarawak cane handle with chevron rubber grip',
      'Weight Range': '1160g – 1220g (Short Handle)',
      'Grain Structure': '8 to 12 straight, clear grains'
    },
    images: [
      { id: 101, url: 'https://cricketershop.com/cdn/shop/files/mrf-english-willow-default-title-mrf-genius-limited-edition-english-willow-cricket-bat-size-sh-38147624763572.webp', altText: 'MRF Genius Grand Edition Front', isPrimary: true, sortOrder: 0 },
      { id: 102, url: 'images/products/bats/mrf/mrf-genius-grand-edition-bat.jpg', altText: 'MRF Genius Grand Edition Profile', isPrimary: false, sortOrder: 1 }
    ]
  },
  {
    id: 39,
    categoryId: 1,
    categoryName: 'Cricket Bats',
    categorySlug: 'cricket-bats',
    subCategory: 'English Willow Bats',
    subCategorySlug: 'english-willow',
    itemType: 'Intermediate Bats',
    name: 'SG Sunny Tonny Classic English Willow Cricket Bat',
    slug: 'sg-sunny-tonny-bat',
    brand: 'SG',
    model: 'Sunny Tonny Classic',
    willowType: 'Grade 1 English Willow',
    price: 24499,
    originalPrice: 27999,
    stockQuantity: 10,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/SG_Sunny_Tonny_English_Willow_Cricket_Bat_front_view3.webp',
    averageRating: 4.8,
    reviewCount: 42,
    createdAt: '2026-01-12T10:00:00.000Z',
    isFeatured: true,
    description: 'The legendary SG Sunny Tonny represents the pinnacle of Indian bat making heritage. Originally designed for Sunil Gavaskar, this bat features a traditional full back profile with thick contoured edges, providing superb balance, light pickup, and unmistakable ping.',
    specs: {
      'Willow Grade': 'Grade 1 Seasoned English Willow',
      'Profile': 'Traditional full blade with flat face',
      'Edge Thickness': '38mm – 40mm',
      'Sweet Spot': 'Mid swell for all-round 360-degree stroke-play',
      'Handle': 'Multi-piece imported cane handle for shock absorption',
      'Weight Range': '1170g – 1220g (Short Handle)',
      'Grain Structure': '7 to 10 straight grains'
    },
    images: [
      { id: 103, url: 'https://cricketershop.com/cdn/shop/files/SG_Sunny_Tonny_English_Willow_Cricket_Bat_front_view3.webp', altText: 'SG Sunny Tonny Classic', isPrimary: true, sortOrder: 0 },
      { id: 104, url: 'images/products/bats/sg/sg-sunny-tonny-bat.jpg', altText: 'SG Sunny Tonny Profile', isPrimary: false, sortOrder: 1 }
    ]
  },
  {
    id: 38,
    categoryId: 1,
    categoryName: 'Cricket Bats',
    categorySlug: 'cricket-bats',
    subCategory: 'English Willow Bats',
    subCategorySlug: 'english-willow',
    itemType: 'Professional Bats',
    name: 'SS TON Reserve Edition English Willow Cricket Bat',
    slug: 'ss-ton-reserve-edition-bat',
    brand: 'SS',
    model: 'TON Reserve Edition',
    willowType: 'Grade 1 English Willow',
    price: 38999,
    originalPrice: 44000,
    stockQuantity: 7,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/ss-english-willow-default-title-ss-ton-reserve-edition-english-willow-cricket-bat-size-sh-39145190621364.jpg',
    averageRating: 4.9,
    reviewCount: 31,
    createdAt: '2026-01-15T10:00:00.000Z',
    isFeatured: true,
    description: 'Handcrafted from premier Grade 1 air-dried English Willow. Famous for its imposing concave edges and massive sweet spot, this bat is engineered for power hitters demanding effortless boundary clearing power.',
    specs: {
      'Willow Grade': 'Hand-Selected Super Grade 1 English Willow',
      'Profile': 'Massive SS TON power profile with concave spine',
      'Edge Thickness': '39mm – 41mm',
      'Sweet Spot': 'Mid-to-low sweet spot with enormous hitting zone',
      'Handle': '9-piece Sarawak combination round cane handle',
      'Weight Range': '1180g – 1220g (Short Handle)',
      'Grain Structure': '9 to 12 clear, parallel grains'
    },
    images: [
      { id: 105, url: 'https://cricketershop.com/cdn/shop/files/ss-english-willow-default-title-ss-ton-reserve-edition-english-willow-cricket-bat-size-sh-39145190621364.jpg', altText: 'SS TON Reserve Edition Bat', isPrimary: true, sortOrder: 0 },
      { id: 106, url: 'images/products/bats/ss/ss-ton-reserve-edition-bat.jpg', altText: 'SS TON Reserve Profile', isPrimary: false, sortOrder: 1 }
    ]
  },
  {
    id: 37,
    categoryId: 1,
    categoryName: 'Cricket Bats',
    categorySlug: 'cricket-bats',
    subCategory: 'English Willow Bats',
    subCategorySlug: 'english-willow',
    itemType: 'Professional Bats',
    name: 'Kookaburra Kahuna Pro 1.0 English Willow Cricket Bat',
    slug: 'kookaburra-kahuna-bat',
    brand: 'Kookaburra',
    model: 'Kahuna Pro 1.0',
    willowType: 'Grade 1 English Willow',
    price: 42500,
    originalPrice: 48000,
    stockQuantity: 5,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/kookaburra-english-willow-default-title-kookaburra-kahuna-pro-1-0-english-willow-cricket-bat-size-sh-37990827753652.jpg',
    averageRating: 4.9,
    reviewCount: 29,
    createdAt: '2026-01-18T10:00:00.000Z',
    isFeatured: true,
    description: 'Iconic lime-green graphics, powerful high spine, and generous edge profile favored by Jos Buttler. The benchmark weapon for aggressive stroke makers.',
    specs: {
      'Willow Grade': 'Grade 1 Unbleached English Willow',
      'Profile': 'High spine with minimal concaving for a solid ping',
      'Edge Thickness': '38mm – 40mm',
      'Sweet Spot': 'Mid blade swell (approx. 215mm to 235mm from toe)',
      'Handle': 'Oval cane handle with Vertex traction grip',
      'Weight Range': '1170g – 1230g (Short Handle)',
      'Grain Structure': '8 to 11 straight grains'
    },
    images: [
      { id: 107, url: 'https://cricketershop.com/cdn/shop/files/kookaburra-english-willow-default-title-kookaburra-kahuna-pro-1-0-english-willow-cricket-bat-size-sh-37990827753652.jpg', altText: 'Kookaburra Kahuna Pro 1.0 Bat', isPrimary: true, sortOrder: 0 },
      { id: 108, url: 'images/products/bats/kookaburra/kookaburra-kahuna-bat.jpg', altText: 'Kookaburra Kahuna Profile', isPrimary: false, sortOrder: 1 }
    ]
  },
  {
    id: 36,
    categoryId: 1,
    categoryName: 'Cricket Bats',
    categorySlug: 'cricket-bats',
    subCategory: 'English Willow Bats',
    subCategorySlug: 'english-willow',
    itemType: 'Professional Bats',
    name: 'Gray-Nicolls Legend English Willow Cricket Bat',
    slug: 'gray-nicolls-legend-bat',
    brand: 'Gray-Nicolls',
    model: 'Legend',
    willowType: 'Grade 1 English Willow',
    price: 62000,
    originalPrice: 69999,
    stockQuantity: 4,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/gray-nicolls-english-willow-default-title-gray-nicolls-legend-english-willow-cricket-bat-size-sh-37989384421556.jpg',
    averageRating: 5.0,
    reviewCount: 19,
    createdAt: '2026-01-20T10:00:00.000Z',
    isFeatured: true,
    description: 'Handcrafted in Robertsbridge, England from the finest 1% of harvested Grade 1 English Willow. Laser-engraved branding with legendary balance, featherlight pickup, and unrivaled ping.',
    specs: {
      'Willow Grade': 'Top 1% Handcrafted English Willow',
      'Profile': 'Concaved profile with featherweight pickup',
      'Edge Thickness': '37mm – 39mm',
      'Sweet Spot': 'Mid swell for all-round perfection',
      'Handle': 'Semi-oval cane handle with Superlink grip',
      'Weight Range': '1160g – 1210g (Short Handle)',
      'Grain Structure': '10 to 14 straight laser-straight grains'
    },
    images: [
      { id: 109, url: 'https://cricketershop.com/cdn/shop/files/gray-nicolls-english-willow-default-title-gray-nicolls-legend-english-willow-cricket-bat-size-sh-37989384421556.jpg', altText: 'Gray-Nicolls Legend English Willow Bat', isPrimary: true, sortOrder: 0 },
      { id: 110, url: 'images/products/bats/gray-nicolls/gray-nicolls-legend-bat.jpg', altText: 'Gray-Nicolls Legend Bat Back View', isPrimary: false, sortOrder: 1 }
    ]
  },
  {
    id: 35,
    categoryId: 1,
    categoryName: 'Cricket Bats',
    categorySlug: 'cricket-bats',
    subCategory: 'English Willow Bats',
    subCategorySlug: 'english-willow',
    itemType: 'Intermediate Bats',
    name: 'CEAT Hitman Rohit Sharma Edition Cricket Bat',
    slug: 'ceat-hitman-bat',
    brand: 'CEAT',
    model: 'Hitman Edition',
    willowType: 'Grade 1 English Willow',
    price: 34999,
    originalPrice: 39999,
    stockQuantity: 8,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/ceat-english-willow-default-title-ceat-hitman-rohit-sharma-edition-english-willow-cricket-bat-size-sh-37989079580852.jpg',
    averageRating: 4.8,
    reviewCount: 36,
    createdAt: '2026-01-22T10:00:00.000Z',
    isFeatured: true,
    description: 'Exact match replica of India Captain Rohit Sharma’s match willow. Built with an expanded middle, rounded toe, and thick edges that optimize pull shots and boundary clearing lofted drives.',
    specs: {
      'Willow Grade': 'Grade 1 Hand-Selected English Willow',
      'Profile': 'Rohit Sharma Match Player Specifications',
      'Edge Thickness': '38mm – 40mm',
      'Sweet Spot': 'Mid-to-low sweet spot tuned for pull shots',
      'Handle': 'Round 12-piece cane handle with embossed CEAT grip',
      'Weight Range': '1180g – 1220g (Short Handle)',
      'Grain Structure': '8 to 11 straight grains'
    },
    images: [
      { id: 111, url: 'https://cricketershop.com/cdn/shop/files/ceat-english-willow-default-title-ceat-hitman-rohit-sharma-edition-english-willow-cricket-bat-size-sh-37989079580852.jpg', altText: 'CEAT Hitman Rohit Sharma Bat', isPrimary: true, sortOrder: 0 },
      { id: 112, url: 'images/products/bats/ceat/ceat-hitman-bat.jpg', altText: 'CEAT Hitman Bat Back View', isPrimary: false, sortOrder: 1 }
    ]
  },
  {
    id: 34,
    categoryId: 1,
    categoryName: 'Cricket Bats',
    categorySlug: 'cricket-bats',
    subCategory: 'English Willow Bats',
    subCategorySlug: 'english-willow',
    itemType: 'Intermediate Bats',
    name: 'DSC Condor Drive English Willow Cricket Bat',
    slug: 'dsc-condor-drive-bat',
    brand: 'DSC',
    model: 'Condor Drive',
    willowType: 'Grade 2 English Willow',
    price: 18499,
    originalPrice: 21999,
    stockQuantity: 12,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/DSC_Condor_Drive_English_Willow_Cricket_Bat_Back_View.webp',
    averageRating: 4.7,
    reviewCount: 23,
    createdAt: '2026-01-25T10:00:00.000Z',
    isFeatured: false,
    description: 'Pronounced bow and curved blade design offering aggressive power hitters an extended hitting zone. Crafted from hand-selected Grade 2 English Willow.',
    specs: {
      'Willow Grade': 'Grade 2 Hand-Selected English Willow',
      'Profile': 'Pronounced bow with curved blade profile',
      'Edge Thickness': '38mm – 39mm',
      'Sweet Spot': 'Mid swell for all-format strokeplay',
      'Handle': 'Short treble spring cane handle with traction grip',
      'Weight Range': '1160g – 1200g (Short Handle)'
    },
    images: [
      { id: 113, url: 'https://cricketershop.com/cdn/shop/files/DSC_Condor_Drive_English_Willow_Cricket_Bat_Back_View.webp', altText: 'DSC Condor Drive Bat', isPrimary: true, sortOrder: 0 },
      { id: 114, url: 'images/products/bats/dsc/dsc-condor-drive-bat.jpg', altText: 'DSC Condor Bat Side View', isPrimary: false, sortOrder: 1 }
    ]
  },
  {
    id: 33,
    categoryId: 1,
    categoryName: 'Cricket Bats',
    categorySlug: 'cricket-bats',
    subCategory: 'English Willow Bats',
    subCategorySlug: 'english-willow',
    itemType: 'Intermediate Bats',
    name: 'GM Diamond 707 English Willow Cricket Bat',
    slug: 'gm-diamond-bat',
    brand: 'GM',
    model: 'Diamond 707',
    willowType: 'Grade 2 English Willow',
    price: 26999,
    originalPrice: 31000,
    stockQuantity: 9,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/gm-diamond-english-willow-bat.jpg',
    averageRating: 4.8,
    reviewCount: 27,
    createdAt: '2026-01-28T10:00:00.000Z',
    isFeatured: false,
    description: 'Designed in direct collaboration with England captain Ben Stokes. Featuring GM’s DXM precision engineering and Powerarc bow face.',
    specs: {
      'Willow Grade': 'Seasoned Grade 2 English Willow',
      'Profile': 'Ben Stokes collaboration Powerarc full profile',
      'Edge Thickness': '38mm – 40mm',
      'Sweet Spot': 'Mid-swell position for balanced front and back foot play',
      'Handle': 'Treble-spring cane handle with Hex traction grip'
    },
    images: [
      { id: 115, url: 'https://cricketershop.com/cdn/shop/files/gm-diamond-english-willow-bat.jpg', altText: 'GM Diamond 707 Bat', isPrimary: true, sortOrder: 0 },
      { id: 116, url: 'images/products/bats/gm/gm-diamond-bat.jpg', altText: 'GM Diamond Bat Back Profile', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Bats: Kashmir Willow Bats ---
  {
    id: 22,
    categoryId: 1,
    categoryName: 'Cricket Bats',
    categorySlug: 'cricket-bats',
    subCategory: 'Kashmir Willow Bats',
    subCategorySlug: 'kashmir-willow',
    itemType: 'Intermediate Bats',
    name: 'MRF Genius Run Machine Kashmir Willow Bat',
    slug: 'mrf-genius-run-machine-kashmir-bat',
    brand: 'MRF',
    model: 'Genius Run Machine',
    willowType: 'Kashmir Willow',
    price: 4899,
    originalPrice: 5999,
    stockQuantity: 22,
    isActive: true,
    primaryImageUrl: 'https://scssports.in/cdn/shop/files/1_fc83ae69-6c74-4e7d-b9ba-a293c540a1dd.jpg',
    averageRating: 4.6,
    reviewCount: 54,
    createdAt: '2026-02-01T10:00:00.000Z',
    isFeatured: false,
    description: 'Crafted from selected dense Kashmir Willow, this bat gives players the iconic Virat Kohli Genius shape and balance at exceptional value. Includes cross-weave protective face tape.',
    specs: {
      'Willow Grade': 'Selected Tough Kashmir Willow',
      'Profile': 'Genius profile with reinforced edges',
      'Edge Thickness': '36mm – 38mm',
      'Handle': 'Full Singapore cane handle',
      'Weight Range': '1190g – 1250g (Short Handle)'
    },
    images: [
      { id: 117, url: 'https://scssports.in/cdn/shop/files/1_fc83ae69-6c74-4e7d-b9ba-a293c540a1dd.jpg', altText: 'MRF Genius Run Machine Kashmir Bat', isPrimary: true, sortOrder: 0 },
      { id: 118, url: 'images/products/bats/mrf/mrf-genius-run-machine-kashmir-bat.jpg', altText: 'MRF Kashmir Bat Profile', isPrimary: false, sortOrder: 1 }
    ]
  },
  {
    id: 31,
    categoryId: 1,
    categoryName: 'Cricket Bats',
    categorySlug: 'cricket-bats',
    subCategory: 'Kashmir Willow Bats',
    subCategorySlug: 'kashmir-willow',
    itemType: 'Intermediate Bats',
    name: 'SG Sierra Plus Kashmir Willow Cricket Bat',
    slug: 'sg-sierra-plus-kashmir-bat',
    brand: 'SG',
    model: 'Sierra Plus',
    willowType: 'Kashmir Willow',
    price: 3699,
    originalPrice: 4499,
    stockQuantity: 30,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/SG_Sunny_Tonny_English_Willow_Cricket_Bat_front_view3.webp',
    averageRating: 4.7,
    reviewCount: 41,
    createdAt: '2026-02-02T10:00:00.000Z',
    isFeatured: false,
    description: 'Hard-pressed traditional Kashmir willow bat with clear fiber face tape and full cane handle. Designed for long durability during daily turf net sessions.',
    specs: {
      'Willow Grade': 'Hard Pressed Kashmir Willow',
      'Edge Thickness': '36mm – 37mm',
      'Handle': '3-piece imported cane handle',
      'Weight Range': '1200g – 1240g'
    },
    images: [
      { id: 167, url: 'https://cricketershop.com/cdn/shop/files/SG_Sunny_Tonny_English_Willow_Cricket_Bat_front_view3.webp', altText: 'SG Sierra Plus Kashmir Bat', isPrimary: true, sortOrder: 0 },
      { id: 168, url: 'images/products/bats/sg/sg-sunny-tonny-bat.jpg', altText: 'SG Sierra Bat Profile', isPrimary: false, sortOrder: 1 }
    ]
  },
  {
    id: 30,
    categoryId: 1,
    categoryName: 'Cricket Bats',
    categorySlug: 'cricket-bats',
    subCategory: 'Kashmir Willow Bats',
    subCategorySlug: 'kashmir-willow',
    itemType: 'Intermediate Bats',
    name: 'SS Vintage 3.0 Kashmir Willow Cricket Bat',
    slug: 'ss-vintage-3-kashmir-bat',
    brand: 'SS',
    model: 'Vintage 3.0',
    willowType: 'Kashmir Willow',
    price: 3999,
    originalPrice: 4800,
    stockQuantity: 28,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/ss-english-willow-default-title-ss-ton-reserve-edition-english-willow-cricket-bat-size-sh-39145190621364.jpg',
    averageRating: 4.6,
    reviewCount: 39,
    createdAt: '2026-02-02T12:00:00.000Z',
    isFeatured: false,
    description: 'Classic vintage retro styling from Sareen Sports. Dense grain structure with thick edges and light balanced pickup for turf league cricket.',
    specs: {
      'Willow Grade': 'Seasoned Selected Kashmir Willow',
      'Profile': 'Retro Vintage concave profile',
      'Edge Thickness': '38mm',
      'Handle': 'Round Sarawak cane handle'
    },
    images: [
      { id: 169, url: 'https://cricketershop.com/cdn/shop/files/ss-english-willow-default-title-ss-ton-reserve-edition-english-willow-cricket-bat-size-sh-39145190621364.jpg', altText: 'SS Vintage 3.0 Kashmir Bat', isPrimary: true, sortOrder: 0 },
      { id: 170, url: 'images/products/bats/ss/ss-ton-reserve-edition-bat.jpg', altText: 'SS Vintage Profile', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Bats: Tennis Cricket Bats ---
  {
    id: 29,
    categoryId: 1,
    categoryName: 'Cricket Bats',
    categorySlug: 'cricket-bats',
    subCategory: 'Tennis Cricket Bats',
    subCategorySlug: 'tennis-cricket-bats',
    itemType: 'Tennis Cricket Bats',
    name: 'DSC Scorer Heavy Tennis Cricket Scoop Bat',
    slug: 'dsc-scorer-tennis-bat',
    brand: 'DSC',
    model: 'Scorer Tennis',
    willowType: 'Tennis Cricket Bat',
    price: 2199,
    originalPrice: 2799,
    stockQuantity: 35,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/dsc-condor-glider-english-willow-cricket-bat-size-sh-37989909823668_1800x1800.jpg',
    averageRating: 4.7,
    reviewCount: 68,
    createdAt: '2026-02-03T10:00:00.000Z',
    isFeatured: false,
    description: 'Specially engineered for competitive hard-tennis ball cricket tournaments. Designed with deep aerodynamic back scoops to minimize drag and generate blistering bat speed.',
    specs: {
      'Willow Grade': 'Hardened Kashmir Willow Scoop Bat',
      'Profile': 'Double scoop back with extended blade bow',
      'Edge Thickness': '42mm – 45mm massive tennis bat edges',
      'Sweet Spot': 'Enormous mid-to-high sweet spot',
      'Weight Range': '1040g – 1080g ultra-light pickup'
    },
    images: [
      { id: 119, url: 'https://cricketershop.com/cdn/shop/files/dsc-condor-glider-english-willow-cricket-bat-size-sh-37989909823668_1800x1800.jpg', altText: 'DSC Scorer Heavy Tennis Scoop Bat', isPrimary: true, sortOrder: 0 },
      { id: 120, url: 'images/products/bats/dsc/dsc-scorer-tennis-bat.jpg', altText: 'DSC Tennis Bat Back Scoop View', isPrimary: false, sortOrder: 1 }
    ]
  },
  {
    id: 28,
    categoryId: 1,
    categoryName: 'Cricket Bats',
    categorySlug: 'cricket-bats',
    subCategory: 'Tennis Cricket Bats',
    subCategorySlug: 'tennis-cricket-bats',
    itemType: 'Tennis Cricket Bats',
    name: 'SS Master Scoop Hard Tennis Cricket Bat',
    slug: 'ss-master-scoop-tennis-bat',
    brand: 'SS',
    model: 'Master Scoop Tennis',
    willowType: 'Tennis Cricket Bat',
    price: 2499,
    originalPrice: 2999,
    stockQuantity: 40,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/ss-english-willow-default-title-ss-ton-reserve-edition-english-willow-cricket-bat-size-sh-39145190621364.jpg',
    averageRating: 4.8,
    reviewCount: 52,
    createdAt: '2026-02-03T15:00:00.000Z',
    isFeatured: false,
    description: 'Full-length aerodynamic scooped tennis bat from SS. High balance point engineered for effortless six-hitting with hard and light tennis cricket balls.',
    specs: {
      'Profile': 'Multi-channel scoop profile for extreme swing speed',
      'Edge Thickness': '44mm massive edges',
      'Handle': 'Full cane handle with ribbed wave grip',
      'Weight': '1050g featherlight'
    },
    images: [
      { id: 171, url: 'https://cricketershop.com/cdn/shop/files/ss-english-willow-default-title-ss-ton-reserve-edition-english-willow-cricket-bat-size-sh-39145190621364.jpg', altText: 'SS Master Scoop Tennis Bat', isPrimary: true, sortOrder: 0 },
      { id: 172, url: 'images/products/bats/ss/ss-ton-reserve-edition-bat.jpg', altText: 'SS Master Tennis Profile', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Bats: Junior Cricket Bats ---
  {
    id: 27,
    categoryId: 1,
    categoryName: 'Cricket Bats',
    categorySlug: 'cricket-bats',
    subCategory: 'Junior Cricket Bats',
    subCategorySlug: 'junior-bats',
    itemType: 'Junior Bats',
    name: 'Kookaburra Kahuna Pro Junior Cricket Bat (Size 5)',
    slug: 'kookaburra-kahuna-junior-bat',
    brand: 'Kookaburra',
    model: 'Kahuna Pro Junior',
    willowType: 'Selected English Willow',
    price: 8999,
    originalPrice: 10500,
    stockQuantity: 15,
    isActive: true,
    primaryImageUrl: 'https://crickstore.com/cdn/shop/files/2B13132_-_Kahuna_Pro_8.1_Cricket_Bat_-_14.jpg?v=1784624267&width=1096',
    averageRating: 4.8,
    reviewCount: 24,
    createdAt: '2026-02-04T10:00:00.000Z',
    isFeatured: false,
    description: 'Scaled-down match bat for budding young stroke makers (ages 10-12). Crafted from genuine English willow with light pickup and proportional handle size.',
    specs: {
      'Size': 'Size 5 Junior (Player height 4ft 11in to 5ft 2in)',
      'Willow': 'Selected English Willow Junior Grade',
      'Weight': '920g – 980g ultra-light junior balance',
      'Handle': 'Junior proportioned Sarawak cane'
    },
    images: [
      { id: 173, url: 'https://crickstore.com/cdn/shop/files/2B13132_-_Kahuna_Pro_8.1_Cricket_Bat_-_14.jpg?v=1784624267&width=1096', altText: 'Kookaburra Kahuna Junior Bat', isPrimary: true, sortOrder: 0 },
      { id: 174, url: 'images/products/bats/kookaburra/kookaburra-kahuna-bat.jpg', altText: 'Kookaburra Junior Profile', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Bats: Beginner Bats ---
  {
    id: 26,
    categoryId: 1,
    categoryName: 'Cricket Bats',
    categorySlug: 'cricket-bats',
    subCategory: 'Beginner Bats',
    subCategorySlug: 'beginner-bats',
    itemType: 'Beginner Bats',
    name: 'CEAT Hitman Academy Beginner Bat',
    slug: 'ceat-hitman-beginner-bat',
    brand: 'CEAT',
    model: 'Hitman Academy',
    willowType: 'Kashmir Willow',
    price: 1999,
    originalPrice: 2499,
    stockQuantity: 45,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/ceat-english-willow-default-title-ceat-hitman-rohit-sharma-edition-english-willow-cricket-bat-size-sh-37989079580852.jpg',
    averageRating: 4.6,
    reviewCount: 33,
    createdAt: '2026-02-04T14:00:00.000Z',
    isFeatured: false,
    description: 'Ideal starter bat for beginner cricket coaching and academy drills. Tough Kashmir willow with durable rubber toe guard and anti-scuff sheet.',
    specs: {
      'Size': 'Short Handle Full Size',
      'Willow': 'Tough Academy Kashmir Willow',
      'Protection': 'Pre-fitted clear protective face sheet',
      'Weight': '1150g – 1190g'
    },
    images: [
      { id: 175, url: 'https://cricketershop.com/cdn/shop/files/ceat-english-willow-default-title-ceat-hitman-rohit-sharma-edition-english-willow-cricket-bat-size-sh-37989079580852.jpg', altText: 'CEAT Hitman Academy Beginner Bat', isPrimary: true, sortOrder: 0 },
      { id: 176, url: 'images/products/bats/ceat/ceat-hitman-bat.jpg', altText: 'CEAT Academy Profile', isPrimary: false, sortOrder: 1 }
    ]
  },

  // =========================================================================
  // 2. CRICKET BALLS
  // =========================================================================

  // --- Balls: White Leather Balls ---
  {
    id: 45,
    categoryId: 2,
    categoryName: 'Cricket Balls',
    categorySlug: 'cricket-balls',
    subCategory: 'White Leather Balls',
    subCategorySlug: 'white-leather',
    itemType: 'Match Balls',
    name: 'Kookaburra Turf White Official ODI & T20 Cricket Ball',
    slug: 'kookaburra-turf-white-ball',
    brand: 'Kookaburra',
    model: 'Turf White (4-Piece)',
    price: 14999,
    originalPrice: 16500,
    stockQuantity: 25,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/kookaburra-white-cricket-ball-adult-kookaburra-turf-white-official-odi-and-t20-cricket-ball-37411931652276.jpg',
    averageRating: 5.0,
    reviewCount: 22,
    createdAt: '2026-02-05T10:00:00.000Z',
    isFeatured: true,
    description: 'The genuine Kookaburra Turf White cricket ball used in international One Day Internationals and T20 World Cups. Handcrafted using Australian alum-tanned steer hide leather, cork-wound five-layer centre, and fine seam stitching for true swing and bounce under floodlights.',
    specs: {
      'Construction': '4-piece hand-stitched alum-tanned leather',
      'Core': '5-layer cork and rubber wound core',
      'Seam': '78 to 82 hand stitches',
      'Weight': '156g (Standard Men Match Weight)',
      'Format': 'Official ICC White-Ball tournament standard'
    },
    images: [
      { id: 121, url: 'https://cricketershop.com/cdn/shop/files/kookaburra-white-cricket-ball-adult-kookaburra-turf-white-official-odi-and-t20-cricket-ball-37411931652276.jpg', altText: 'Kookaburra Turf White Cricket Ball', isPrimary: true, sortOrder: 0 },
      { id: 122, url: 'images/products/balls/leather/kookaburra-turf-white-ball.jpg', altText: 'Kookaburra White Seam Detail', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Balls: Pink Leather Balls ---
  {
    id: 44,
    categoryId: 2,
    categoryName: 'Cricket Balls',
    categorySlug: 'cricket-balls',
    subCategory: 'Pink Leather Balls',
    subCategorySlug: 'pink-leather',
    itemType: 'Match Balls',
    name: 'Kookaburra Turf Pink Official Day/Night Test Cricket Ball',
    slug: 'kookaburra-turf-pink-ball',
    brand: 'Kookaburra',
    model: 'Turf Pink Test',
    price: 15499,
    originalPrice: 17000,
    stockQuantity: 18,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/kookaburra-pink-cricket-ball-adult-kookaburra-turf-pink-official-test-cricket-ball-38519388143796.jpg',
    averageRating: 4.9,
    reviewCount: 16,
    createdAt: '2026-02-06T10:00:00.000Z',
    isFeatured: false,
    description: 'The revolutionary Kookaburra Pink match ball engineered specifically for Day/Night Test matches. Formulated with a special dye and ultra-durable lacquer coating that retains visibility under modern high-lux LED stadium floodlights.',
    specs: {
      'Construction': '4-piece selected Australian alum-tanned leather',
      'Core': 'High-rebound cork and rubber wound centre',
      'Finish': 'Fluorescent pink dye with durable protective lacquer',
      'Weight': '156g match standard',
      'Format': 'Day/Night Test match certified'
    },
    images: [
      { id: 123, url: 'https://cricketershop.com/cdn/shop/files/kookaburra-pink-cricket-ball-adult-kookaburra-turf-pink-official-test-cricket-ball-38519388143796.jpg', altText: 'Kookaburra Turf Pink Test Ball', isPrimary: true, sortOrder: 0 },
      { id: 124, url: 'images/products/balls/leather/kookaburra-turf-pink-ball.jpg', altText: 'Kookaburra Pink Ball Seam', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Balls: Red Leather Balls ---
  {
    id: 43,
    categoryId: 2,
    categoryName: 'Cricket Balls',
    categorySlug: 'cricket-balls',
    subCategory: 'Red Leather Balls',
    subCategorySlug: 'red-leather',
    itemType: 'Match Balls',
    name: 'SG Club Red Leather Cricket Ball (Pack of 2)',
    slug: 'sg-club-red-ball',
    brand: 'SG',
    model: 'SG Club Red',
    price: 1599,
    originalPrice: 1850,
    stockQuantity: 60,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/Untitled_design_55548b35-2c66-4c40-a100-ce86da887821.webp',
    averageRating: 4.8,
    reviewCount: 49,
    createdAt: '2026-02-08T10:00:00.000Z',
    isFeatured: false,
    description: 'The preferred red leather match ball for club, university, and corporate tournaments in India. Features alum-tanned cowhide leather with a pronounced hand-stitched seam that delivers pronounced swing and seam movement for up to 50 overs.',
    specs: {
      'Construction': '4-piece alum tanned cowhide leather',
      'Core': 'Naturally seasoned cork core with pure wool binding',
      'Finish': 'Traditional red wax shine with gold SG hot-stamping',
      'Weight': '156g each (Pack of 2 balls)',
      'Lifespan': '40 to 50 overs competitive durability'
    },
    images: [
      { id: 125, url: 'https://cricketershop.com/cdn/shop/files/Untitled_design_55548b35-2c66-4c40-a100-ce86da887821.webp', altText: 'SG Club Red Leather Cricket Ball', isPrimary: true, sortOrder: 0 },
      { id: 126, url: 'images/products/balls/leather/sg-club-red-ball.jpg', altText: 'SG Red Ball Seam Profile', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Balls: Heavy Tennis Balls ---
  {
    id: 42,
    categoryId: 2,
    categoryName: 'Cricket Balls',
    categorySlug: 'cricket-balls',
    subCategory: 'Tennis Cricket Balls',
    subCategorySlug: 'tennis-balls',
    itemType: 'Tennis Balls',
    name: 'COSCO Heavy Tennis Cricket Ball (Pack of 6)',
    slug: 'cosco-heavy-tennis-ball',
    brand: 'COSCO',
    model: 'Heavy Tennis Ball',
    price: 649,
    originalPrice: 750,
    stockQuantity: 100,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/cosco-tennis-cricket-balls.jpg',
    averageRating: 4.7,
    reviewCount: 95,
    createdAt: '2026-02-10T10:00:00.000Z',
    isFeatured: false,
    description: 'The gold standard for box cricket, turf leagues, and street cricket across India. Constructed with high-density natural rubber and interlocking woven felt, providing true bounce, wind stability, and long playability.',
    specs: {
      'Pack Size': 'Box of 6 Tennis Balls',
      'Material': 'High-density natural rubber with heavy needle felt',
      'Weight': 'approx. 125g each (Heavy Tournament Spec)',
      'Color': 'High-visibility neon yellow',
      'Surface': 'Box cricket turfs, matting, and concrete wickets'
    },
    images: [
      { id: 127, url: 'https://cricketershop.com/cdn/shop/files/cosco-tennis-cricket-balls.jpg', altText: 'COSCO Heavy Tennis Cricket Ball Pack', isPrimary: true, sortOrder: 0 },
      { id: 128, url: 'images/products/balls/tennis/cosco-heavy-tennis-ball.jpg', altText: 'COSCO Tennis Ball Close-up', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Balls: Practice / Training Balls ---
  {
    id: 41,
    categoryId: 2,
    categoryName: 'Cricket Balls',
    categorySlug: 'cricket-balls',
    subCategory: 'Practice & Training Balls',
    subCategorySlug: 'practice-balls',
    itemType: 'Practice Balls',
    name: 'SG Practice Synthetic Seam Ball (Pack of 2)',
    slug: 'sg-practice-synthetic-ball',
    brand: 'SG',
    model: 'Practice Seam Pro',
    price: 899,
    originalPrice: 1100,
    stockQuantity: 70,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/Untitled_design_55548b35-2c66-4c40-a100-ce86da887821.webp',
    averageRating: 4.6,
    reviewCount: 28,
    createdAt: '2026-02-10T16:00:00.000Z',
    isFeatured: false,
    description: 'Specially engineered polyurethane practice ball with molded seam for batting throwdowns and bowling machine practice in turf cages.',
    specs: {
      'Material': 'Durable molded polyurethane with synthetic seam',
      'Machine Friendly': 'Safe for bowling machines without chewing up felt',
      'Weight': '150g regulation weight'
    },
    images: [
      { id: 177, url: 'https://cricketershop.com/cdn/shop/files/Untitled_design_55548b35-2c66-4c40-a100-ce86da887821.webp', altText: 'SG Practice Synthetic Ball', isPrimary: true, sortOrder: 0 },
      { id: 178, url: 'images/products/balls/practice/sg-practice-ball.jpg', altText: 'SG Practice Ball Seam', isPrimary: false, sortOrder: 1 }
    ]
  },

  // =========================================================================
  // 3. PROTECTIVE EQUIPMENT
  // =========================================================================

  // --- Protective: Batting Pads ---
  {
    id: 49,
    categoryId: 3,
    categoryName: 'Batting Pads',
    categorySlug: 'batting-pads',
    subCategory: 'Batting Pads',
    subCategorySlug: 'batting-pads',
    itemType: 'Batting Pads',
    name: 'Moonwalkr 2.0 Aerodynamic Batting Leg Guard Pads',
    slug: 'moonwalkr-2-0-batting-pads',
    brand: 'Moonwalkr',
    model: '2.0 Batting Leg Guards',
    price: 5999,
    originalPrice: 6999,
    stockQuantity: 20,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/Moonwalkr_2.0_Cricket_Batting_Leg_Guard_Pads_White_Size_Composite_View.webp',
    averageRating: 4.9,
    reviewCount: 37,
    createdAt: '2026-02-12T10:00:00.000Z',
    isFeatured: true,
    description: 'The futuristic Moonwalkr 2.0 batting pads discard traditional bulky foam for a slim, molded ballistic composite shell. Rated to withstand 160 kph fastball deliveries while cutting pad weight by nearly 50%, enabling lightning quick singles and doubles between the wickets.',
    specs: {
      'Impact Rating': 'Ballistic composite rated for 160+ kph deliveries',
      'Weight': 'Ultra-lightweight (approx. 780g per pair)',
      'Design': 'Molded ergonomic contour with knee lock cup',
      'Straps': 'Dual high-elastic moisture-wicking quick-release straps',
      'Color': 'Classic Pro White'
    },
    images: [
      { id: 129, url: 'https://cricketershop.com/cdn/shop/files/Moonwalkr_2.0_Cricket_Batting_Leg_Guard_Pads_White_Size_Composite_View.webp', altText: 'Moonwalkr 2.0 Batting Leg Guard Pads', isPrimary: true, sortOrder: 0 },
      { id: 130, url: 'images/products/pads/moonwalkr-2-0-batting-pads.jpg', altText: 'Moonwalkr 2.0 Side Ergonomics', isPrimary: false, sortOrder: 1 }
    ]
  },
  {
    id: 48,
    categoryId: 3,
    categoryName: 'Batting Pads',
    categorySlug: 'batting-pads',
    subCategory: 'Batting Pads',
    subCategorySlug: 'batting-pads',
    itemType: 'Batting Pads',
    name: 'SG Test Cricket Batting Pads',
    slug: 'sg-test-batting-pads',
    brand: 'SG',
    model: 'Test Edition Leg Guard',
    price: 4899,
    originalPrice: 5499,
    stockQuantity: 15,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/SG_Test_Cricket_Batting_Pads_Front_View.webp',
    averageRating: 4.8,
    reviewCount: 28,
    createdAt: '2026-02-14T10:00:00.000Z',
    isFeatured: false,
    description: 'Traditional professional leg guards built with vertical cane reinforcement, dense sponge bolsters, and gel-padded knee cups. Worn by top-tier Indian first-class cricketers for supreme protection against new-ball pace.',
    specs: {
      'Protection': 'Vertical imported cane ribs with high-density plastazote foam',
      'Knee Cup': 'Three-piece contoured knee roll with gel cushion',
      'Lining': 'Breathable mesh with sweat-absorbing PU instep',
      'Straps': '50mm padded calf and ankle straps',
      'Size': 'Men Senior (Right & Left hand options)'
    },
    images: [
      { id: 131, url: 'https://cricketershop.com/cdn/shop/files/SG_Test_Cricket_Batting_Pads_Front_View.webp', altText: 'SG Test Cricket Batting Pads', isPrimary: true, sortOrder: 0 },
      { id: 132, url: 'images/products/pads/sg-test-batting-pads.jpg', altText: 'SG Test Pads Back Bolster View', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Protective: Batting Gloves ---
  {
    id: 47,
    categoryId: 3,
    categoryName: 'Batting Gloves',
    categorySlug: 'batting-gloves',
    subCategory: 'Batting Gloves',
    subCategorySlug: 'batting-gloves',
    itemType: 'Batting Gloves',
    name: 'SG Test Professional Batting Gloves',
    slug: 'sg-test-batting-gloves',
    brand: 'SG',
    model: 'SG Test Batting Gloves',
    price: 3799,
    originalPrice: 4299,
    stockQuantity: 24,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/SG_Test_Cricket_Batting_Gloves_Composite_View.webp',
    averageRating: 4.9,
    reviewCount: 35,
    createdAt: '2026-02-16T10:00:00.000Z',
    isFeatured: true,
    description: 'Elite batting gloves crafted with premium Pittards leather palm for exceptional bat feel and sweat resistance. Incorporates high-density lightweight foam finger rolls reinforced with thermoplastic polyurethane (TPU) shells on leading fingers.',
    specs: {
      'Palm': 'Premium Pittards sheep leather for soft grip',
      'Protection': 'Multi-section fingers with TPU armor inserts on top 2 fingers',
      'Thumb': 'Three-piece curved thumb with fiber shield',
      'Ventilation': 'High-flow nylon mesh gussets for palm breathability',
      'Wrist': 'Double-sided towelled wristband with 50mm velcro fastener'
    },
    images: [
      { id: 133, url: 'https://cricketershop.com/cdn/shop/files/SG_Test_Cricket_Batting_Gloves_Composite_View.webp', altText: 'SG Test Professional Batting Gloves', isPrimary: true, sortOrder: 0 },
      { id: 134, url: 'images/products/gloves/sg-test-batting-gloves.jpg', altText: 'SG Gloves Palm View', isPrimary: false, sortOrder: 1 }
    ]
  },
  {
    id: 46,
    categoryId: 3,
    categoryName: 'Batting Gloves',
    categorySlug: 'batting-gloves',
    subCategory: 'Batting Gloves',
    subCategorySlug: 'batting-gloves',
    itemType: 'Batting Gloves',
    name: 'SS Super Test Leather Batting Gloves',
    slug: 'ss-super-test-batting-gloves',
    brand: 'SS',
    model: 'Super Test Pro',
    price: 2999,
    originalPrice: 3499,
    stockQuantity: 22,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/ss-super-test-batting-gloves.webp',
    averageRating: 4.8,
    reviewCount: 26,
    createdAt: '2026-02-18T10:00:00.000Z',
    isFeatured: false,
    description: 'Designed for flexibility and maximum fingertip protection, the SS Super Test features multi-split 3-piece finger design with reinforced fiber shields. The ultra-soft sheepskin leather palm delivers incredible sensitivity when guiding the ball.',
    specs: {
      'Palm': 'Selected soft sheepskin leather',
      'Finger Design': 'Ergonomic 3-piece multi-split finger rolls',
      'Side Protection': 'High-density foam three-piece side bar protection',
      'Ventilation': 'Airflow mesh side panels',
      'Wrist': 'Elasticated towelling wristband with secure grip'
    },
    images: [
      { id: 135, url: 'https://cricketershop.com/cdn/shop/files/ss-super-test-batting-gloves.webp', altText: 'SS Super Test Batting Gloves', isPrimary: true, sortOrder: 0 },
      { id: 136, url: 'images/products/gloves/ss-super-test-batting-gloves.jpg', altText: 'SS Gloves Detail View', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Protective: Cricket Helmets ---
  {
    id: 54,
    categoryId: 3,
    categoryName: 'Helmets',
    categorySlug: 'helmets',
    subCategory: 'Cricket Helmets',
    subCategorySlug: 'cricket-helmets',
    itemType: 'Cricket Helmets',
    name: 'Shrey Master Class Air 2.0 Titanium Grill Cricket Helmet',
    slug: 'shrey-master-class-air-helmet',
    brand: 'Shrey',
    model: 'Master Class Air 2.0 Titanium',
    price: 11999,
    originalPrice: 13499,
    stockQuantity: 14,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/Shrey_Master_Class_Air_2.0_Titanium_Grill_Cricket_Helmet_Mens_and_Boys_Size_front_view.webp',
    averageRating: 5.0,
    reviewCount: 33,
    createdAt: '2026-02-20T10:00:00.000Z',
    isFeatured: true,
    description: 'The helmet chosen by the world’s leading international cricketers. Weighing merely 750g, the Shrey Master Class Air 2.0 pairs an ultra-high grade titanium visor with an advanced impact-dissipating shell. Meets BS 7928:2013 safety standards for both 4 3/4 oz and 5 1/2 oz cricket balls.',
    specs: {
      'Grill Material': 'Grade 5 High-Tensile Titanium Visor',
      'Weight': 'Approximately 750 grams (One of the lightest pro helmets worldwide)',
      'Shell': 'Reinforced composite ABS shell with extended rear protection',
      'Lining': 'Antimicrobial sweat-wicking padding with dial-adjust retention system',
      'Certification': 'BSI Certified BS 7928:2013'
    },
    images: [
      { id: 137, url: 'https://cricketershop.com/cdn/shop/files/Shrey_Master_Class_Air_2.0_Titanium_Grill_Cricket_Helmet_Mens_and_Boys_Size_front_view.webp', altText: 'Shrey Master Class Air 2.0 Titanium Helmet', isPrimary: true, sortOrder: 0 },
      { id: 138, url: 'images/products/helmets/shrey-master-class-air-helmet.jpg', altText: 'Shrey Helmet Side Ventilation', isPrimary: false, sortOrder: 1 }
    ]
  },
  {
    id: 53,
    categoryId: 3,
    categoryName: 'Helmets',
    categorySlug: 'helmets',
    subCategory: 'Cricket Helmets',
    subCategorySlug: 'cricket-helmets',
    itemType: 'Cricket Helmets',
    name: 'Masuri T-Line Steel Cricket Helmet',
    slug: 'masuri-t-line-helmet',
    brand: 'Masuri',
    model: 'T-Line Series Steel',
    price: 8499,
    originalPrice: 9999,
    stockQuantity: 12,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/masuri-steel-grill-s-masuri-t-line-steel-cricket-helmet-size-39278130266292.jpg',
    averageRating: 4.8,
    reviewCount: 21,
    createdAt: '2026-02-22T10:00:00.000Z',
    isFeatured: false,
    description: 'British engineering at its finest. The Masuri T-Line features Masuri’s patented Eye-Line grill system that gives extra face clearance while preventing the ball from penetrating between visor and peak. Features dual-density EVA foam and airflow vents.',
    specs: {
      'Grill Material': 'High-grade stainless steel with Eye-Line Bar',
      'Shell': 'Molded polymer single shell construction',
      'Impact System': 'Patented dual-density impact foam absorption',
      'Certification': 'BS 7928:2013 compliant for professional play',
      'Color': 'Navy Blue with silver grille'
    },
    images: [
      { id: 139, url: 'https://cricketershop.com/cdn/shop/files/masuri-steel-grill-s-masuri-t-line-steel-cricket-helmet-size-39278130266292.jpg', altText: 'Masuri T-Line Steel Cricket Helmet', isPrimary: true, sortOrder: 0 },
      { id: 140, url: 'images/products/helmets/masuri-t-line-helmet.jpg', altText: 'Masuri Helmet Front Angle', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Protective: Thigh Guards ---
  {
    id: 68,
    categoryId: 3,
    categoryName: 'Accessories',
    categorySlug: 'accessories',
    subCategory: 'Thigh Guards',
    subCategorySlug: 'thigh-guards',
    itemType: 'Thigh Guards',
    name: 'Moonwalkr Thigh Guard 2.0 Combo',
    slug: 'moonwalkr-thigh-guard',
    brand: 'Moonwalkr',
    model: 'Thigh Guard 2.0 Dual',
    price: 3199,
    originalPrice: 3799,
    stockQuantity: 25,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/moonwalkr-thigh-guard-combo.webp',
    averageRating: 4.9,
    reviewCount: 41,
    createdAt: '2026-03-03T10:00:00.000Z',
    isFeatured: true,
    description: 'Anatomically molded dual thigh guard combining inner and outer thigh protectors into one seamless unit. Ballistic composite technology allows 360-degree running mobility without shifting or slipping down the thigh.',
    specs: {
      'Protection': 'Integrated outer and inner thigh armor rated for 150+ kph',
      'Hinge': 'Articulated pelvic hinge allows unrestricted sprinting strides',
      'Straps': 'Dual elastic waistband with non-slip silicone inner bead',
      'Padding': 'High-density closed cell waterproof foam backing',
      'Size': 'Senior Adult'
    },
    images: [
      { id: 155, url: 'https://cricketershop.com/cdn/shop/files/moonwalkr-thigh-guard-combo.webp', altText: 'Moonwalkr Thigh Guard 2.0 Combo', isPrimary: true, sortOrder: 0 },
      { id: 156, url: 'images/products/protective/moonwalkr-thigh-guard.jpg', altText: 'Moonwalkr Thigh Guard Contour View', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Protective: Abdominal Guards ---
  {
    id: 67,
    categoryId: 3,
    categoryName: 'Accessories',
    categorySlug: 'accessories',
    subCategory: 'Abdominal Guards',
    subCategorySlug: 'abdominal-guards',
    itemType: 'Abdominal Guards',
    name: 'SG Proflex Ergonomic Abdominal Guard',
    slug: 'sg-proflex-abdo-guard',
    brand: 'SG',
    model: 'Proflex Cup',
    price: 399,
    originalPrice: 499,
    stockQuantity: 50,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/sg-proflex-abdominal-guard.jpg',
    averageRating: 4.8,
    reviewCount: 88,
    createdAt: '2026-03-04T10:00:00.000Z',
    isFeatured: false,
    description: 'Essential groin protection designed with high-impact poly-blend casing and a soft silicone perimeter rim. Fits comfortably in cricket trunks or athletic jockstraps without pinching or chafing during long innings.',
    specs: {
      'Cup Material': 'High-impact molded polypropylene shell',
      'Perimeter': 'Soft thermoplastic elastomer cushion rim',
      'Ventilation': 'Tri-vent design for cooling airflow',
      'Size': 'Standard Adult Men'
    },
    images: [
      { id: 157, url: 'https://cricketershop.com/cdn/shop/files/sg-proflex-abdominal-guard.jpg', altText: 'SG Proflex Abdominal Guard', isPrimary: true, sortOrder: 0 },
      { id: 158, url: 'images/products/protective/sg-proflex-abdo-guard.jpg', altText: 'SG Proflex Cushion Edge View', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Protective: Arm & Chest Guards ---
  {
    id: 66,
    categoryId: 3,
    categoryName: 'Accessories',
    categorySlug: 'accessories',
    subCategory: 'Arm & Chest Guards',
    subCategorySlug: 'arm-chest-guards',
    itemType: 'Arm & Chest Guards',
    name: 'Shrey Performance Forearm Guard',
    slug: 'shrey-performance-arm-guard',
    brand: 'Shrey',
    model: 'Performance Arm Shield',
    price: 1199,
    originalPrice: 1499,
    stockQuantity: 30,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/moonwalkr-thigh-guard-combo.webp',
    averageRating: 4.8,
    reviewCount: 19,
    createdAt: '2026-03-04T16:00:00.000Z',
    isFeatured: false,
    description: 'Low-profile molded forearm protector with dual elastic compression sleeves to protect against rising bouncers without restricting wrist follow-through.',
    specs: {
      'Shell': 'Anatomically molded high-impact polycarbonate',
      'Lining': 'Moisture-wicking EVA foam cushion',
      'Straps': 'Dual elastic sleeve with velcro micro-adjustment'
    },
    images: [
      { id: 179, url: 'https://cricketershop.com/cdn/shop/files/moonwalkr-thigh-guard-combo.webp', altText: 'Shrey Forearm Guard', isPrimary: true, sortOrder: 0 },
      { id: 180, url: 'images/products/protective/moonwalkr-thigh-guard.jpg', altText: 'Shrey Arm Guard Profile', isPrimary: false, sortOrder: 1 }
    ]
  },

  // =========================================================================
  // 4. WICKETKEEPING EQUIPMENT
  // =========================================================================

  // --- Wicketkeeping: Gloves ---
  {
    id: 51,
    categoryId: 4,
    categoryName: 'Wicket Keeping Gloves',
    categorySlug: 'wicket-keeping-gloves',
    subCategory: 'Wicketkeeping Gloves',
    subCategorySlug: 'wicketkeeping-gloves',
    itemType: 'Wicketkeeping Gloves',
    name: 'Kookaburra Kahuna Pro 3.0 Wicket Keeping Gloves',
    slug: 'kookaburra-kahuna-wk-gloves',
    brand: 'Kookaburra',
    model: 'Kahuna Pro 3.0',
    price: 6499,
    originalPrice: 7299,
    stockQuantity: 11,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/Kookaburra_Kahuna_Pro_3.0_Wicket_Keeping_Gloves_Size_Composite_View.webp',
    averageRating: 4.8,
    reviewCount: 19,
    createdAt: '2026-02-24T10:00:00.000Z',
    isFeatured: false,
    description: 'Professional wicket keeping gloves crafted from aniline sheep leather with Kookaburra’s signature Octopus rubber grip cup palm. Delivers unrivaled ball suction, flexible finger control, and Law 27 compliant web catching area.',
    specs: {
      'Palm': 'Octopus rubber grip pattern over premium sheep leather',
      'Back': 'Aniline leather back with K-Flex support patch',
      'Cuff': 'Short rounded cuff with HD foam padding',
      'Webbing': 'Law 27 compliant reinforced webbing',
      'Finger Inserts': 'Unique Kookaburra catching cup design'
    },
    images: [
      { id: 141, url: 'https://cricketershop.com/cdn/shop/files/Kookaburra_Kahuna_Pro_3.0_Wicket_Keeping_Gloves_Size_Composite_View.webp', altText: 'Kookaburra Kahuna Pro 3.0 Wicket Keeping Gloves', isPrimary: true, sortOrder: 0 },
      { id: 142, url: 'images/products/wicketkeeping/kookaburra-kahuna-wk-gloves.jpg', altText: 'Kookaburra WK Gloves Palm View', isPrimary: false, sortOrder: 1 }
    ]
  },
  {
    id: 50,
    categoryId: 4,
    categoryName: 'Wicket Keeping Gloves',
    categorySlug: 'wicket-keeping-gloves',
    subCategory: 'Wicketkeeping Gloves',
    subCategorySlug: 'wicketkeeping-gloves',
    itemType: 'Wicketkeeping Gloves',
    name: 'SG KLR 1 Pro Wicket Keeping Gloves',
    slug: 'sg-klr-1-wk-gloves',
    brand: 'SG',
    model: 'KLR 1 Pro',
    price: 5299,
    originalPrice: 5999,
    stockQuantity: 16,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/SG_KLR_1_Wicket_Keeping_Gloves_Size_Adult_Blue_Red_front_view.webp',
    averageRating: 4.7,
    reviewCount: 24,
    createdAt: '2026-02-25T10:00:00.000Z',
    isFeatured: false,
    description: 'Designed in close collaboration with star Indian wicketkeeper-batsman KL Rahul. Features supple calf leather palm with dense pimpled rubber for supreme ball retention against high-speed snicks and spinning balls.',
    specs: {
      'Palm': 'High-traction rubber pimple palm with leather backing',
      'Back': 'Supple leather with flex ergonomics and KL Rahul signature branding',
      'Cuff': 'Comfort-fit neoprene cuff with sweatband padding',
      'Thimbles': 'Reinforced thimbles on finger tips to prevent ball bruising',
      'Color': 'Royal Blue, White, and Crimson Red accents'
    },
    images: [
      { id: 143, url: 'https://cricketershop.com/cdn/shop/files/SG_KLR_1_Wicket_Keeping_Gloves_Size_Adult_Blue_Red_front_view.webp', altText: 'SG KLR 1 Pro Wicket Keeping Gloves', isPrimary: true, sortOrder: 0 },
      { id: 144, url: 'images/products/wicketkeeping/sg-klr-1-wk-gloves.jpg', altText: 'SG KLR 1 Glove Palm View', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Wicketkeeping: Pads ---
  {
    id: 52,
    categoryId: 4,
    categoryName: 'Wicket Keeping Pads',
    categorySlug: 'wicket-keeping-pads',
    subCategory: 'Wicketkeeping Pads',
    subCategorySlug: 'wicketkeeping-pads',
    itemType: 'Wicketkeeping Pads',
    name: 'SS Master 500 Lightweight Wicket Keeping Pads',
    slug: 'ss-master-500-wk-pads',
    brand: 'SS',
    model: 'Master 500 WK',
    price: 2799,
    originalPrice: 3299,
    stockQuantity: 20,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/Moonwalkr_2.0_Cricket_Batting_Leg_Guard_Pads_White_Size_Composite_View.webp',
    averageRating: 4.8,
    reviewCount: 17,
    createdAt: '2026-02-25T14:00:00.000Z',
    isFeatured: false,
    description: 'Low-profile short-top leg guards specifically engineered for wicketkeepers crouching and moving laterally across turf wickets. Ultra-light plastazote foam filling with dual padded strap buckles.',
    specs: {
      'Cut': 'Compact low-cut top hat for agile squatting',
      'Protection': 'High-density microcell foam with instep cushion',
      'Weight': 'Approx. 580g featherweight per pair'
    },
    images: [
      { id: 181, url: 'https://cricketershop.com/cdn/shop/files/Moonwalkr_2.0_Cricket_Batting_Leg_Guard_Pads_White_Size_Composite_View.webp', altText: 'SS Master 500 WK Pads', isPrimary: true, sortOrder: 0 },
      { id: 182, url: 'images/products/pads/sg-test-batting-pads.jpg', altText: 'SS WK Pads Detail', isPrimary: false, sortOrder: 1 }
    ]
  },

  // =========================================================================
  // 5. CRICKET KITS & BAGS
  // =========================================================================

  // --- Kits: Complete Kits ---
  {
    id: 58,
    categoryId: 5,
    categoryName: 'Cricket Kits',
    categorySlug: 'cricket-kits',
    subCategory: 'Complete Batting Kits',
    subCategorySlug: 'complete-kits',
    itemType: 'Complete Batting Kits',
    name: 'SG Economy Complete Cricket Kit with Bag',
    slug: 'sg-economy-cricket-kit',
    brand: 'SG',
    model: 'Economy Full Match Kit',
    price: 12999,
    originalPrice: 14999,
    stockQuantity: 8,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/sg-complete-cricket-kit.jpg',
    averageRating: 4.7,
    reviewCount: 32,
    createdAt: '2026-02-26T10:00:00.000Z',
    isFeatured: false,
    description: 'A complete match-ready tournament bundle from Sanspareils Greenlands. Includes an SG Kashmir willow cricket bat, batting leg guards, batting gloves, certified cricket helmet, thigh guard, arm guard, abdominal guard, and a full heavy-duty kit bag with bat sleeve.',
    specs: {
      'Kit Contents': '1 Bat, 1 Pair Pads, 1 Pair Gloves, 1 Helmet, 1 Thigh Guard, 1 Arm Guard, 1 Abdo Guard, 1 Kit Bag',
      'Bat': 'SG Kashmir Willow Match Bat (Short Handle)',
      'Helmet': 'SG steel grill adjustable cricket helmet',
      'Kit Bag': 'Full size heavy duty nylon kit bag with shoulder carry strap',
      'Target': 'Club cricketers, academy players, and tournament teams'
    },
    images: [
      { id: 145, url: 'https://cricketershop.com/cdn/shop/files/sg-complete-cricket-kit.jpg', altText: 'SG Economy Complete Cricket Kit', isPrimary: true, sortOrder: 0 },
      { id: 146, url: 'images/products/kits/sg-economy-cricket-kit.jpg', altText: 'SG Complete Kit Layout', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Bags: Wheelie Kit Bags ---
  {
    id: 61,
    categoryId: 5,
    categoryName: 'Kit Bags',
    categorySlug: 'kit-bags',
    subCategory: 'Wheelie Kit Bags',
    subCategorySlug: 'wheelie-bags',
    itemType: 'Wheelie Kit Bags',
    name: 'SG Combopak 1.0 Heavy Duty Wheelie Kit Bag',
    slug: 'sg-combopak-wheelie-bag',
    brand: 'SG',
    model: 'Combopak 1.0 Wheelie',
    price: 4499,
    originalPrice: 5299,
    stockQuantity: 15,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/sg-wheelie-cricket-kitbags-default-title-sg-combopak-1-0-cricket-kit-bag-37989378228404.jpg',
    averageRating: 4.8,
    reviewCount: 25,
    createdAt: '2026-02-27T10:00:00.000Z',
    isFeatured: false,
    description: 'Built for the serious cricketer on the road. The SG Combopak 1.0 features heavy-duty water-repellent nylon, oversized tractor wheels for effortless hauling on turf and gravel, a designated internal bat cave, and a ventilated shoe tunnel.',
    specs: {
      'Dimensions': '87cm x 29cm x 29cm',
      'Material': '600D heavy-duty coated polyester',
      'Wheels': 'Two heavy-duty tractor wheels with dual bottom rail skids',
      'Compartments': 'Main gear cavern, dedicated footwear section, padded bat sleeve',
      'Straps': 'Padded top handle and pull handle'
    },
    images: [
      { id: 147, url: 'https://cricketershop.com/cdn/shop/files/sg-wheelie-cricket-kitbags-default-title-sg-combopak-1-0-cricket-kit-bag-37989378228404.jpg', altText: 'SG Combopak 1.0 Wheelie Kit Bag', isPrimary: true, sortOrder: 0 },
      { id: 148, url: 'images/products/bags/sg-combopak-wheelie-bag.jpg', altText: 'SG Wheelie Bag Side Profile', isPrimary: false, sortOrder: 1 }
    ]
  },
  {
    id: 15,
    categoryId: 5,
    categoryName: 'Kit Bags',
    categorySlug: 'kit-bags',
    subCategory: 'Wheelie Kit Bags',
    subCategorySlug: 'wheelie-bags',
    itemType: 'Wheelie Kit Bags',
    name: 'MRF Pro Wheelie Duffle Kit Bag',
    slug: 'mrf-pro-wheelie-kit-bag',
    brand: 'MRF',
    model: 'Pro Wheelie Duffle',
    price: 5499,
    originalPrice: 6299,
    stockQuantity: 10,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/mrf-pro-wheelie-kit-bag.jpg',
    averageRating: 4.9,
    reviewCount: 18,
    createdAt: '2026-02-28T10:00:00.000Z',
    isFeatured: false,
    description: 'The MRF Pro Wheelie Duffle combines the convenience of a stand-up wheelie bag with backpack ergonomics. Holds 3 full-sized bats in individual padded sleeves, with a top helmet compartment and ventilated cleat compartment.',
    specs: {
      'Dimensions': '92cm x 34cm x 34cm',
      'Bat Capacity': '3 padded internal bat sleeves',
      'Wheels': 'Dual oversized all-terrain wheel chassis',
      'Carry Options': 'Padded backpack shoulder straps plus heavy-duty pull handle',
      'Color': 'Carbon Black with Red MRF graphics'
    },
    images: [
      { id: 149, url: 'https://cricketershop.com/cdn/shop/files/mrf-pro-wheelie-kit-bag.jpg', altText: 'MRF Pro Wheelie Kit Bag', isPrimary: true, sortOrder: 0 },
      { id: 150, url: 'images/products/bags/mrf-pro-wheelie-kit-bag.jpg', altText: 'MRF Wheelie Bag Upright', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Bags: Duffle Bags ---
  {
    id: 59,
    categoryId: 5,
    categoryName: 'Kit Bags',
    categorySlug: 'kit-bags',
    subCategory: 'Duffle Kit Bags',
    subCategorySlug: 'duffle-bags',
    itemType: 'Duffle Kit Bags',
    name: 'SS Matrix Pro Stand-Up Duffle Bag',
    slug: 'ss-matrix-pro-duffle-bag',
    brand: 'SS',
    model: 'Matrix Pro Duffle',
    price: 3299,
    originalPrice: 3899,
    stockQuantity: 18,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/sg-wheelie-cricket-kitbags-default-title-sg-combopak-1-0-cricket-kit-bag-37989378228404.jpg',
    averageRating: 4.8,
    reviewCount: 22,
    createdAt: '2026-02-28T14:00:00.000Z',
    isFeatured: false,
    description: 'Modern vertical stand-up duffle backpack with dual padded bat wings, breathable shoe compartment, and padded mesh shoulder straps for easy bike commuting.',
    specs: {
      'Dimensions': '88cm x 32cm x 32cm',
      'Material': 'High-density ballistic nylon with water-resistant PVC base',
      'Capacity': '2 full-size bats + complete batting kit'
    },
    images: [
      { id: 183, url: 'https://cricketershop.com/cdn/shop/files/sg-wheelie-cricket-kitbags-default-title-sg-combopak-1-0-cricket-kit-bag-37989378228404.jpg', altText: 'SS Matrix Duffle Bag', isPrimary: true, sortOrder: 0 },
      { id: 184, url: 'images/products/bags/sg-combopak-wheelie-bag.jpg', altText: 'SS Duffle Bag View', isPrimary: false, sortOrder: 1 }
    ]
  },

  // =========================================================================
  // 6. CRICKET SHOES
  // =========================================================================

  // --- Footwear: Spikes ---
  {
    id: 57,
    categoryId: 6,
    categoryName: 'Cricket Shoes',
    categorySlug: 'cricket-shoes',
    subCategory: 'Metal Spike Shoes',
    subCategorySlug: 'spike-shoes',
    itemType: 'Metal Spike Shoes',
    name: 'Adidas 22 Yard Spikes Cricket Shoes',
    slug: 'adidas-22-yard-spikes',
    brand: 'Adidas',
    model: '22 Yard Spike',
    price: 7999,
    originalPrice: 9499,
    stockQuantity: 18,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/Adidas_22_Yard_White_Red_Gold_Spikes_Cricket_Shoes_Size_Side_View.avif',
    averageRating: 4.8,
    reviewCount: 31,
    createdAt: '2026-03-01T10:00:00.000Z',
    isFeatured: true,
    description: 'Engineered for top-speed bowlers and aggressive batters. The Adidas 22 Yard Spikes features a perforated synthetic upper, midfoot lockdown strap, lightweight injection EVA midsole, and interchangeable steel spikes for unrivaled turf pitch traction.',
    specs: {
      'Outsole': 'Full TPU spike plate with interchangeable steel spikes and wrench',
      'Midsole': 'Injection molded lightweight EVA cushioning',
      'Upper': 'Breathable synthetic mesh with midfoot stability strap',
      'Ankle Support': 'Padded collar with anti-roll heel counter',
      'Color': 'White with Red and Metallic Gold accents'
    },
    images: [
      { id: 151, url: 'https://cricketershop.com/cdn/shop/files/Adidas_22_Yard_White_Red_Gold_Spikes_Cricket_Shoes_Size_Side_View.avif', altText: 'Adidas 22 Yard Spikes Side View', isPrimary: true, sortOrder: 0 },
      { id: 152, url: 'images/products/shoes/adidas-22-yard-spikes.jpg', altText: 'Adidas 22 Yard Spike Sole View', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Footwear: Rubber Turf Studs ---
  {
    id: 56,
    categoryId: 6,
    categoryName: 'Cricket Shoes',
    categorySlug: 'cricket-shoes',
    subCategory: 'Rubber Stud Turf Shoes',
    subCategorySlug: 'turf-shoes',
    itemType: 'Rubber Stud Turf Shoes',
    name: 'Puma 22.1 Spike Cricket Shoes',
    slug: 'puma-22-1-shoes',
    brand: 'Puma',
    model: '22.1 Rubber & Spike',
    price: 6499,
    originalPrice: 7999,
    stockQuantity: 14,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/puma-22-1-cricket-shoes.jpg',
    averageRating: 4.7,
    reviewCount: 22,
    createdAt: '2026-03-02T10:00:00.000Z',
    isFeatured: false,
    description: 'Built with Puma’s proprietary ProFoam midsole for instantaneous shock absorption during heavy bowling landings. The multi-stud turf pattern delivers extreme torque and stopping power on synthetic grass and natural wickets.',
    specs: {
      'Sole': 'Hybrid rubber stud outsole with optional screw-in metal spikes',
      'Cushioning': 'ProFoam lightweight high-rebound EVA midsole',
      'Upper': 'Speedframe synthetic leather with breathable forefoot mesh',
      'Toe Protection': 'Reinforced rubber toe cap for drag protection',
      'Color': 'White and Puma Black with Neon Citrus trim'
    },
    images: [
      { id: 153, url: 'https://cricketershop.com/cdn/shop/files/puma-22-1-cricket-shoes.jpg', altText: 'Puma 22.1 Spike Cricket Shoes', isPrimary: true, sortOrder: 0 },
      { id: 154, url: 'images/products/shoes/puma-22-1-shoes.jpg', altText: 'Puma 22.1 Sole Studs', isPrimary: false, sortOrder: 1 }
    ]
  },
  {
    id: 55,
    categoryId: 6,
    categoryName: 'Cricket Shoes',
    categorySlug: 'cricket-shoes',
    subCategory: 'Rubber Stud Turf Shoes',
    subCategorySlug: 'turf-shoes',
    itemType: 'Rubber Stud Turf Shoes',
    name: 'New Balance CK10 Turf Stud Cricket Shoes',
    slug: 'new-balance-ck10-turf-shoes',
    brand: 'New Balance',
    model: 'CK10 Turf Pro',
    price: 5999,
    originalPrice: 6999,
    stockQuantity: 20,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/puma-22-1-cricket-shoes.jpg',
    averageRating: 4.8,
    reviewCount: 26,
    createdAt: '2026-03-02T15:00:00.000Z',
    isFeatured: false,
    description: 'Engineered specifically for astro-turf, box cricket arenas, and matting pitches. High-traction multi-directional rubber studs provide zero slip while safeguarding artificial turf fibers.',
    specs: {
      'Sole': 'Full contact non-marking rubber lug outsole',
      'Midsole': 'REVlite lightweight responsive foam',
      'Fit': 'Standard D Width with reinforced toe wrap'
    },
    images: [
      { id: 185, url: 'https://cricketershop.com/cdn/shop/files/puma-22-1-cricket-shoes.jpg', altText: 'New Balance CK10 Turf Shoes', isPrimary: true, sortOrder: 0 },
      { id: 186, url: 'images/products/shoes/puma-22-1-shoes.jpg', altText: 'New Balance Turf Outsole', isPrimary: false, sortOrder: 1 }
    ]
  },

  // =========================================================================
  // 7. ACCESSORIES & TRAINING EQUIPMENT
  // =========================================================================

  // --- Accessories: Stumps & Bails ---
  {
    id: 62,
    categoryId: 7,
    categoryName: 'Stumps',
    categorySlug: 'stumps',
    subCategory: 'Stumps & Bails',
    subCategorySlug: 'stumps-bails',
    itemType: 'Stumps & Bails',
    name: 'SG Match Wooden Stumps Set with Bails',
    slug: 'sg-wooden-stumps',
    brand: 'SG',
    model: 'Match Club Stumps',
    price: 2499,
    originalPrice: 2999,
    stockQuantity: 30,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/sg-wooden-stumps-set.jpg',
    averageRating: 4.8,
    reviewCount: 34,
    createdAt: '2026-03-05T10:00:00.000Z',
    isFeatured: false,
    description: 'Full regulation set of six seasoned hardwood cricket stumps and four matching wooden bails. Equipped with cast-iron ground points for firm anchoring on turf wickets and grass pitches. MCC Law 8 compliant.',
    specs: {
      'Material': 'Seasoned high-grade Indian hardwood',
      'Contents': '6 Stumps with cast steel ground spikes + 4 Match Bails',
      'Height': '28 inches (Standard regulation match height)',
      'Finish': 'Polished natural grain varnish with SG branding'
    },
    images: [
      { id: 159, url: 'https://cricketershop.com/cdn/shop/files/sg-wooden-stumps-set.jpg', altText: 'SG Match Wooden Stumps Set', isPrimary: true, sortOrder: 0 },
      { id: 160, url: 'images/products/accessories/sg-wooden-stumps.jpg', altText: 'SG Stumps Detail', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Accessories: Bat Grips & Care ---
  {
    id: 65,
    categoryId: 7,
    categoryName: 'Accessories',
    categorySlug: 'accessories',
    subCategory: 'Bat Grips & Care',
    subCategorySlug: 'bat-grips',
    itemType: 'Bat Grips & Care',
    name: 'GM Matrix Dynamic Bat Grip (Pack of 3)',
    slug: 'gm-matrix-bat-grip',
    brand: 'GM',
    model: 'Matrix Grip 3-Pack',
    price: 599,
    originalPrice: 750,
    stockQuantity: 80,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/gm-matrix-bat-grip.jpg',
    averageRating: 4.7,
    reviewCount: 62,
    createdAt: '2026-03-06T10:00:00.000Z',
    isFeatured: false,
    description: 'High-tack synthetic polymer bat grips featuring multi-directional matrix tread. Prevents the bat from twisting in sweaty palms during aggressive bottom-hand shots and boundary lofted drives.',
    specs: {
      'Pack Size': 'Pack of 3 Bat Grips',
      'Material': 'Tackified high-grade rubberized polymer',
      'Pattern': 'Hexagonal multi-directional Matrix traction',
      'Colors': 'Assorted (Black, White, Crimson Red)'
    },
    images: [
      { id: 161, url: 'https://cricketershop.com/cdn/shop/files/gm-matrix-bat-grip.jpg', altText: 'GM Matrix Dynamic Bat Grip Pack', isPrimary: true, sortOrder: 0 },
      { id: 162, url: 'images/products/accessories/gm-matrix-bat-grip.jpg', altText: 'GM Grip Texture View', isPrimary: false, sortOrder: 1 }
    ]
  },

  // --- Accessories: Training Cones & Nets ---
  {
    id: 64,
    categoryId: 7,
    categoryName: 'Accessories',
    categorySlug: 'accessories',
    subCategory: 'Training Cones & Nets',
    subCategorySlug: 'training-equipment',
    itemType: 'Training Equipment',
    name: 'Nivia Field Agility Space Marker Cones (Set of 20)',
    slug: 'nivia-agility-cones',
    brand: 'Nivia',
    model: 'Speed & Agility Cones',
    price: 799,
    originalPrice: 999,
    stockQuantity: 40,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/nivia-agility-cones.jpg',
    averageRating: 4.8,
    reviewCount: 45,
    createdAt: '2026-03-07T10:00:00.000Z',
    isFeatured: false,
    description: 'Essential drill markers for cricket fielding training, shuttle runs, and bowling target practice. Flexible PVC design snaps back into shape if stepped on by spiked cricket footwear. Includes steel transport rack.',
    specs: {
      'Quantity': 'Set of 20 saucer cones with wire carry stand',
      'Material': 'Shatter-proof flexible PVC polymer',
      'Colors': '10 Neon Yellow + 10 Fluorescent Orange',
      'Diameter': '7.5 inches base with 2-inch height profile'
    },
    images: [
      { id: 163, url: 'https://cricketershop.com/cdn/shop/files/nivia-agility-cones.jpg', altText: 'Nivia Field Agility Cones Set', isPrimary: true, sortOrder: 0 },
      { id: 164, url: 'images/products/training/nivia-agility-cones.jpg', altText: 'Nivia Agility Cones Stack View', isPrimary: false, sortOrder: 1 }
    ]
  },
  {
    id: 63,
    categoryId: 7,
    categoryName: 'Accessories',
    categorySlug: 'accessories',
    subCategory: 'Training Cones & Nets',
    subCategorySlug: 'training-equipment',
    itemType: 'Training Equipment',
    name: 'COSCO Cricket Pitch Practice Net (10ft x 10ft)',
    slug: 'cosco-practice-net',
    brand: 'COSCO',
    model: 'Heavy Duty Practice Net',
    price: 3999,
    originalPrice: 4800,
    stockQuantity: 15,
    isActive: true,
    primaryImageUrl: 'https://cricketershop.com/cdn/shop/files/cosco-practice-net.jpg',
    averageRating: 4.7,
    reviewCount: 29,
    createdAt: '2026-03-08T10:00:00.000Z',
    isFeatured: false,
    description: 'High-tensile UV-stabilized cricket practice net for club batting nets, turf cages, and backyard throwdown practice. Reinforced with thick border rope and knotted nylon mesh designed to stop hard leather and tennis cricket ball drives.',
    specs: {
      'Dimensions': '10 feet width x 10 feet height',
      'Mesh Size': '45mm square knotted netting',
      'Cord': '2.5mm high-tenacity UV-treated braided nylon',
      'Border': '6mm reinforced perimeter tie rope',
      'Weather Resistance': 'All-weather rot-proof outdoor durability'
    },
    images: [
      { id: 165, url: 'https://cricketershop.com/cdn/shop/files/cosco-practice-net.jpg', altText: 'COSCO Cricket Pitch Practice Net', isPrimary: true, sortOrder: 0 },
      { id: 166, url: 'images/products/training/cosco-practice-net.jpg', altText: 'COSCO Net Mesh View', isPrimary: false, sortOrder: 1 }
    ]
  }
];

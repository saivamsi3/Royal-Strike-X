/**
 * ROYAL STRIKE-X 12 Certified Store Categories with dedicated photography
 * Level 1: Category selection
 */
export interface StoreCategory {
  id: number;
  name: string;
  slug: string;
  shortName: string;
  headline: string;
  description: string;
  imageUrl: string;
  bannerUrl: string;
  badge: string;
}

export const STORE_CATEGORIES: StoreCategory[] = [
  {
    id: 1,
    name: 'Cricket Bats',
    slug: 'cricket-bats',
    shortName: 'Bats',
    headline: 'Handcrafted English & Kashmir Willow Match Bats',
    description: 'Explore Grade 1 player profiles, mid-to-high swell bats, power scoop tennis blades, and junior sizes from world-leading bat crafters.',
    imageUrl: 'images/ui/prod-bat-clean.jpg',
    bannerUrl: 'images/ui/banner-cricket-bats.jpg?v=1',
    badge: 'Pro Willow'
  },
  {
    id: 2,
    name: 'Cricket Balls',
    slug: 'cricket-balls',
    shortName: 'Balls',
    headline: 'Tournament Leather & High-Bounce Tennis Balls',
    description: 'Official 4-piece alum tanned Test red, white ODI/T20, floodlight pink day-night, and tournament heavy tennis cricket balls.',
    imageUrl: 'images/ui/prod-ball-clean.jpg',
    bannerUrl: 'images/ui/promo-store-clean.jpg',
    badge: 'Match Regulation'
  },
  {
    id: 3,
    name: 'Batting Gloves',
    slug: 'batting-gloves',
    shortName: 'Gloves',
    headline: 'Multi-Flex Split Finger & Pittards Leather Protection',
    description: 'Pro player batting gloves featuring high-density foam sausage fingers, XRD impact foam, and premium sheepskin palm grip.',
    imageUrl: 'images/ui/prod-gloves-clean.jpg',
    bannerUrl: 'images/ui/promo-store-clean.jpg',
    badge: 'Split Finger Armor'
  },
  {
    id: 4,
    name: 'Batting Pads',
    slug: 'batting-pads',
    shortName: 'Pads',
    headline: 'Ultra-Light High-Density Cane Legguards',
    description: 'Traditional 7-cane and aerodynamic ballistic molded batting pads with side wing protection and memory foam knee cups.',
    imageUrl: 'images/ui/prod-pads-clean.jpg',
    bannerUrl: 'images/ui/promo-store-clean.jpg',
    badge: 'Ultra-Light Cane'
  },
  {
    id: 5,
    name: 'Wicket Keeping Gloves',
    slug: 'wicket-keeping-gloves',
    shortName: 'WK Gloves',
    headline: 'Octopus Grip Catching Gloves with Legal Webbing',
    description: 'Law 27 compliant aniline leather keeping gloves with rubber pimple palms, knuckle bar protection, and reinforced cuffs.',
    imageUrl: 'images/ui/prod-gloves.jpg',
    bannerUrl: 'images/ui/promo-store-clean.jpg',
    badge: 'Law 27 Compliant'
  },
  {
    id: 6,
    name: 'Wicket Keeping Pads',
    slug: 'wicket-keeping-pads',
    shortName: 'WK Pads',
    headline: 'Short-Top Agile Legguards for Keepers',
    description: 'Lightweight compact face pads engineered specifically for lightning agility, deep squats, and rapid stumpings.',
    imageUrl: 'images/ui/prod-pads.jpg',
    bannerUrl: 'images/ui/promo-store-clean.jpg',
    badge: 'Crouch Ergonomics'
  },
  {
    id: 7,
    name: 'Helmets',
    slug: 'helmets',
    shortName: 'Helmets',
    headline: 'BSI Safety Certified Titanium & Steel Grille Helmets',
    description: 'Certified 150 km/h cricket safety helmets featuring Koroyd energy dissipation, Eye-Line visor technology, and integrated stemguards.',
    imageUrl: 'images/ui/prod-helmet-clean.jpg',
    bannerUrl: 'images/ui/promo-store-clean.jpg',
    badge: 'BSI Certified'
  },
  {
    id: 8,
    name: 'Cricket Shoes',
    slug: 'cricket-shoes',
    shortName: 'Shoes',
    headline: 'Metal Spike Match Plates & Rubber Turf Studs',
    description: 'Specialized cricket footwear engineered with responsive midsole cushioning, locked-in heel support, and multi-directional turf grip.',
    imageUrl: 'images/products/cricket-spikes-shoes.jpg',
    bannerUrl: 'images/ui/promo-store-clean.jpg',
    badge: 'Spike & Turf'
  },
  {
    id: 9,
    name: 'Cricket Kits',
    slug: 'cricket-kits',
    shortName: 'Kits',
    headline: 'Complete Player & Academy Batting Bundles',
    description: 'All-in-one tournament combos featuring matched willow bats, pads, gloves, helmet, guards, and deluxe equipment kit bags.',
    imageUrl: 'images/products/pro-cricket-kit-bag.jpg',
    bannerUrl: 'images/ui/promo-store-clean.jpg',
    badge: 'Complete Combos'
  },
  {
    id: 10,
    name: 'Kit Bags',
    slug: 'kit-bags',
    shortName: 'Bags',
    headline: 'Heavy-Duty Wheelie Luggage & Stand-Up Duffler Bags',
    description: 'Extra-volume 1000D ballistic nylon kit luggage with multi-bat internal chambers, footwear compartments, and tractor wheels.',
    imageUrl: 'images/products/mrf-pro-wheelie-kit-bag.jpg',
    bannerUrl: 'images/ui/promo-store-clean.jpg',
    badge: 'Tractor Wheelie'
  },
  {
    id: 11,
    name: 'Stumps',
    slug: 'stumps',
    shortName: 'Stumps',
    headline: 'Seasoned Hardwood Regulation Stumps & Spring Sets',
    description: 'Regulation 28-inch match-grade wooden stumps with cast-steel ground spikes, polished ash bails, and portable metal spring bases.',
    imageUrl: 'images/products/accessories/sg-wooden-stumps.jpg',
    bannerUrl: 'images/ui/promo-store-clean.jpg',
    badge: 'Regulation 28"'
  },
  {
    id: 12,
    name: 'Accessories',
    slug: 'accessories',
    shortName: 'Accessories',
    headline: 'Bat Grips, Extratec Facing, Guards & Agility Training',
    description: 'Essential match accessories including chevron bat grips, mallet knocking cones, dual thigh guards, agility markers, and nets.',
    imageUrl: 'images/products/bat-grip-2-pack.jpg',
    bannerUrl: 'images/ui/promo-store-clean.jpg',
    badge: 'Match Essentials'
  }
];

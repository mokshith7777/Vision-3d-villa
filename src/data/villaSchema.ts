export type ViewMode = 'aerial' | 'freeroam' | 'panorama';

export interface FurnitureSpec {
  id: string;
  name: string;
  category: 'Seating' | 'Sleeping' | 'Storage' | 'Sanitary' | 'Appliance' | 'Outdoor';
  dimensions: string;
  material: string;
  placement: string;
  interactiveKey?: string;
}

export interface RoomSpec {
  id: string;
  name: string;
  shortName: string;
  floor: 0 | 1;
  zone: 'Villa Interior' | 'Compound Leisure';
  dimensionsFt: string;
  areaSqFt: number;
  ceilingFt: number;
  bounds: { x1: number; x2: number; z1: number; z2: number };
  svgRect: { x: number; y: number; w: number; h: number };
  cameraEntry: { pos: [number, number, number]; yaw: number };
  panoramaAnchor: [number, number, number];
  panoramaLabel: string;
  connectedRooms: string[];
  description: string;
  finishes: { floor: string; walls: string; ceiling: string };
  furniture: FurnitureSpec[];
}

export interface DoorHotspot {
  id: string;
  label: string;
  floor: 0 | 1;
  position: [number, number, number];
  targetRoomId: string;
}

export const VILLA_MEASUREMENTS = {
  PLINTH_Y: 0.48,     // 1.6 ft raised plinth
  F1_Y: 4.32,         // 14.2 ft first-floor slab
  ROOF_Y: 8.16,       // 26.8 ft roof slab
  EYE_HEIGHT: 1.68,   // 5'6" human eye-level
};

export const VILLA_ROOMS: RoomSpec[] = [
  {
    id: 'g_hall',
    name: 'Ground Grand Living Hall',
    shortName: 'Grand Hall',
    floor: 0,
    zone: 'Villa Interior',
    dimensionsFt: '44 × 44 ft',
    areaSqFt: 1936,
    ceilingFt: 12.6,
    bounds: { x1: -3.6, x2: 9.8, z1: -6.7, z2: 6.7 },
    svgRect: { x: 112, y: 20, w: 148, h: 150 },
    cameraEntry: { pos: [2.4, 0.48, -0.4], yaw: 2.0 },
    panoramaAnchor: [2.6, 2.16, 0.4],
    panoramaLabel: '360° Ground Living Hall & Pool Vista',
    connectedRooms: ['g_bed1', 'g_bed2', 'out_pool', 'f1_hall'],
    description: 'Double-aspect East-South reception hall with honed marble floors, bouclé lounge sectional, walnut media wall, and direct access to the travertine pool deck.',
    finishes: { floor: 'Honed Botticino Marble', walls: 'Warm Eggshell Matte Plaster', ceiling: 'Recessed Cove Gypsum' },
    furniture: [
      { id: 'gh_sofa', name: 'Modular Bouclé L-Sectional', category: 'Seating', dimensions: '11.5 × 8.2 × 2.6 ft', material: 'Ivory Bouclé & Smoked Oak', placement: 'South-East Lounge Bay' },
      { id: 'gh_table', name: 'Travertine Plinth Coffee Table', category: 'Seating', dimensions: '5.2 × 3.2 × 1.2 ft', material: 'Honed Roman Travertine', placement: 'Centered before Sectional' },
      { id: 'gh_media', name: 'Fluted Walnut Console & 85" OLED', category: 'Appliance', dimensions: '10.0 × 1.8 × 6.5 ft', material: 'American Walnut & Brushed Brass', placement: 'North Feature Wall', interactiveKey: 'gh_tv' }
    ]
  },
  {
    id: 'g_bed1',
    name: 'Ground Suite 1 (Loft & Dev Studio)',
    shortName: 'Loft & Dev',
    floor: 0,
    zone: 'Villa Interior',
    dimensionsFt: '20 × 17 ft',
    areaSqFt: 340,
    ceilingFt: 12.6,
    bounds: { x1: -9.8, x2: -3.6, z1: -6.7, z2: -1.5 },
    svgRect: { x: 24, y: 20, w: 84, h: 56 },
    cameraEntry: { pos: [-4.8, 0.48, -3.0], yaw: 2.0 },
    panoramaAnchor: [-6.4, 2.16, -4.1],
    panoramaLabel: '360° Loft Bed & Concealed Dev Studio',
    connectedRooms: ['g_hall'],
    description: 'Elevated white-oak loft bed above a concealed triple-monitor full-stack studio behind sliding doors, paired with a 55" Smart TV and cushioned window reading bench.',
    finishes: { floor: 'Natural European White Oak', walls: 'Matte Ivory Plaster', ceiling: 'Perimeter Cove Gypsum' },
    furniture: [
      { id: 'gb1_loft', name: 'Elevated Oak-Clad Loft Bed', category: 'Sleeping', dimensions: '7.2 × 9.0 × 7.0 ft', material: 'White Oak & Matte Black Steel', placement: 'South-West Corner' },
      { id: 'gb1_cave', name: 'Dev Cave Sliding Partition Doors', category: 'Storage', dimensions: '8.8 × 6.7 ft', material: 'Acoustic Oak & Steel Track', placement: 'Under Loft Deck', interactiveKey: 'g_b1_cave_doors' },
      { id: 'gb1_bench', name: 'Window Reading Bench & Cabinets', category: 'Seating', dimensions: '10.2 × 2.4 × 2.0 ft', material: 'Satin White & Sage Linen', placement: 'North Window Wall' }
    ]
  },
  {
    id: 'g_bed2',
    name: 'Ground Master Suite 2',
    shortName: 'Master Suite',
    floor: 0,
    zone: 'Villa Interior',
    dimensionsFt: '20 × 17 ft',
    areaSqFt: 340,
    ceilingFt: 12.6,
    bounds: { x1: -9.8, x2: -3.6, z1: 1.5, z2: 6.7 },
    svgRect: { x: 24, y: 114, w: 84, h: 56 },
    cameraEntry: { pos: [-4.8, 0.48, 3.8], yaw: 1.75 },
    panoramaAnchor: [-6.5, 2.16, 4.1],
    panoramaLabel: '360° Master Suite & Walk-In Platform',
    connectedRooms: ['g_hall', 'out_dressing'],
    description: '90 cm raised walk-in closet platform bed with pull-out rolling drawers, L-shaped bronze-trimmed wardrobe, and floating backlit dressing vanity.',
    finishes: { floor: 'Natural European White Oak', walls: 'Warm Sand Matte Plaster', ceiling: 'Perimeter LED Gypsum' },
    furniture: [
      { id: 'gb2_bed', name: '90cm Walk-In Closet Platform Bed', category: 'Sleeping', dimensions: '8.6 × 7.6 × 3.4 ft', material: 'White Oak & Cream Linen', placement: 'West Wall Center', interactiveKey: 'g_b2_closet_drawers' },
      { id: 'gb2_wardrobe', name: 'L-Shaped Bronze-Banded Wardrobe', category: 'Storage', dimensions: '10.2 × 2.4 × 10.2 ft', material: 'Satin Off-White & Brushed Brass', placement: 'East Entry Wall', interactiveKey: 'g_b2_wardrobe' },
      { id: 'gb2_vanity', name: 'Floating Dressing Table & Study Desk', category: 'Storage', dimensions: '7.2 × 2.2 × 2.6 ft', material: 'White Oak & Backlit Mirror', placement: 'South-East Window Corner' }
    ]
  },
  {
    id: 'f1_hall',
    name: '1st Floor Grand Family Hall',
    shortName: '1st Fl Hall',
    floor: 1,
    zone: 'Villa Interior',
    dimensionsFt: '44 × 44 ft',
    areaSqFt: 1936,
    ceilingFt: 12.6,
    bounds: { x1: -3.6, x2: 9.8, z1: -6.7, z2: 6.7 },
    svgRect: { x: 112, y: 20, w: 148, h: 150 },
    cameraEntry: { pos: [2.0, 4.32, -0.4], yaw: 0.45 },
    panoramaAnchor: [2.5, 6.0, 0.0],
    panoramaLabel: '360° Upper Family Lounge & East Terrace',
    connectedRooms: ['f1_bed1', 'f1_bed2', 'f1_balcony', 'g_hall'],
    description: 'Panoramic upper lounge with 8-seater Calacatta dining table, terrace sofa suite, and floor-to-ceiling sliding glass opening to the 44-ft teak terrace.',
    finishes: { floor: 'Honed Botticino Marble', walls: 'Warm Eggshell Matte Plaster', ceiling: 'Architectural Gypsum Coffer' },
    furniture: [
      { id: 'f1h_lounge', name: 'Panoramic Terrace Lounge Suite', category: 'Seating', dimensions: '10.5 × 7.5 × 2.6 ft', material: 'Warm Taupe Linen & Walnut', placement: 'East Terrace Glass Bay' },
      { id: 'f1h_dining', name: '8-Seater Calacatta Dining Table', category: 'Seating', dimensions: '8.5 × 3.8 × 2.5 ft', material: 'Calacatta Marble & Smoked Oak', placement: 'North-Center Dining Bay' }
    ]
  },
  {
    id: 'f1_bed1',
    name: '1st Floor Suite 1 (Dual-Pod Room)',
    shortName: 'Dual-Pod',
    floor: 1,
    zone: 'Villa Interior',
    dimensionsFt: '20 × 17 ft',
    areaSqFt: 340,
    ceilingFt: 12.6,
    bounds: { x1: -9.8, x2: -3.6, z1: -6.7, z2: -1.5 },
    svgRect: { x: 24, y: 20, w: 84, h: 56 },
    cameraEntry: { pos: [-4.8, 4.32, -3.0], yaw: 2.0 },
    panoramaAnchor: [-6.4, 6.0, -4.1],
    panoramaLabel: '360° Dual-Pod Twin Suite & Game Nook',
    connectedRooms: ['f1_hall'],
    description: 'Symmetrical two-person suite with 5 wheeled under-bed drawers, central divider with pass-through board-game nook, and floor-to-ceiling woven rattan wardrobe.',
    finishes: { floor: 'Natural European White Oak', walls: 'Warm Eggshell Matte Plaster', ceiling: 'Arched Canopy Cove' },
    furniture: [
      { id: 'f1b1_pods', name: 'Dual-Pod Platform Bed & 5 Drawers', category: 'Sleeping', dimensions: '7.6 × 14.2 × 2.4 ft', material: 'White Oak, Navy & Blush Linen', placement: 'West Sleeping Alcove', interactiveKey: 'f1_b1_drawers' },
      { id: 'f1b1_rattan', name: 'Woven Rattan Wardrobe', category: 'Storage', dimensions: '7.6 × 2.4 × 10.4 ft', material: 'Natural Cane Rattan & Oak', placement: 'East Wall', interactiveKey: 'f1_b1_wardrobe' }
    ]
  },
  {
    id: 'f1_bed2',
    name: '1st Floor Suite 2 (Mezzanine & Cinema)',
    shortName: 'Mezzanine',
    floor: 1,
    zone: 'Villa Interior',
    dimensionsFt: '20 × 17 ft',
    areaSqFt: 340,
    ceilingFt: 12.6,
    bounds: { x1: -9.8, x2: -3.6, z1: 1.5, z2: 6.7 },
    svgRect: { x: 24, y: 114, w: 84, h: 56 },
    cameraEntry: { pos: [-4.8, 4.32, 3.6], yaw: 1.75 },
    panoramaAnchor: [-6.5, 6.0, 4.1],
    panoramaLabel: '360° Mezzanine Loft & Secret Cinema Base',
    connectedRooms: ['f1_hall'],
    description: 'Two-level suite featuring a 4-step storage staircase to the upper sleeping loft and an enclosed lower secret cinema & gaming lounge.',
    finishes: { floor: 'Natural European White Oak', walls: 'Matte Ivory Plaster', ceiling: 'Architectural Flat Gypsum' },
    furniture: [
      { id: 'f1b2_mezz', name: 'Mezzanine Loft & Secret Cinema Base', category: 'Sleeping', dimensions: '18.8 × 9.0 × 6.4 ft', material: 'White Oak & Matte Black Steel', placement: 'South Mezzanine Bay', interactiveKey: 'f1_b2_screen' }
    ]
  },
  {
    id: 'f1_balcony',
    name: 'East Villa Teak Terrace',
    shortName: 'East Terrace',
    floor: 1,
    zone: 'Villa Interior',
    dimensionsFt: '44 × 7 ft',
    areaSqFt: 308,
    ceilingFt: 12.6,
    bounds: { x1: 9.8, x2: 11.9, z1: -6.7, z2: 6.7 },
    svgRect: { x: 262, y: 20, w: 24, h: 150 },
    cameraEntry: { pos: [10.7, 4.32, 0.0], yaw: -1.57 },
    panoramaAnchor: [10.8, 6.0, 0.0],
    panoramaLabel: '360° East Villa Terrace Overlook',
    connectedRooms: ['f1_hall'],
    description: 'Full-width East Burma teak terrace with frameless glass balustrades overlooking the compound grounds.',
    finishes: { floor: 'Seasoned Burma Teak Decking', walls: 'Frameless Tempered Glass', ceiling: 'Open Sky / Roof Overhang' },
    furniture: []
  },
  {
    id: 'out_pool',
    name: 'Compound Swimming Pool & Sun Deck',
    shortName: 'Pool Deck',
    floor: 0,
    zone: 'Compound Leisure',
    dimensionsFt: '28 × 14 ft Pool',
    areaSqFt: 1943,
    ceilingFt: 0,
    bounds: { x1: -2.4, x2: 10.4, z1: 7.9, z2: 17.0 },
    svgRect: { x: 126, y: 184, w: 134, h: 76 },
    cameraEntry: { pos: [3.8, 0.13, 15.6], yaw: 0.0 },
    panoramaAnchor: [3.6, 1.81, 14.2],
    panoramaLabel: '360° Mosaic Pool & Teak Sun Deck',
    connectedRooms: ['g_hall', 'out_dressing'],
    description: 'Turquoise-cobalt glass mosaic pool with submerged Roman steps, bullnose travertine coping, underwater aqua LEDs, teak loungers, and shade umbrella.',
    finishes: { floor: 'Honed Travertine & Burma Teak', walls: '1×1" Glass Mosaic Basin', ceiling: 'Open Daylight Sky' },
    furniture: [
      { id: 'pool_basin', name: 'Glass Mosaic Swimming Pool', category: 'Outdoor', dimensions: '28 × 14 × 4.5 ft', material: 'Cerulean Glass Mosaic & Travertine', placement: 'South Leisure Courtyard', interactiveKey: 'pool_lights' }
    ]
  },
  {
    id: 'out_dressing',
    name: 'Outdoor Dressing & 3-Zone Bath Pavilion',
    shortName: 'Dressing & Baths',
    floor: 0,
    zone: 'Compound Leisure',
    dimensionsFt: '24 × 24 ft',
    areaSqFt: 576,
    ceilingFt: 10.6,
    bounds: { x1: -9.8, x2: -2.4, z1: 8.5, z2: 15.8 },
    svgRect: { x: 24, y: 184, w: 96, h: 76 },
    cameraEntry: { pos: [-4.0, 0.13, 12.2], yaw: 1.57 },
    panoramaAnchor: [-4.2, 1.81, 12.2],
    panoramaLabel: '360° Pergola Dressing Lounge & Twin Baths',
    connectedRooms: ['out_pool', 'g_bed2'],
    description: 'Teak wood-slat pergola dressing pavilion with backlit brass mirror, upholstered bench, robe lockers, and two full 3-zone luxury bathrooms.',
    finishes: { floor: 'Honed Travertine & Glossy Marble Tile', walls: 'Sage-Grey Feature Paint & Porcelain', ceiling: 'Burma Teak Slats & Gypsum' },
    furniture: [
      { id: 'out_baths', name: 'Twin 3-Zone Luxury Bathrooms', category: 'Sanitary', dimensions: '21 × 10.4 × 10.6 ft', material: 'Walnut Floating Vanity, Smart Toilet & Rain Shower', placement: 'West Bathhouse Wing', interactiveKey: 'out_bath1_shower' }
    ]
  }
];

export const DOOR_HOTSPOTS: DoorHotspot[] = [
  { id: 'd_g_b1', label: 'Ground Suite 1', floor: 0, position: [-3.6, 0.56, -2.7], targetRoomId: 'g_bed1' },
  { id: 'd_g_b2', label: 'Master Suite 2', floor: 0, position: [-3.6, 0.56, 2.7], targetRoomId: 'g_bed2' },
  { id: 'd_g_pool', label: 'Pool Deck', floor: 0, position: [2.4, 0.56, 6.7], targetRoomId: 'out_pool' },
  { id: 'd_pool_dress', label: 'Dressing & Baths', floor: 0, position: [-2.4, 0.22, 12.2], targetRoomId: 'out_dressing' },
  { id: 'd_f1_b1', label: 'Dual-Pod Suite', floor: 1, position: [-3.6, 4.4, -2.7], targetRoomId: 'f1_bed1' },
  { id: 'd_f1_b2', label: 'Mezzanine Suite', floor: 1, position: [-3.6, 4.4, 2.7], targetRoomId: 'f1_bed2' },
  { id: 'd_f1_balc', label: 'East Terrace', floor: 1, position: [9.8, 4.4, 0.0], targetRoomId: 'f1_balcony' }
];

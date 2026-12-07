/**
 * Vision 3D Villa v2 — Identical Ground & First Floor Architecture
 *   - NO bathrooms inside the Villa!
 *   - Where the 2 bathrooms used to be (West-Center Bay: X -32..-12, Z -5..+5) is now the
 *     Grand Open-Riser Floating Staircase & Atrium connecting both identical floors!
 *   - Outside in the Compound Area (South Courtyard):
 *       * Photorealistic Luxury Swimming Pool (Glass Mosaic Tiles, Travertine Coping, Loungers)
 *       * Decorated Outdoor Dressing & Changing Lounge (Pergola, Mirrors, Robe Lockers, Bench)
 *       * 2 Full Outdoor Bathrooms (Exact Video 5 3-Zone Design, untouched!)
 */
window.VILLA_CONFIG = {
  PLINTH_Y: 1.6,
  F1_Y: 14.2,
  ROOF_Y: 26.8,
  EYE_HEIGHT: 5.5, // 5 feet 6 inches (1.68m) human eye-level

  ROOMS: {
    // ===================== GROUND FLOOR (IDENTICAL PLAN TO 1ST FLOOR) =====================
    g_hall: {
      id: "g_hall",
      floor: 0,
      isHub: true,
      name: "Ground Grand Hall (Hub)",
      shortName: "Ground Hall",
      bounds: { x1: -12, x2: 32, z1: -22, z2: 22 },
      spawn: { x: 8.0, y: 1.6, z: -2.0, yaw: Math.PI * 0.65 },
      mapRect: { x1: -12, x2: 32, z1: -22, z2: 22 },
      navButtons: [
        { label: "→ Loft & Dev Suite 1", targetRoom: "g_bed1" },
        { label: "→ Master Suite 2", targetRoom: "g_bed2" },
        { label: "→ Staircase Atrium", targetRoom: "g_stairs" },
        { label: "🏊 Swimming Pool Deck", targetRoom: "out_pool", isPool: true },
        { label: "🚿 Outdoor Dressing & Baths", targetRoom: "out_dressing", isPool: true },
        { label: "↑ Up to 1st Fl Hall", targetRoom: "f1_hall", isHubJump: true }
      ],
      features: []
    },

    g_stairs: {
      id: "g_stairs",
      floor: 0,
      name: "Central Staircase Bay",
      shortName: "Staircase",
      bounds: { x1: -32, x2: -12, z1: -5, z2: 5 },
      spawn: { x: -15.5, y: 1.6, z: -1.8, yaw: Math.PI * 0.5 },
      mapRect: { x1: -32, x2: -12, z1: -5, z2: 5 },
      navButtons: [
        { label: "↑ Climb to 1st Fl Landing", targetRoom: "f1_stairs", isHubJump: true },
        { label: "← Back to Ground Hall", targetRoom: "g_hall", isHubJump: true }
      ],
      features: []
    },

    g_bed1: {
      id: "g_bed1",
      floor: 0,
      name: "Ground Suite 1 (Loft & Dev)",
      shortName: "Loft & Dev",
      bounds: { x1: -32, x2: -12, z1: -22, z2: -5 },
      spawn: { x: -16.0, y: 1.6, z: -9.5, yaw: Math.PI * 0.65 },
      mapRect: { x1: -32, x2: -12, z1: -22, z2: -5 },
      navButtons: [
        { label: "↑ Climb Loft Bed", customPos: { x: -25.5, y: 8.6, z: -10.8, yaw: -Math.PI * 0.5 } },
        { label: "↓ Inside Dev Cave", customPos: { x: -25.5, y: 1.6, z: -10.4, yaw: Math.PI * 0.5 } },
        { label: "← Exit to Ground Hall", targetRoom: "g_hall", isHubJump: true }
      ],
      features: [
        { key: "g_b1_door", label: "Suite Door" },
        { key: "g_b1_cave_doors", label: "Dev Cave Sliding Doors" },
        { key: "g_b1_wardrobe", label: "Entry Wardrobe" },
        { key: "g_b1_tv", label: '55" Smart TV' },
        { key: "g_b1_fridge", label: "Mini-Fridge" },
        { key: "g_b1_bench", label: "Window Bench Cabinets" }
      ]
    },

    g_bed2: {
      id: "g_bed2",
      floor: 0,
      name: "Ground Master Suite 2",
      shortName: "Master Suite",
      bounds: { x1: -32, x2: -12, z1: 5, z2: 22 },
      spawn: { x: -16.0, y: 1.6, z: 12.8, yaw: Math.PI * 0.55 },
      mapRect: { x1: -32, x2: -12, z1: 5, z2: 22 },
      navButtons: [
        { label: "← Exit to Ground Hall", targetRoom: "g_hall", isHubJump: true },
        { label: "🚿 Outdoor Baths", targetRoom: "out_dressing", isPool: true }
      ],
      features: [
        { key: "g_b2_door", label: "Suite Door" },
        { key: "g_b2_closet_drawers", label: "Rolling Closet Drawers" },
        { key: "g_b2_steps", label: "Step Drawers" },
        { key: "g_b2_wardrobe", label: "L-Shaped Wardrobe" },
        { key: "g_b2_suitcases", label: "Suitcase Platform Lids" }
      ]
    },

    // ===================== FIRST FLOOR (EXACT SAME STRUCTURAL PLAN) =====================
    f1_hall: {
      id: "f1_hall",
      floor: 1,
      isHub: true,
      name: "1st Fl Grand Hall (Hub)",
      shortName: "Grand Hall",
      bounds: { x1: -12, x2: 32, z1: -22, z2: 22 },
      spawn: { x: 6.0, y: 14.2, z: -2.0, yaw: Math.PI * 0.15 },
      mapRect: { x1: -12, x2: 32, z1: -22, z2: 22 },
      navButtons: [
        { label: "→ Dual-Pod Suite 1", targetRoom: "f1_bed1" },
        { label: "→ Mezzanine Suite 2", targetRoom: "f1_bed2" },
        { label: "→ Staircase Landing", targetRoom: "f1_stairs" },
        { label: "→ East Terrace", targetRoom: "f1_balcony" },
        { label: "→ Open Kitchen (Next)", targetRoom: "f1_kitchen", pending: true },
        { label: "↓ Down to Ground Hall", targetRoom: "g_hall", isHubJump: true }
      ],
      features: [
        { key: "f1_balcony_curtains", label: "Terrace Curtains" },
        { key: "f1_balcony_door", label: "Terrace Glass Door" }
      ]
    },

    f1_stairs: {
      id: "f1_stairs",
      floor: 1,
      name: "1st Fl Staircase Landing",
      shortName: "Stair Landing",
      bounds: { x1: -32, x2: -12, z1: -5, z2: 5 },
      spawn: { x: -13.2, y: 14.2, z: 0.0, yaw: -Math.PI * 0.5 },
      mapRect: { x1: -32, x2: -12, z1: -5, z2: 5 },
      navButtons: [
        { label: "→ Dual-Pod Suite 1", targetRoom: "f1_bed1" },
        { label: "→ Mezzanine Suite 2", targetRoom: "f1_bed2" },
        { label: "→ 1st Fl Grand Hall", targetRoom: "f1_hall", isHubJump: true },
        { label: "↓ Down to Ground Stairs", targetRoom: "g_stairs", isHubJump: true }
      ],
      features: []
    },

    f1_balcony: {
      id: "f1_balcony",
      floor: 1,
      name: "East Villa Terrace",
      shortName: "Terrace",
      bounds: { x1: 32, x2: 39, z1: -22, z2: 22 },
      spawn: { x: 35.2, y: 14.2, z: 0.0, yaw: -Math.PI * 0.5 },
      mapRect: { x1: 32, x2: 38.5, z1: -22, z2: 22 },
      navButtons: [
        { label: "← Back to Grand Hall", targetRoom: "f1_hall", isHubJump: true }
      ],
      features: [
        { key: "f1_balcony_door", label: "Terrace Glass Door" },
        { key: "f1_balcony_curtains", label: "Terrace Curtains" }
      ]
    },

    f1_bed1: {
      id: "f1_bed1",
      floor: 1,
      name: "1st Fl Suite 1 (Dual-Pod)",
      shortName: "Dual-Pod",
      bounds: { x1: -32, x2: -12, z1: -22, z2: -5 },
      spawn: { x: -16.0, y: 14.2, z: -9.5, yaw: Math.PI * 0.65 },
      mapRect: { x1: -32, x2: -12, z1: -22, z2: -5 },
      navButtons: [
        { label: "← Exit to Grand Hall", targetRoom: "f1_hall", isHubJump: true }
      ],
      features: [
        { key: "f1_b1_door", label: "Suite Door" },
        { key: "f1_b1_drawers", label: "5 Bed Drawers" },
        { key: "f1_b1_glass", label: "Soundproof Game Glass" },
        { key: "f1_b1_curtains", label: "Pod Privacy Curtains" },
        { key: "f1_b1_wardrobe", label: "Rattan Wardrobe" }
      ]
    },

    f1_bed2: {
      id: "f1_bed2",
      floor: 1,
      name: "1st Fl Suite 2 (Mezzanine)",
      shortName: "Mezzanine",
      bounds: { x1: -32, x2: -12, z1: 5, z2: 22 },
      spawn: { x: -16.0, y: 14.2, z: 11.5, yaw: Math.PI * 0.55 },
      mapRect: { x1: -32, x2: -12, z1: 5, z2: 22 },
      navButtons: [
        { label: "↑ Climb Upper Loft", customPos: { x: -23.0, y: 20.6, z: 13.0, yaw: Math.PI * 0.25 } },
        { label: "↓ Inside Secret Base", customPos: { x: -23.5, y: 14.2, z: 17.5, yaw: 0.0 } },
        { label: "← Exit to Grand Hall", targetRoom: "f1_hall", isHubJump: true }
      ],
      features: [
        { key: "f1_b2_door", label: "Suite Door" },
        { key: "f1_b2_base_door", label: "Secret Base Door" },
        { key: "f1_b2_steps", label: "Step Storage Drawers" },
        { key: "f1_b2_screen", label: "Cinema Screen" },
        { key: "f1_b2_fridge", label: "Mini-Fridge" },
        { key: "f1_b2_wardrobe", label: "Loft Wardrobe" }
      ]
    },

    f1_kitchen: {
      id: "f1_kitchen",
      floor: 1,
      name: "1st Fl Kitchen (Awaiting Video)",
      shortName: "Kitchen Shell",
      bounds: { x1: -12, x2: 8, z1: 10, z2: 22 },
      spawn: { x: -2.0, y: 14.2, z: 15.0, yaw: 0.0 },
      mapRect: { x1: -12, x2: 8, z1: 10, z2: 22 },
      navButtons: [
        { label: "← Back to Grand Hall", targetRoom: "f1_hall", isHubJump: true }
      ],
      features: []
    },

    // ===================== OUTSIDE COMPOUND: POOL, DRESSING LOUNGE & 2 BATHROOMS =====================
    out_pool: {
      id: "out_pool",
      floor: 0,
      name: "Luxury Swimming Pool Deck",
      shortName: "Swimming Pool",
      bounds: { x1: -8, x2: 34, z1: 26, z2: 56 },
      spawn: { x: 14.0, y: 0.35, z: 51.0, yaw: 0.0 },
      mapRect: { x1: -6, x2: 32, z1: 28, z2: 52 },
      navButtons: [
        { label: "🚿 Outdoor Dressing Lounge", targetRoom: "out_dressing", isPool: true },
        { label: "→ Outdoor Bath 1", targetRoom: "out_bath1" },
        { label: "→ Outdoor Bath 2", targetRoom: "out_bath2" },
        { label: "← Enter Ground Hall", targetRoom: "g_hall", isHubJump: true }
      ],
      features: [
        { key: "pool_lights", label: "Underwater Pool LEDs" },
        { key: "pool_rinse", label: "Poolside Rinse Shower" }
      ]
    },

    out_dressing: {
      id: "out_dressing",
      floor: 0,
      name: "Outdoor Dressing Pavilion",
      shortName: "Dressing Area",
      bounds: { x1: -20, x2: -8, z1: 28, z2: 52 },
      spawn: { x: -13.0, y: 0.45, z: 40.0, yaw: Math.PI * 0.5 },
      mapRect: { x1: -19, x2: -8, z1: 28, z2: 52 },
      navButtons: [
        { label: "→ Outdoor Bath 1 (3-Zone)", targetRoom: "out_bath1" },
        { label: "→ Outdoor Bath 2 (3-Zone)", targetRoom: "out_bath2" },
        { label: "🏊 Back to Pool Deck", targetRoom: "out_pool", isPool: true },
        { label: "← Enter Ground Hall", targetRoom: "g_hall", isHubJump: true }
      ],
      features: [
        { key: "out_locker_doors", label: "Dressing Robe Lockers" }
      ]
    },

    out_bath1: {
      id: "out_bath1",
      floor: 0,
      name: "Outdoor Bathroom 1 (3-Zone)",
      shortName: "Out Bath 1",
      bounds: { x1: -32, x2: -20, z1: 28, z2: 39.5 },
      spawn: { x: -22.2, y: 0.45, z: 34.0, yaw: Math.PI * 0.5 },
      mapRect: { x1: -32, x2: -20, z1: 28, z2: 39.5 },
      navButtons: [
        { label: "← Exit to Dressing Lounge", targetRoom: "out_dressing", isHubJump: true },
        { label: "🏊 Pool Deck", targetRoom: "out_pool", isPool: true }
      ],
      features: [
        { key: "out_bath1_fluted_door", label: "Fluted Glass Door" },
        { key: "out_bath1_toilet", label: "Smart Toilet Lid" },
        { key: "out_bath1_seat", label: "Folding Shower Seat" },
        { key: "out_bath1_shower", label: "Rain Shower" },
        { key: "out_bath1_vanity", label: "Vanity Drawer" }
      ]
    },

    out_bath2: {
      id: "out_bath2",
      floor: 0,
      name: "Outdoor Bathroom 2 (3-Zone)",
      shortName: "Out Bath 2",
      bounds: { x1: -32, x2: -20, z1: 40.5, z2: 52 },
      spawn: { x: -22.2, y: 0.45, z: 46.0, yaw: Math.PI * 0.5 },
      mapRect: { x1: -32, x2: -20, z1: 40.5, z2: 52 },
      navButtons: [
        { label: "← Exit to Dressing Lounge", targetRoom: "out_dressing", isHubJump: true },
        { label: "🏊 Pool Deck", targetRoom: "out_pool", isPool: true }
      ],
      features: [
        { key: "out_bath2_fluted_door", label: "Fluted Glass Door" },
        { key: "out_bath2_toilet", label: "Smart Toilet Lid" },
        { key: "out_bath2_seat", label: "Folding Shower Seat" },
        { key: "out_bath2_shower", label: "Rain Shower" },
        { key: "out_bath2_vanity", label: "Vanity Drawer" }
      ]
    },

    exterior: {
      id: "exterior",
      floor: 0,
      name: "Open Villa Compound & Land",
      shortName: "Villa Grounds",
      bounds: { x1: -130, x2: 130, z1: -130, z2: 130 },
      spawn: { x: 46.0, y: 0.0, z: 24.0, yaw: Math.PI * 0.35 },
      navButtons: [
        { label: "→ Enter Ground Hall", targetRoom: "g_hall", isHubJump: true },
        { label: "🏊 Swimming Pool Deck", targetRoom: "out_pool", isPool: true },
        { label: "🚿 Outdoor Baths & Dressing", targetRoom: "out_dressing", isPool: true },
        { label: "→ Jump to 1st Fl Hall", targetRoom: "f1_hall", isHubJump: true }
      ],
      features: []
    }
  }
};

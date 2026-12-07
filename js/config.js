/**
 * 4-Cent Two-Story Forest House — Architectural Config & Context-Aware Room Graph
 * Coordinate System: 1 unit = 1 foot
 *   X axis: West (-) to East (+), Plinth: X = -21.5 to +21.5 (43 ft E-W)
 *   Z axis: North (-) to South (+), Plinth: Z = -15.0 to +15.0 (30 ft N-S)
 *   Y axis: Ground Floor Slab = 1.5 ft, First Floor Slab = 13.0 ft, Roof = 24.5 ft
 */
window.HOUSE_CONFIG = {
  PLOT_EW: 50,
  PLOT_NS: 35,
  PLINTH_Y: 1.5,
  F1_Y: 13.0,
  ROOF_Y: 24.5,
  EYE_HEIGHT: 5.3,

  // Exact Room Definitions (Bounding Boxes + Spawn Points + Context Navigation)
  // Every room shows ONLY its own interactive features + logical exits.
  // The Halls act as the Central Navigation Hubs for each floor!
  ROOMS: {
    // ===================== FIRST FLOOR =====================
    f1_hall: {
      id: "f1_hall",
      floor: 1,
      isHub: true,
      name: "1st Fl Grand Hall (Hub)",
      shortName: "Grand Hall",
      bounds: { x1: -8.5, x2: 21.5, z1: -15.0, z2: 15.0 },
      spawn: { x: 4.0, y: 13.0, z: -2.0, yaw: Math.PI * 0.15 },
      mapRect: { x1: -8.5, x2: 21.5, z1: -15.0, z2: 15.0 },
      navButtons: [
        { label: "→ Dual-Pod Bed 1", targetRoom: "f1_bed1" },
        { label: "→ Mezzanine Bed 2", targetRoom: "f1_bed2" },
        { label: "→ 1st Fl Bathroom", targetRoom: "f1_bath" },
        { label: "→ Forest Balcony", targetRoom: "f1_balcony" },
        { label: "→ Open Kitchen (Pending)", targetRoom: "f1_kitchen", pending: true },
        { label: "↓ Down to Ground Hall", targetRoom: "g_hall", isHubJump: true }
      ],
      features: [
        { key: "f1_balcony_curtains", label: "Balcony Curtains" },
        { key: "f1_balcony_door", label: "Balcony Glass Door" }
      ]
    },

    f1_balcony: {
      id: "f1_balcony",
      floor: 1,
      name: "East Forest Balcony",
      shortName: "Balcony",
      bounds: { x1: 21.5, x2: 26.0, z1: -15.0, z2: 15.0 },
      spawn: { x: 23.3, y: 13.0, z: 0.0, yaw: -Math.PI * 0.5 },
      mapRect: { x1: 21.5, x2: 25.5, z1: -15.0, z2: 15.0 },
      navButtons: [
        { label: "← Back to Grand Hall", targetRoom: "f1_hall", isHubJump: true }
      ],
      features: [
        { key: "f1_balcony_door", label: "Balcony Glass Door" },
        { key: "f1_balcony_curtains", label: "Balcony Curtains" }
      ]
    },

    f1_bed1: {
      id: "f1_bed1",
      floor: 1,
      name: "1st Fl Bed 1 (Dual-Pod)",
      shortName: "Dual-Pod Bed",
      bounds: { x1: -21.5, x2: -8.5, z1: -15.0, z2: 1.0 },
      spawn: { x: -11.0, y: 13.0, z: -3.0, yaw: Math.PI * 0.65 },
      mapRect: { x1: -21.5, x2: -8.5, z1: -15.0, z2: 1.0 },
      navButtons: [
        { label: "← Exit to Grand Hall", targetRoom: "f1_hall", isHubJump: true }
      ],
      features: [
        { key: "f1_b1_door", label: "Room Door" },
        { key: "f1_b1_drawers", label: "5 Bed Drawers" },
        { key: "f1_b1_glass", label: "Soundproof Game Glass" },
        { key: "f1_b1_curtains", label: "Pod Privacy Curtains" },
        { key: "f1_b1_wardrobe", label: "Rattan Wardrobe" }
      ]
    },

    f1_bed2: {
      id: "f1_bed2",
      floor: 1,
      name: "1st Fl Bed 2 (Mezzanine)",
      shortName: "Mezzanine Bed",
      bounds: { x1: -21.5, x2: -8.5, z1: 1.0, z2: 15.0 },
      spawn: { x: -11.2, y: 13.0, z: 8.5, yaw: Math.PI * 0.55 },
      mapRect: { x1: -21.5, x2: -8.5, z1: 1.0, z2: 15.0 },
      navButtons: [
        { label: "↑ Climb to Upper Loft", customPos: { x: -16.5, y: 18.8, z: 7.5, yaw: Math.PI * 0.25 } },
        { label: "↓ Inside Secret Base", customPos: { x: -17.2, y: 13.0, z: 11.2, yaw: 0.0 } },
        { label: "← Exit to Grand Hall", targetRoom: "f1_hall", isHubJump: true }
      ],
      features: [
        { key: "f1_b2_door", label: "Room Door" },
        { key: "f1_b2_base_door", label: "Secret Base Door" },
        { key: "f1_b2_steps", label: "Step Storage Drawers" },
        { key: "f1_b2_screen", label: "Cinema Screen" },
        { key: "f1_b2_fridge", label: "Mini-Fridge" },
        { key: "f1_b2_wardrobe", label: "Loft Wardrobe" }
      ]
    },

    f1_bath: {
      id: "f1_bath",
      floor: 1,
      name: "1st Fl Bathroom (3-Zone)",
      shortName: "1st Fl Bath",
      bounds: { x1: -8.5, x2: -1.5, z1: -15.0, z2: -7.0 },
      spawn: { x: -5.0, y: 13.0, z: -8.4, yaw: Math.PI },
      mapRect: { x1: -8.5, x2: -1.5, z1: -15.0, z2: -7.0 },
      navButtons: [
        { label: "← Exit to Grand Hall", targetRoom: "f1_hall", isHubJump: true }
      ],
      features: [
        { key: "f1_bath_fluted_door", label: "Fluted Glass Door" },
        { key: "f1_bath_toilet", label: "Smart Toilet Lid" },
        { key: "f1_bath_seat", label: "Folding Shower Seat" },
        { key: "f1_bath_shower", label: "Rain Shower" },
        { key: "f1_bath_vanity", label: "Vanity Drawer" }
      ]
    },

    f1_kitchen: {
      id: "f1_kitchen",
      floor: 1,
      name: "1st Fl Kitchen (Pending Video)",
      shortName: "Kitchen Shell",
      bounds: { x1: -8.5, x2: 4.5, z1: 6.0, z2: 15.0 },
      spawn: { x: -2.0, y: 13.0, z: 9.5, yaw: 0.0 },
      mapRect: { x1: -8.5, x2: 4.5, z1: 6.0, z2: 15.0 },
      navButtons: [
        { label: "← Back to Grand Hall", targetRoom: "f1_hall", isHubJump: true }
      ],
      features: []
    },

    // ===================== GROUND FLOOR =====================
    g_hall: {
      id: "g_hall",
      floor: 0,
      isHub: true,
      name: "Ground Hall & Stairs (Hub)",
      shortName: "Ground Hall",
      bounds: { x1: -8.5, x2: 21.5, z1: -15.0, z2: 15.0 },
      spawn: { x: 4.5, y: 1.5, z: -2.0, yaw: Math.PI * 0.7 },
      mapRect: { x1: -8.5, x2: 21.5, z1: -15.0, z2: 15.0 },
      navButtons: [
        { label: "→ Loft & Dev Bed 1", targetRoom: "g_bed1" },
        { label: "→ Master Bed 2", targetRoom: "g_bed2" },
        { label: "→ Common Bath 1", targetRoom: "g_bath1" },
        { label: "→ Master Bath 2", targetRoom: "g_bath2" },
        { label: "→ Forest Compound", targetRoom: "exterior" },
        { label: "↑ Up Stairs to 1st Floor", targetRoom: "f1_hall", isHubJump: true }
      ],
      features: []
    },

    g_bed1: {
      id: "g_bed1",
      floor: 0,
      name: "Ground Bed 1 (Loft & Dev)",
      shortName: "Loft & Dev Bed",
      bounds: { x1: -21.5, x2: -8.5, z1: -15.0, z2: -3.0 },
      spawn: { x: -11.0, y: 1.5, z: -6.2, yaw: Math.PI * 0.65 },
      mapRect: { x1: -21.5, x2: -8.5, z1: -15.0, z2: -3.0 },
      navButtons: [
        { label: "↑ Climb Loft Bed", customPos: { x: -17.5, y: 8.1, z: -7.5, yaw: -Math.PI * 0.5 } },
        { label: "↓ Inside Dev Cave", customPos: { x: -17.2, y: 1.5, z: -7.0, yaw: Math.PI * 0.5 } },
        { label: "← Exit to Ground Hall", targetRoom: "g_hall", isHubJump: true }
      ],
      features: [
        { key: "g_b1_door", label: "Room Door" },
        { key: "g_b1_cave_doors", label: "Dev Cave Sliding Doors" },
        { key: "g_b1_wardrobe", label: "Entry Wardrobe" },
        { key: "g_b1_tv", label: "55\" Smart TV" },
        { key: "g_b1_fridge", label: "Mini-Fridge" },
        { key: "g_b1_bench", label: "Window Bench Cabinets" }
      ]
    },

    g_bath1: {
      id: "g_bath1",
      floor: 0,
      name: "Ground Bath 1 (3-Zone)",
      shortName: "Common Bath",
      bounds: { x1: -21.5, x2: -15.0, z1: -3.0, z2: 3.0 },
      spawn: { x: -16.2, y: 1.5, z: 0.0, yaw: Math.PI * 0.5 },
      mapRect: { x1: -21.5, x2: -15.0, z1: -3.0, z2: 3.0 },
      navButtons: [
        { label: "← Exit to Ground Hall", targetRoom: "g_hall", isHubJump: true }
      ],
      features: [
        { key: "g_bath1_fluted_door", label: "Fluted Glass Door" },
        { key: "g_bath1_toilet", label: "Smart Toilet Lid" },
        { key: "g_bath1_seat", label: "Folding Shower Seat" },
        { key: "g_bath1_shower", label: "Rain Shower" },
        { key: "g_bath1_vanity", label: "Vanity Drawer" }
      ]
    },

    g_bath2: {
      id: "g_bath2",
      floor: 0,
      name: "Master Bath 2 (3-Zone)",
      shortName: "Master Bath",
      bounds: { x1: -15.0, x2: -8.5, z1: -3.0, z2: 3.0 },
      spawn: { x: -10.0, y: 1.5, z: 0.0, yaw: Math.PI * 0.5 },
      mapRect: { x1: -15.0, x2: -8.5, z1: -3.0, z2: 3.0 },
      navButtons: [
        { label: "← Back to Master Bed 2", targetRoom: "g_bed2" },
        { label: "← Ground Hall", targetRoom: "g_hall", isHubJump: true }
      ],
      features: [
        { key: "g_bath2_fluted_door", label: "Fluted Glass Door" },
        { key: "g_bath2_toilet", label: "Smart Toilet Lid" },
        { key: "g_bath2_seat", label: "Folding Shower Seat" },
        { key: "g_bath2_shower", label: "Rain Shower" },
        { key: "g_bath2_vanity", label: "Vanity Drawer" }
      ]
    },

    g_bed2: {
      id: "g_bed2",
      floor: 0,
      name: "Ground Master Bed 2",
      shortName: "Master Bed 2",
      bounds: { x1: -21.5, x2: -8.5, z1: 3.0, z2: 15.0 },
      spawn: { x: -10.8, y: 1.5, z: 8.8, yaw: Math.PI * 0.55 },
      mapRect: { x1: -21.5, x2: -8.5, z1: 3.0, z2: 15.0 },
      navButtons: [
        { label: "→ Master Bath 2", targetRoom: "g_bath2" },
        { label: "← Exit to Ground Hall", targetRoom: "g_hall", isHubJump: true }
      ],
      features: [
        { key: "g_b2_door", label: "Room Door" },
        { key: "g_b2_closet_drawers", label: "Rolling Closet Drawers" },
        { key: "g_b2_steps", label: "Step Drawers" },
        { key: "g_b2_wardrobe", label: "L-Shaped Wardrobe" },
        { key: "g_b2_suitcases", label: "Suitcase Platform Lids" }
      ]
    },

    exterior: {
      id: "exterior",
      floor: 0,
      name: "4-Cent Forest Compound",
      shortName: "Forest Plot",
      bounds: { x1: -60, x2: 60, z1: -60, z2: 60 },
      spawn: { x: 30.0, y: 0.0, z: 12.0, yaw: Math.PI * 0.38 },
      navButtons: [
        { label: "→ Enter Ground Hall", targetRoom: "g_hall", isHubJump: true },
        { label: "→ Jump to 1st Fl Hall", targetRoom: "f1_hall", isHubJump: true }
      ],
      features: []
    }
  }
};

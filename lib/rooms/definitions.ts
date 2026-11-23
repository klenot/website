import type { Hotspot, Polygon, RoomDefinition, RoomId } from "./types";
import { box } from "./objects";
import { officeObjects } from "./office-objects";
import { homeObjects } from "./home-objects";

const spot = (id: string, label: string, hitArea: Polygon, x: number, y: number, ax: number, ay: number, radius = 80): Hotspot => ({
  id, label, hitArea, approach: { x, y }, anchor: { x: ax, y: ay }, radius, action: { kind: "inspect" },
});

/** Native artwork coordinates. Collision shapes describe feet on the floor;
 * foreground contours describe the visible furniture above those footprints. */
export const rooms: Record<RoomId, RoomDefinition> = {
  office: {
    id: "office", label: "Office", subtitle: "Prague · Work mode",
    image: "/rooms/office.webp", poster: "/rooms/office-poster.webp",
    width: 1536, height: 1024, avatarHeight: 390, spawn: { x: 1090, y: 745 },
    floor: [[40, 614], [738, 278], [1361, 390], [1361, 798], [1395, 811], [1315, 986], [40, 986]],
    objects: officeObjects,
    hotspots: [
      spot("work", "At the MacBook", box(400, 455, 158, 116), 770, 780, 485, 475, 88),
      spot("cv", "CV", box(698, 530, 122, 73), 880, 730, 766, 540),
      spot("whiteboard", "At the whiteboard", box(860, 55, 315, 231), 1010, 355, 1010, 165),
      spot("recovery", "A short reset", [[672, 439], [733, 390], [1067, 451], [1020, 517]], 880, 550, 870, 420, 85),
      spot("reviews", "Reviews", box(589, 841, 85, 63), 760, 850, 625, 848, 72),
      spot("pro-bono", "Pro bono", box(679, 841, 109, 64), 940, 850, 735, 848, 72),
      spot("notes", "Notes & writing", box(505, 844, 79, 57), 520, 865, 545, 848, 65),
      { ...spot("home-door", "Head home", box(1360, 290, 135, 515), 1295, 680, 1420, 520, 85), action: { kind: "door", room: "home" } },
    ],
  },
  home: {
    id: "home", label: "Home", subtitle: "After hours · Make yourself at home",
    image: "/rooms/home.webp", poster: "/rooms/home-poster.webp",
    width: 1672, height: 941, avatarHeight: 320, spawn: { x: 285, y: 700 },
    floor: [[30, 858], [460, 307], [1230, 307], [1648, 630], [1488, 906], [150, 906]],
    objects: homeObjects,
    hotspots: [
      spot("chess", "A game of chess", box(775, 269, 134, 81), 843, 490, 843, 275, 85),
      spot("playstation", "PlayStation", box(390, 250, 75, 125), 510, 590, 430, 280, 85),
      spot("guitar", "Guitar", box(1368, 394, 124, 247), 1345, 665, 1450, 440, 85),
      spot("books", "On the bookshelf", box(1335, 119, 305, 506), 1270, 530, 1465, 345, 85),
      spot("hand-chair", "Take a seat", box(1118, 264, 180, 236), 1165, 555, 1210, 340, 75),
      spot("v8", "The V8 build", box(167, 401, 107, 103), 310, 650, 220, 448, 75),
      spot("sofa", "Time to switch off", homeObjects.find(object => object.id === "sofa")!.parts[0].outline, 850, 700, 655, 510, 90),
      { ...spot("office-door", "Back to the office", box(75, 350, 75, 460), 285, 700, 115, 550, 85), action: { kind: "door", room: "office" } },
    ],
  },
};

import type { Layout } from "./routes.ts";
export const districts = [
  {
    name: "The Forgotten Courtyard",
    sky: 1,
    shape: 0,
    intro:
      "It is Diwali. Every window in the city has gone dark. In an abandoned courtyard, the last burning diya gives up a tiny flame. Its name is Flicker.",
    task: "Two bowls of Rangoli powder lie beside the lamp. Draw a yellow bridge and a red updraft. Catch every gold spark on the way to the next diya.",
    win: "A row of lamps wakes along the courtyard steps. Beyond the gate, the market shutters are still closed.",
  },
  {
    name: "The Silent Bazaar",
    sky: 4,
    shape: 0,
    intro:
      "Flicker has given away some of its light. Among the empty stalls, a bowl of green powder stirs. A curl of vine reaches out.",
    task: "Bridge both gaps. Drag a green vine from the glowing bowl to your path. Touching it restores light before Flicker fades.",
    win: "Green tendrils wind around the stalls. Someone draws back a shutter. Then the first drops hit the awnings.",
  },
  {
    name: "The Monsoon Alley",
    sky: 2,
    shape: 1,
    intro:
      "The lanes have become rivers. A blue bowl spins in the flood. White powder stays dry beneath a folded leaf.",
    task: "Draw one blue current through the gold sparks, from left to right. Cap both showers with white. A little rain costs light. Too much puts Flicker out.",
    win: "The wet stones shine like mirrors. Across the water, an old stairway leads down to the stepwell.",
  },
  {
    name: "The Sunken Stepwell",
    sky: 5,
    shape: 0,
    intro:
      "Far below the city, a banyan has split the stairs. Flicker can barely reach the next landing. A forgotten bowl glows in the roots.",
    task: "Place a red updraft near each takeoff. Link the green bowl to the flight between them. Let gravity bring Flicker down to the stone.",
    win: "The water catches the light of a hundred lamps. High above the steps, a shadow stretches across the palace.",
  },
  {
    name: "The Palace of Shadows",
    sky: 6,
    shape: 1,
    intro:
      "The palace guards its last bowl behind two curtains of shadow. A violet pinch slips through the dark and opens a narrow passage.",
    task: "Bend a blue current through the sparks. Draw a short violet line across each dark curtain where Flicker will pass.",
    win: "The palace doors swing open. On the riverbank stands the great ceremonial diya. Its wick has waited all night.",
  },
  {
    name: "The Last Rangoli",
    sky: 3,
    shape: 2,
    intro:
      "Four lamps remain by the river. The ceremonial diya needs every bit of light Flicker has left. Behind it, five districts are shining.",
    task: "Use all six powders. Cross the gap, rise, ride the blue current and stay sheltered. Feed the flame with green and pierce the shadow with violet.",
    win: "One small flame becomes a city of lights.",
  },
];
export const last = districts.length - 1;
export function terrain(
  map: Layout,
  index: number,
  roll: (min: number, max: number) => number,
) {
  map.name = districts[index].name;
  if (index === 1) {
    const y = roll(345, 485),
      mid = map.reverse ? roll(298, 350) : roll(455, 506),
      end = roll(320, 490);
    const x = roll(213, 265),
      a = roll(473, 535),
      b = a + roll(130, 165),
      c = roll(944, 1010);
    map.floor = [
      [0, x, y],
      [a, b, mid],
      [c, 1280, end],
    ];
    map.guide = [
      [x, y, a, mid],
      [b, mid, c, end],
    ].map(([start, h, stop, g], j) => ({
      k: 0,
      p: [
        { x: start - 15, y: h },
        {
          x: Math.round((start + stop) / 2),
          y: (h + g) / 2 + (j ? 1 : -1) * (map.reverse ? 1 : -1) * roll(34, 58),
        },
        { x: stop + 15, y: g },
      ],
    }));
  }
  if (index === 3) {
    const y = roll(492, 535),
      mid = y - roll(78, 122),
      end = mid - roll(82, 119);
    const a = roll(223, 278),
      b = roll(692, 750);
    map.floor = [
      [0, a, y],
      [a + 160, b, mid],
      [b + 155, 1280, end],
    ];
    map.guide = [
      [a, y],
      [b, mid],
    ].map(([x, h]) => ({
      k: 1,
      p: [
        { x: x - 30, y: h },
        { x: x - 30 + roll(-6, 6), y: h - roll(55, 82) },
      ],
    }));
  }
  if (index === 4) {
    map.showers = [];
    map.guide = map.guide.filter((s) => s.k !== 3);
  }
}
export function lesson(index: number, map: Layout) {
  const [floor, guide] = [
    [
      [
        [0, 260, 485],
        [570, 755, 485],
        [865, 1280, 355],
      ],
      [
        [0, 245, 485, 585, 485],
        [1, 710, 485, 710, 402],
      ],
    ],
    [
      [
        [0, 305, 480],
        [925, 1280, 360],
      ],
      [
        [2, 277, 462, 956, 333],
        [3, 430, 215, 840, 215],
      ],
    ],
    [
      [
        [0, 215, 510],
        [480, 635, 510],
        [995, 1280, 330],
      ],
      [
        [0, 200, 510, 495, 510],
        [1, 595, 505, 595, 439],
        [2, 653, 317, 1020, 301],
        [3, 670, 183, 965, 183],
        [4, 532, 346, 532, 495],
        [5, 1017, 310, 1102, 310],
      ],
    ],
  ][index - 6];
  map.floor = floor;
  map.guide = guide.map(([k, x, y, u, v]) => ({
    k,
    p: [
      { x, y },
      { x: u, y: v },
    ],
  }));
  map.showers = index === 6 ? [] : index === 7 ? [[460, 810]] : [[695, 940]];
  map.stock = [
    [410, 165, 0, 0],
    [0, 0, 810, 460],
    [365, 145, 470, 350, 215, 150],
  ][index - 6];
  map.drain = index === 8 ? 0.111 : 0.055;
  if (index === 8) {
    map.bowl = map.guide[4].p[0];
    map.curtains = [1060];
  }
  map.name = ["Bridges & lift", "Wind & rain", "Vines & portals"][
    index - 6
  ];
  map.reverse = false;
  return map;
}

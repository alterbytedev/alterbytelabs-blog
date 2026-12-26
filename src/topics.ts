// Every topic of the blog, with the colour and line drawing of its covers.
// To add a topic, add one entry: the post schema, the home page filter and the
// covers all read this list. AGENTS.md describes the style to keep.

type Point = { x: number; y: number };

type Area = {
  width: number;
  height: number;
  /** Centre of the cover. */
  cx: number;
  cy: number;
  /** How far a drawing may go from the centre, up and down. */
  reach: number;
};

type Topic = {
  background: string;
  /** Colour of the lines, dots and letters: #fff or #000. */
  ink: string;
  /** Thin lines as SVG path data, and the points that get a dot. */
  draw: (area: Area) => { lines: string; nodes: Point[] };
};

const line = (points: Point[]) =>
  `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;

/** `count` points on a circle, starting at the top. `turn` is in steps. */
const ring = ({ cx, cy }: Area, count: number, radius: number, turn = 0) =>
  Array.from({ length: count }, (_, i) => {
    const angle = ((i + turn) / count) * Math.PI * 2 - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
    };
  });

const topics = {
  // A mesh: every node on the ring links to two distant ones.
  networking: {
    background: "#2478e0",
    ink: "#fff",
    draw: area => {
      const nodes = ring(area, 18, area.reach);
      const lines = nodes.flatMap((from, i) =>
        [5, 7].map(hop => line([from, nodes[(i + hop) % nodes.length]]))
      );
      return { lines: lines.join(""), nodes };
    },
  },
  // Layers of defence: nested hexagons, each turned a little further.
  security: {
    background: "#000",
    ink: "#fff",
    draw: area => {
      const layers = Array.from({ length: 9 }, (_, i) =>
        ring(area, 6, (area.reach * 1.1 * (i + 1)) / 9, (i + 1) * 0.09)
      );
      return {
        lines: layers.map(corners => `${line(corners)}Z`).join(""),
        nodes: layers[8],
      };
    },
  },
  // Repeating runs: the same wave, shifted a step each time.
  automation: {
    background: "#ffc53d",
    ink: "#000",
    draw: ({ width, cy, reach }) => {
      const waves = Array.from({ length: 7 }, (_, run) =>
        Array.from({ length: 49 }, (_, i) => ({
          x: (width * i) / 48,
          y: cy + Math.sin(i / 3.8 + run * 0.35) * reach * (1 - run * 0.12),
        }))
      );
      return {
        lines: waves.map(line).join(""),
        nodes: waves[0].filter((_, i) => i % 4 === 2),
      };
    },
  },
} satisfies Record<string, Topic>;

export type TopicName = keyof typeof topics;

export const TOPICS = Object.keys(topics) as [TopicName, ...TopicName[]];

export const getTopic = (name: TopicName): Topic => topics[name];

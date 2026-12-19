// Board cover gradients, Trello-style: each board/workspace gets
// a rich color cover (no logo, no letter tile). Blue family with
// indigo/violet/teal variety so boards are easy to tell apart.
const COVERS = [
  "linear-gradient(135deg, #0c66e4 0%, #0747a6 100%)", // Trello blue
  "linear-gradient(135deg, #0284c7 0%, #0c4a6e 100%)", // ocean
  "linear-gradient(135deg, #4f46e5 0%, #312e81 100%)", // indigo
  "linear-gradient(135deg, #0891b2 0%, #164e63 100%)", // teal
  "linear-gradient(135deg, #7c3aed 0%, #4c1d95 100%)", // violet
  "linear-gradient(135deg, #1d4ed8 0%, #172554 100%)", // deep blue
];

// Small stable hash so a board always keeps its own cover color.
export function coverGradient(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return COVERS[hash % COVERS.length];
}

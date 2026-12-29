import { cn } from "@/lib/utils";

/**
 * The workbench's loading mark: a brain outline whose neurons fire in turn
 * along the links between them. Drawn in currentColor so it takes the colour
 * of whatever it sits in, and still under prefers-reduced-motion.
 */
export function AiThinking({ className, label = "Working" }: { className?: string; label?: string }) {
  const nodes: [number, number][] = [
    [8, 8],
    [12, 6],
    [16, 8],
    [9, 13],
    [15, 13],
    [12, 16],
  ];
  const links: [number, number][] = [
    [0, 1],
    [1, 2],
    [0, 3],
    [2, 4],
    [3, 5],
    [4, 5],
    [1, 5],
  ];
  return (
    <svg viewBox="0 0 24 24" className={cn("wb-ai-thinking size-4", className)} role="img" aria-label={label}>
      <path
        d="M12 3.5c-1.6-1.2-4.2-.9-5.3.9-1.9.1-3.2 1.9-2.8 3.7-1.5 1-1.8 3.2-.6 4.5-.8 1.6.1 3.6 1.9 4 .4 1.9 2.4 3 4.2 2.3.8.9 1.7 1.2 2.6 1.1m0-16.5c1.6-1.2 4.2-.9 5.3.9 1.9.1 3.2 1.9 2.8 3.7 1.5 1 1.8 3.2.6 4.5.8 1.6-.1 3.6-1.9 4-.4 1.9-2.4 3-4.2 2.3-.8.9-1.7 1.2-2.6 1.1m0-16.5v16.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.2}
        strokeLinecap="round"
        opacity={0.35}
      />
      {links.map(([a, b], i) => (
        <line
          key={i}
          x1={nodes[a][0]}
          y1={nodes[a][1]}
          x2={nodes[b][0]}
          y2={nodes[b][1]}
          stroke="currentColor"
          strokeWidth={0.9}
          className="wb-ai-synapse"
          style={{ animationDelay: `${i * 0.18}s` }}
        />
      ))}
      {nodes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.35} fill="currentColor" className="wb-ai-neuron" style={{ animationDelay: `${i * 0.22}s` }} />
      ))}
    </svg>
  );
}

import React from 'react';
import { HunterStats } from '../types';

interface StatHexagonProps {
  stats: HunterStats;
  color?: string;
  className?: string;
  onStatClick?: (stat: keyof HunterStats) => void;
}

const StatHexagon: React.FC<StatHexagonProps> = ({ stats, color = "#00F0FF", className = "", onStatClick }) => {
  // Config
  const size = 200;
  const center = size / 2;
  const radius = size * 0.4;
  
  // Stats Order: Focus, Logic, Memory, Speed, Accuracy
  const statKeys: (keyof HunterStats)[] = ['focus', 'logic', 'memory', 'speed', 'accuracy'];
  const labels = ["FOCUS", "LOGIC", "MEMORY", "SPEED", "ACCURACY"];
  
  const getPoint = (value: number, index: number, total: number) => {
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2; // Start at top
    // Normalize value 0-100 to radius
    const r = (value / 100) * radius;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return `${x},${y}`;
  };

  const polyPoints = statKeys.map((key, i) => getPoint(stats[key], i, 5)).join(' ');
  const bgPoints = statKeys.map((_, i) => getPoint(100, i, 5)).join(' ');
  const midPoints = statKeys.map((_, i) => getPoint(50, i, 5)).join(' ');

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        {/* Background Web */}
        <polygon points={bgPoints} fill="none" stroke="#333" strokeWidth="1" />
        <polygon points={midPoints} fill="none" stroke="#222" strokeWidth="1" style={{ strokeDasharray: "4 2" }} />
        
        {/* Stat Shape with Animation */}
        <polygon 
          points={polyPoints} 
          fill={color} 
          fillOpacity="0.2" 
          stroke={color} 
          strokeWidth="2"
          filter="url(#glow)"
          className="transition-all duration-1000 ease-out"
        />
        
        {/* Axis Lines */}
        {statKeys.map((_, i) => {
           const p = getPoint(100, i, 5);
           return <line key={i} x1={center} y1={center} x2={p.split(',')[0]} y2={p.split(',')[1]} stroke="#222" strokeWidth="1" />;
        })}

        {/* Interactive Points & Labels */}
        {statKeys.map((key, i) => {
             const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
             
             // Label Position
             const labelRadius = radius + 20;
             const lx = center + labelRadius * Math.cos(angle);
             const ly = center + labelRadius * Math.sin(angle);
             
             // Click Target Position (Tip of the stat on the 100% radius line)
             const tipP = getPoint(100, i, 5); 
             const tx = parseFloat(tipP.split(',')[0]);
             const ty = parseFloat(tipP.split(',')[1]);

             // Actual Value Point
             const valP = getPoint(stats[key], i, 5);
             const vx = parseFloat(valP.split(',')[0]);
             const vy = parseFloat(valP.split(',')[1]);

             // Text Anchor logic
             let anchor: React.SVGAttributes<SVGTextElement>['textAnchor'] = "middle";
             let baseline: React.SVGAttributes<SVGTextElement>['alignmentBaseline'] = "middle";
             if (i === 1) { anchor = "start"; } // Logic (Right Top)
             if (i === 4) { anchor = "end"; } // Accuracy (Left Top)
             if (i === 2) { baseline = "hanging"; } // Memory (Bottom Right)
             if (i === 3) { baseline = "hanging"; } // Speed (Bottom Left)

             return (
                 <g key={key} onClick={() => onStatClick?.(key)} className="group cursor-pointer">
                     {/* Invisible Click Target Area around the vertex */}
                     <circle cx={tx} cy={ty} r="15" fill="transparent" />
                     
                     {/* Visible Dot on the actual value */}
                     <circle cx={vx} cy={vy} r="3" fill={color} className="transition-all duration-1000 ease-out" />
                     <circle cx={vx} cy={vy} r="6" stroke={color} fill="transparent" className="opacity-0 group-hover:opacity-100 transition-opacity" />

                     {/* Label */}
                     <text 
                        x={lx} 
                        y={ly} 
                        fill="#6b7280" 
                        fontSize="10" 
                        fontFamily="Orbitron" 
                        fontWeight="bold"
                        textAnchor={anchor} 
                        alignmentBaseline={baseline}
                        className="group-hover:fill-white transition-colors select-none"
                     >
                         {labels[i]}
                     </text>
                 </g>
             )
        })}
        
        <defs>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
        </defs>
      </svg>
    </div>
  );
};

export default StatHexagon;
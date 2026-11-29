'use client';

import { cn } from '@/lib/utils';

interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

interface ProgressChartProps {
  data: ChartDataPoint[];
  type?: 'bar' | 'line' | 'area';
  height?: number;
  showGrid?: boolean;
  showLabels?: boolean;
  maxValue?: number;
  className?: string;
  animate?: boolean;
}

export function ProgressChart({
  data,
  type = 'bar',
  height = 200,
  showGrid = true,
  showLabels = true,
  maxValue,
  className,
  animate = true,
}: ProgressChartProps) {
  if (data.length === 0) {
    return (
      <div className={cn('h-[200px] flex items-center justify-center bg-gray-light/50 rounded-lg', className)}>
        <p className="text-text-secondary">Nenhum dado disponível</p>
      </div>
    );
  }

  const calculatedMax = maxValue || Math.max(...data.map((d) => d.value)) * 1.2;
  const barWidth = type === 'bar' ? 40 : 0;

  return (
    <div className={cn('w-full', className)} style={{ height }} role="img" aria-label="Gráfico de progresso">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
        {showGrid && (
          <g className="grid-lines" stroke="currentColor" strokeWidth="0.5" opacity="0.1">
            {[0, 25, 50, 75, 100].map((y) => (
              <line key={y} x1="0" y1={y} x2="100" y2={y} />
            ))}
          </g>
        )}

        {type === 'bar' && (
          <g className="bars">
            {data.map((point, index) => {
              const x = 10 + (index * (80 / Math.max(data.length - 1, 1)));
              const barHeight = (point.value / calculatedMax) * 75;
              const y = 90 - barHeight;
              const color = point.color || '#C2410C';

              return (
                <rect
                  key={index}
                  x={x - barWidth / 2}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  fill={color}
                  rx={4}
                  ry={4}
                  style={{
                    transformOrigin: `center bottom`,
                    animation: animate ? `growBar 0.5s ease-out ${index * 0.1}s both` : 'none',
                  }}
                />
              );
            })}
          </g>
        )}

        {type === 'line' && (
          <g className="line-chart" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path
              d={data
                .map((point, index) => {
                  const x = 10 + (index * (80 / Math.max(data.length - 1, 1)));
                  const y = 90 - (point.value / calculatedMax) * 75;
                  return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
                })
                .join(' ')}
              stroke="#C2410C"
              style={{
                strokeDasharray: animate ? '1000' : 'none',
                strokeDashoffset: animate ? '1000' : 'none',
                animation: animate ? 'drawLine 1s ease-out forwards' : 'none',
              }}
            />
            {data.map((point, index) => (
              <circle
                key={index}
                cx={10 + (index * (80 / Math.max(data.length - 1, 1)))}
                cy={90 - (point.value / calculatedMax) * 75}
                r={4}
                fill="#C2410C"
                stroke="white"
                strokeWidth={2}
              />
            ))}
          </g>
        )}

        {type === 'area' && (
          <g className="area-chart">
            <path
              d={[
                `M 10 90`,
                ...data.map((point, index) => {
                  const x = 10 + (index * (80 / Math.max(data.length - 1, 1)));
                  const y = 90 - (point.value / calculatedMax) * 75;
                  return `L ${x} ${y}`;
                }),
                `L ${10 + (80 * (data.length - 1) / Math.max(data.length - 1, 1))} 90`,
                'Z',
              ].join(' ')}
              fill="url(#areaGradient)"
              style={{
                animation: animate ? 'fadeIn 0.8s ease-out' : 'none',
              }}
            />
            <defs>
              <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C2410C" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#C2410C" stopOpacity="0" />
              </linearGradient>
            </defs>
          </g>
        )}

        {showLabels && (
          <g className="labels" fontSize="8" fill="#6B7280" textAnchor="middle">
            {data.map((point, index) => (
              <text
                key={index}
                x={10 + (index * (80 / Math.max(data.length - 1, 1)))}
                y={95}
                className="truncate"
              >
                {point.label}
              </text>
            ))}
          </g>
        )}
      </svg>

      <style jsx global>{`
        @keyframes growBar {
          from {
            transform: scaleY(0);
          }
          to {
            transform: scaleY(1);
          }
        }
        @keyframes drawLine {
          to {
            strokeDashoffset: 0;
          }
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}

export interface StatTileProps {
  label: string;
  value: string | number;
  trend?: {
    value: number;
    label: string;
  };
  icon?: React.ReactNode;
  className?: string;
}

export function StatTile({ label, value, trend, icon, className }: StatTileProps) {
  return (
    <div className={cn('bg-white p-6 rounded-xl border border-gray-neutral', className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-text-secondary">{label}</p>
          <p className="text-3xl font-bold text-text-primary mt-1">{value}</p>
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              <span
                className={cn(
                  'text-sm font-medium',
                  trend.value >= 0 ? 'text-green-600' : 'text-red-600'
                )}
              >
                {trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}%
              </span>
              <span className="text-sm text-text-secondary">{trend.label}</span>
            </div>
          )}
        </div>
        {icon && <div className="text-text-secondary">{icon}</div>}
      </div>
    </div>
  );
}

export interface ProgressRingProps {
  progress: number; 
  size?: number;
  strokeWidth?: number;
  showPercentage?: boolean;
  className?: string;
}

export function ProgressRing({
  progress = 0,
  size = 120,
  strokeWidth = 8,
  showPercentage = true,
  className,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#C2410C"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 0.8s ease-out',
          }}
        />
      </svg>
      {showPercentage && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold text-text-primary">{Math.round(progress)}%</span>
        </div>
      )}
    </div>
  );
}

export interface EvolutionChartDataPoint {
  date: string;
  exerciseName: string;
  weight: number;
  volume: number;
}

export interface EvolutionChartProps {
  data: EvolutionChartDataPoint[];
  height?: number;
  className?: string;
}

export function EvolutionChart({ data, height = 300, className }: EvolutionChartProps) {
  if (data.length === 0) {
    return (
      <div className={cn('h-[300px] flex items-center justify-center bg-gray-light/50 rounded-lg', className)}>
        <p className="text-text-secondary">Nenhum dado de evolução disponível</p>
      </div>
    );
  }

  
  const exerciseGroups = data.reduce((acc, point) => {
    if (!acc[point.exerciseName]) {
      acc[point.exerciseName] = [];
    }
    acc[point.exerciseName].push(point);
    return acc;
  }, {} as Record<string, EvolutionChartDataPoint[]>);

  const exercises = Object.keys(exerciseGroups);
  const colors = ['#C2410C', '#2563EB', '#16A34A', '#CA8A04', '#9333EA', '#DC2626'];
  const maxVolume = Math.max(...data.map(d => d.volume)) * 1.2;
  const maxWeight = Math.max(...data.map(d => d.weight)) * 1.2;

  
  const dates = [...new Set(data.map(d => d.date))].sort();
  const dateLabels = dates.map(d => {
    const date = new Date(d);
    return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}`;
  });

  return (
    <div className={cn('w-full', className)} style={{ height }} role="img" aria-label="Gráfico de evolução de carga">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
        <defs>
          <linearGradient id="gridGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.1" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        
        <g className="grid-lines" stroke="currentColor" strokeWidth="0.5" opacity="0.1">
          {[0, 25, 50, 75, 100].map((y) => (
            <line key={y} x1="10" y1={y} x2="90" y2={y} />
          ))}
          {dates.map((_, index) => {
            const x = 10 + (index * (80 / Math.max(dates.length - 1, 1)));
            return <line key={index} x1={x} y1="0" x2={x} y2="100" />;
          })}
        </g>

        
        <g className="evolution-lines" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {exercises.map((exercise, exerciseIndex) => {
            const exerciseData = exerciseGroups[exercise];
            const color = colors[exerciseIndex % colors.length];

            return (
              <g key={exercise}>
                <path
                  d={exerciseData
                    .map((point, index) => {
                      const dateIndex = dates.indexOf(point.date);
                      const x = 10 + (dateIndex * (80 / Math.max(dates.length - 1, 1)));
                      const y = 90 - (point.weight / maxWeight) * 75;
                      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
                    })
                    .join(' ')}
                  stroke={color}
                  strokeDasharray="1000"
                  strokeDashoffset="1000"
                  style={{
                    animation: 'drawLine 1s ease-out forwards',
                    animationDelay: `${exerciseIndex * 0.1}s`,
                  }}
                />
                
                {exerciseData.map((point, pointIndex) => {
                  const dateIndex = dates.indexOf(point.date);
                  const x = 10 + (dateIndex * (80 / Math.max(dates.length - 1, 1)));
                  const y = 90 - (point.weight / maxWeight) * 75;
                  return (
                    <circle
                      key={pointIndex}
                      cx={x}
                      cy={y}
                      r={4}
                      fill={color}
                      stroke="white"
                      strokeWidth={2}
                    />
                  );
                })}
              </g>
            );
          })}
        </g>

        
        <g className="x-labels" fontSize="8" fill="#6B7280" textAnchor="middle">
          {dates.map((_, index) => (
            <text
              key={index}
              x={10 + (index * (80 / Math.max(dates.length - 1, 1)))}
              y={95}
              className="truncate"
            >
              {dateLabels[index]}
            </text>
          ))}
        </g>

        
        <g className="legend" fontSize="10" fill="#374151">
          {exercises.map((exercise, index) => (
            <g key={exercise} transform={`translate(10, ${10 + index * 12})`}>
              <rect x="0" y="0" width="12" height="12" rx="2" fill={colors[index % colors.length]} />
              <text x="16" y="9" className="truncate" style={{ maxWidth: '120px' }}>
                {exercise.length > 18 ? exercise.substring(0, 18) + '...' : exercise}
              </text>
            </g>
          ))}
        </g>
      </svg>

      <style jsx global>{`
        @keyframes drawLine {
          to {
            strokeDashoffset: 0;
          }
        }
      `}</style>
    </div>
  );
}
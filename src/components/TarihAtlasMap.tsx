import React, { useMemo, useState } from 'react';
import { Compass, Flag, Landmark, MapPin, ScrollText, Swords } from 'lucide-react';
import { MAP_PERIODS, MapNode } from '../data/tarihStudioData';

const KIND_META: Record<
  MapNode['kind'],
  { label: string; colorClass: string; fillHex: string; icon: React.ComponentType<{ className?: string }> }
> = {
  başkent: {
    label: 'Başkent',
    colorClass: 'text-amber-700 dark:text-amber-400',
    fillHex: '#b45309',
    icon: Landmark,
  },
  savaş: {
    label: 'Savaş / Cephe',
    colorClass: 'text-rose-700 dark:text-rose-400',
    fillHex: '#be123c',
    icon: Swords,
  },
  kongre: {
    label: 'Kongre / Genelge',
    colorClass: 'text-blue-700 dark:text-blue-400',
    fillHex: '#1d4ed8',
    icon: Flag,
  },
  antlaşma: {
    label: 'Antlaşma',
    colorClass: 'text-emerald-700 dark:text-emerald-400',
    fillHex: '#047857',
    icon: ScrollText,
  },
  bölge: {
    label: 'Liman / Bölge',
    colorClass: 'text-slate-700 dark:text-slate-300',
    fillHex: '#334155',
    icon: Compass,
  },
};

export const TarihAtlasMap: React.FC = () => {
  const [periodId, setPeriodId] = useState<string>(MAP_PERIODS[0].id);
  const period = useMemo(
    () => MAP_PERIODS.find((p) => p.id === periodId) ?? MAP_PERIODS[0],
    [periodId]
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string>(MAP_PERIODS[0].nodes[0].id);

  const selectedNode = useMemo(() => {
    return period.nodes.find((n) => n.id === selectedNodeId) ?? period.nodes[0];
  }, [period, selectedNodeId]);

  const handleSelectPeriod = (id: string) => {
    setPeriodId(id);
    const next = MAP_PERIODS.find((p) => p.id === id);
    if (next && next.nodes.length > 0) setSelectedNodeId(next.nodes[0].id);
  };

  const nodeMap = useMemo(() => {
    const m = new Map<string, MapNode>();
    period.nodes.forEach((n) => m.set(n.id, n));
    return m;
  }, [period]);

  const ActiveIcon = KIND_META[selectedNode.kind].icon;

  return (
    <div className="space-y-6">
      {/* Period Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            İnteraktif Tarih Atlası
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {period.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg shrink-0">
          {MAP_PERIODS.map((p) => {
            const active = p.id === periodId;
            return (
              <button
                key={p.id}
                onClick={() => handleSelectPeriod(p.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-[#111622] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Zone Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Interactive Vector Map */}
        <div className="lg:col-span-8 surface-card rounded-xl overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200/80 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {period.label} · {period.span}
            </span>
            <span className="tabular-nums">{period.nodes.length} durak noktası</span>
          </div>

          <div className="relative bg-[#eef2f6] dark:bg-[#0d1422] flex-1 min-h-[340px]">
            <svg
              viewBox="0 0 1000 520"
              className="w-full h-full block select-none"
              role="img"
              aria-label={`${period.label} etkileşimli tarih haritası`}
            >
              {/* Subtle Cartographic Grid */}
              <defs>
                <pattern id="atlasGrid" width="80" height="80" patternUnits="userSpaceOnUse">
                  <path
                    d="M 80 0 L 0 0 0 80"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.6"
                    className="text-slate-300/60 dark:text-slate-700/40"
                  />
                </pattern>
              </defs>
              <rect width="1000" height="520" fill="url(#atlasGrid)" />

              {/* Stylized Anatolia, Balkans, Caucasus & Eastern Mediterranean Coastline */}
              <path
                d="M 45 95 L 155 75 L 220 115 L 245 140 L 325 110 L 455 100 L 580 108 L 710 125 L 820 105 L 960 90 L 960 465 L 555 465 L 515 415 L 440 435 L 385 390 L 290 400 L 200 365 L 155 310 L 145 250 L 95 290 L 45 265 Z"
                className="fill-[#f8fafc] dark:fill-[#151f33] stroke-slate-300 dark:stroke-slate-700"
                strokeWidth="1.5"
              />
              {/* Black Sea tint */}
              <path
                d="M 245 130 C 310 65, 580 55, 745 115 L 710 125 L 580 108 L 455 100 L 325 110 Z"
                className="fill-[#dbeafe]/65 dark:fill-[#0f2544]/65"
              />
              {/* Aegean & Mediterranean tint */}
              <path
                d="M 45 265 L 95 290 L 145 250 L 155 310 L 200 365 L 290 400 L 385 390 L 440 435 L 515 415 L 555 465 L 45 465 Z"
                className="fill-[#dbeafe]/55 dark:fill-[#0f2544]/55"
              />

              {/* Subtle Geographic Reference Labels */}
              <text x="515" y="72" className="fill-slate-400 dark:fill-slate-500 text-[13px] font-medium tracking-wide">
                KARADENİZ
              </text>
              <text x="120" y="425" className="fill-slate-400 dark:fill-slate-500 text-[13px] font-medium tracking-wide">
                AKDENİZ
              </text>
              <text x="410" y="270" className="fill-slate-400/70 dark:fill-slate-600/80 text-[12px] font-medium tracking-[0.22em]">
                ANADOLU
              </text>

              {/* Campaign / Era Routes */}
              {period.routes.map((route, idx) => {
                const a = nodeMap.get(route.from);
                const b = nodeMap.get(route.to);
                if (!a || !b) return null;
                return (
                  <line
                    key={`${route.from}-${route.to}-${idx}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={route.dashed ? '#64748b' : '#1d4ed8'}
                    strokeWidth={route.dashed ? 1.8 : 2.5}
                    strokeDasharray={route.dashed ? '6 5' : undefined}
                    strokeOpacity={0.65}
                  />
                );
              })}

              {/* Interactive Pins */}
              {period.nodes.map((node) => {
                const isSelected = node.id === selectedNode.id;
                const meta = KIND_META[node.kind];
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    onClick={() => setSelectedNodeId(node.id)}
                    className="cursor-pointer focus:outline-none"
                    role="button"
                    tabIndex={0}
                    aria-label={`${node.title} (${node.date})`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedNodeId(node.id);
                      }
                    }}
                  >
                    {isSelected && (
                      <circle
                        r="20"
                        fill={meta.fillHex}
                        fillOpacity="0.16"
                        stroke={meta.fillHex}
                        strokeWidth="1.5"
                        strokeOpacity="0.6"
                      />
                    )}
                    <circle
                      r={isSelected ? 10 : 7.5}
                      fill={meta.fillHex}
                      stroke="#ffffff"
                      strokeWidth="2.5"
                    />
                    <text
                      y={-15}
                      textAnchor="middle"
                      className={`text-[12px] font-semibold ${
                        isSelected
                          ? 'fill-slate-950 dark:fill-white'
                          : 'fill-slate-700 dark:fill-slate-300'
                      }`}
                    >
                      {node.title.length > 18 ? node.title.split('(')[0].trim() : node.title}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Dual-Coded Legend */}
          <div className="px-5 py-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
            {(Object.keys(KIND_META) as MapNode['kind'][]).map((k) => {
              const Icon = KIND_META[k].icon;
              return (
                <span key={k} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Icon className={`w-3.5 h-3.5 ${KIND_META[k].colorClass}`} />
                  <span>{KIND_META[k].label}</span>
                </span>
              );
            })}
          </div>
        </div>

        {/* Right: Active Node Detail Deck */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="surface-card rounded-xl overflow-hidden flex-1 flex flex-col">
            <div className="relative h-36 bg-slate-900 overflow-hidden shrink-0">
              <img
                src="/src/assets/images/tarih_atlas_desk_1798361285778.webp"
                alt="Tarih haritası çalışma masası"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 text-white">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-200">
                  <ActiveIcon className="w-3.5 h-3.5" />
                  <span>{KIND_META[selectedNode.kind].label}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{selectedNode.date}</span>
                </div>
                <h3 className="font-display text-xl font-bold leading-snug mt-0.5">
                  {selectedNode.title}
                </h3>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {selectedNode.summary}
                </p>
                <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Sınav Vurgusu
                  </p>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 mt-1">
                    {selectedNode.highlight}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                  Bu dönemdeki duraklar
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {period.nodes.map((node) => {
                    const active = node.id === selectedNode.id;
                    return (
                      <button
                        key={node.id}
                        onClick={() => setSelectedNodeId(node.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-md border transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white font-semibold'
                            : 'bg-white dark:bg-[#111622] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                        }`}
                      >
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>{node.title.split('(')[0].trim()}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  HelpCircle,
  Layers,
  Lock,
  Maximize2,
  RefreshCw,
  Sparkles,
  Unlock,
  ZoomIn,
  ZoomOut,
  ArrowRight
} from 'lucide-react';
import { ConceptItem, Language, RoadmapPhase, TechCareerTrack } from '../types';
import { ALL_40_TECH_CAREERS } from '../data/techCareersCatalog';

interface RoadmapForceGraphProps {
  activePhases: RoadmapPhase[];
  completedConcepts: string[];
  selectedCareerId: string;
  selectedPhaseId: string;
  selectedConceptId: string;
  searchQuery: string;
  language: Language;
  onSelectPhase: (phaseId: string) => void;
  onSelectConcept: (conceptId: string, phaseId: string) => void;
  onToggleConcept: (conceptId: string) => void;
  onOpenQuickQuiz: (conceptId: string) => void;
  onSelectCareerId?: (careerId: string) => void;
}

type GraphNodeKind = 'track' | 'phase' | 'concept' | 'career';

interface GraphNode {
  id: string;
  kind: GraphNodeKind;
  label: string;
  shortLabel: string;
  subtitle: string;
  phaseId?: string;
  phaseNumber?: number;
  concept?: ConceptItem;
  career?: TechCareerTrack;
  x: number;
  y: number;
  vx: number;
  vy: number;
  fx?: number | null;
  fy?: number | null;
  radius: number;
}

interface GraphEdge {
  id: string;
  source: string;
  target: string;
  kind: 'phase-chain' | 'prereq' | 'career-bridge';
}

const SVG_WIDTH = 960;
const SVG_HEIGHT = 620;

export const RoadmapForceGraph: React.FC<RoadmapForceGraphProps> = ({
  activePhases,
  completedConcepts,
  selectedCareerId,
  selectedPhaseId,
  selectedConceptId,
  searchQuery,
  language,
  onSelectPhase,
  onSelectConcept,
  onToggleConcept,
  onOpenQuickQuiz,
  onSelectCareerId
}) => {
  const isMasterAi = !selectedCareerId || selectedCareerId === 'master-ai';
  const queryLower = searchQuery.trim().toLowerCase();

  const [showCareerBridges, setShowCareerBridges] = useState(true);
  const [phaseFilter, setPhaseFilter] = useState<string>('all');
  const [focusedNodeId, setFocusedNodeId] = useState<string>(() =>
    selectedConceptId ? `concept:${selectedConceptId}` : `phase:${selectedPhaseId}`
  );
  const [zoom, setZoom] = useState<number>(0.92);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [simVersion, setSimVersion] = useState<number>(0);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const nodesRef = useRef<GraphNode[]>([]);
  const [, setTick] = useState(0);
  const draggingNodeRef = useRef<{ id: string; moved: boolean } | null>(null);
  const panningRef = useRef<{ startX: number; startY: number; origPanX: number; origPanY: number } | null>(null);
  const alphaRef = useRef<number>(1);

  // Build graph topology from active roadmap phases + related career tracks
  const { initialNodes, edges, prereqMap, downstreamMap } = useMemo(() => {
    const visiblePhases =
      phaseFilter === 'all'
        ? activePhases
        : activePhases.filter((p) => p.id === phaseFilter);

    const nodes: GraphNode[] = [];
    const graphEdges: GraphEdge[] = [];
    const prereqs: Record<string, string[]> = {};
    const downstream: Record<string, string[]> = {};

    const addEdge = (source: string, target: string, kind: GraphEdge['kind']) => {
      const id = `${kind}:${source}->${target}`;
      graphEdges.push({ id, source, target, kind });
      if (!prereqs[target]) prereqs[target] = [];
      if (!prereqs[target].includes(source)) prereqs[target].push(source);
      if (!downstream[source]) downstream[source] = [];
      if (!downstream[source].includes(target)) downstream[source].push(target);
    };

    const centerX = SVG_WIDTH / 2;
    const centerY = SVG_HEIGHT / 2;

    const rootId = `track:${selectedCareerId}`;
    const activeCareerObj = !isMasterAi
      ? ALL_40_TECH_CAREERS.find((c) => c.id === selectedCareerId)
      : null;

    nodes.push({
      id: rootId,
      kind: 'track',
      label: isMasterAi
        ? 'AI Engineering Master Roadmap'
        : activeCareerObj?.title || 'Career Roadmap',
      shortLabel: isMasterAi ? 'AI Master' : (activeCareerObj?.title || 'Track').slice(0, 16),
      subtitle: isMasterAi
        ? '9 Sequential Phases · Core to 2027 Frontiers'
        : `${activeCareerObj?.category || 'Tech Career'} · 4 Phases`,
      x: centerX,
      y: centerY,
      vx: 0,
      vy: 0,
      radius: 30
    });

    const phaseCount = Math.max(1, visiblePhases.length);
    let prevPhaseNodeId: string | null = null;
    let prevPhaseLastConceptId: string | null = null;

    visiblePhases.forEach((phase, pIdx) => {
      const angle = (pIdx / phaseCount) * Math.PI * 2 - Math.PI / 2;
      const phaseOrbit = Math.min(210, 130 + phaseCount * 10);
      const px = centerX + Math.cos(angle) * phaseOrbit;
      const py = centerY + Math.sin(angle) * phaseOrbit;
      const phaseNodeId = `phase:${phase.id}`;

      nodes.push({
        id: phaseNodeId,
        kind: 'phase',
        label: `Phase 0${phase.phaseNumber}: ${phase.title}`,
        shortLabel: `P0${phase.phaseNumber}`,
        subtitle: `~${phase.durationWeeks} weeks · ${phase.concepts.length} concepts`,
        phaseId: phase.id,
        phaseNumber: phase.phaseNumber,
        x: px,
        y: py,
        vx: 0,
        vy: 0,
        radius: 22
      });

      addEdge(rootId, phaseNodeId, 'phase-chain');
      if (prevPhaseNodeId) {
        addEdge(prevPhaseNodeId, phaseNodeId, 'phase-chain');
      }

      let prevConceptNodeId: string | null = null;
      const cCount = Math.max(1, phase.concepts.length);
      phase.concepts.forEach((concept, cIdx) => {
        const spreadAngle = angle + ((cIdx - (cCount - 1) / 2) * 0.44);
        const cOrbit = phaseOrbit + 92 + (cIdx % 2) * 26;
        const cx = centerX + Math.cos(spreadAngle) * cOrbit;
        const cy = centerY + Math.sin(spreadAngle) * cOrbit;
        const conceptNodeId = `concept:${concept.id}`;

        nodes.push({
          id: conceptNodeId,
          kind: 'concept',
          label: concept.title,
          shortLabel: concept.title.length > 22 ? `${concept.title.slice(0, 20)}…` : concept.title,
          subtitle: `${concept.difficulty} · ~${concept.estHours}h`,
          phaseId: phase.id,
          phaseNumber: phase.phaseNumber,
          concept,
          x: cx,
          y: cy,
          vx: 0,
          vy: 0,
          radius: 17
        });

        addEdge(phaseNodeId, conceptNodeId, 'prereq');
        if (prevConceptNodeId) {
          addEdge(prevConceptNodeId, conceptNodeId, 'prereq');
        } else if (prevPhaseLastConceptId) {
          addEdge(prevPhaseLastConceptId, conceptNodeId, 'prereq');
        }

        prevConceptNodeId = conceptNodeId;
      });

      prevPhaseNodeId = phaseNodeId;
      if (prevConceptNodeId) {
        prevPhaseLastConceptId = prevConceptNodeId;
      }
    });

    // Bridge related career paths on outer ring
    if (showCareerBridges) {
      const bridgeCareers: TechCareerTrack[] = isMasterAi
        ? [
            'ai-ml-engineer',
            'generative-ai-engineer',
            'mlops-engineer',
            'computer-vision-engineer',
            'data-scientist',
            'ai-security-engineer'
          ]
            .map((id) => ALL_40_TECH_CAREERS.find((c) => c.id === id))
            .filter((c): c is TechCareerTrack => Boolean(c))
        : ALL_40_TECH_CAREERS.filter(
            (c) =>
              c.id !== selectedCareerId &&
              (c.category === activeCareerObj?.category ||
                c.requiredSkills.some((sk) => activeCareerObj?.requiredSkills.includes(sk)))
          ).slice(0, 5);

      bridgeCareers.forEach((career, idx) => {
        const bAngle = (idx / Math.max(1, bridgeCareers.length)) * Math.PI * 2 + 0.35;
        const bx = centerX + Math.cos(bAngle) * 325;
        const by = centerY + Math.sin(bAngle) * 265;
        const careerNodeId = `career:${career.id}`;

        nodes.push({
          id: careerNodeId,
          kind: 'career',
          label: career.title,
          shortLabel: career.title.length > 18 ? `${career.title.slice(0, 16)}…` : career.title,
          subtitle: `#${career.rank} ${career.category} · ${career.averageSalaryINR}`,
          career,
          x: bx,
          y: by,
          vx: 0,
          vy: 0,
          radius: 21
        });

        // Connect bridge to highest matching phase or last visible phase
        const targetPhase =
          visiblePhases[Math.min(visiblePhases.length - 1, (idx + 1) % visiblePhases.length)] ||
          visiblePhases[visiblePhases.length - 1];
        if (targetPhase) {
          const anchorConcept = targetPhase.concepts[targetPhase.concepts.length - 1];
          addEdge(
            anchorConcept ? `concept:${anchorConcept.id}` : `phase:${targetPhase.id}`,
            careerNodeId,
            'career-bridge'
          );
        }
      });
    }

    return {
      initialNodes: nodes,
      edges: graphEdges,
      prereqMap: prereqs,
      downstreamMap: downstream
    };
  }, [activePhases, isMasterAi, phaseFilter, selectedCareerId, showCareerBridges]);

  // Sync focused node when external concept changes
  useEffect(() => {
    if (selectedConceptId) {
      const candidate = `concept:${selectedConceptId}`;
      if (initialNodes.some((n) => n.id === candidate)) {
        setFocusedNodeId(candidate);
      }
    }
  }, [selectedConceptId, initialNodes]);

  // Force-directed simulation loop
  useEffect(() => {
    nodesRef.current = initialNodes.map((n) => ({ ...n }));
    alphaRef.current = 1;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const stepPhysics = (alpha: number) => {
      const nodes = nodesRef.current;
      const byId = new Map<string, GraphNode>();
      nodes.forEach((n) => byId.set(n.id, n));

      // Repulsion between every pair
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let distSq = dx * dx + dy * dy;
          if (distSq < 1) {
            dx = (Math.random() - 0.5) * 2;
            dy = (Math.random() - 0.5) * 2;
            distSq = 4;
          }
          const minDist = a.radius + b.radius + 32;
          const dist = Math.sqrt(distSq);
          const repulse = (1550 / distSq) * alpha;
          const overlapPush = dist < minDist ? ((minDist - dist) * 0.16) : 0;
          const fx = (dx / dist) * (repulse + overlapPush);
          const fy = (dy / dist) * (repulse + overlapPush);

          if (a.fx == null) {
            a.vx -= fx;
            a.vy -= fy;
          }
          if (b.fx == null) {
            b.vx += fx;
            b.vy += fy;
          }
        }
      }

      // Hooke spring attraction along directed edges
      for (const edge of edges) {
        const s = byId.get(edge.source);
        const t = byId.get(edge.target);
        if (!s || !t) continue;
        const dx = t.x - s.x;
        const dy = t.y - s.y;
        const dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
        const targetDist =
          edge.kind === 'phase-chain' ? 135 : edge.kind === 'career-bridge' ? 145 : 74;
        const stiffness = edge.kind === 'prereq' ? 0.075 : 0.045;
        const force = (dist - targetDist) * stiffness * alpha;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;

        if (s.fx == null) {
          s.vx += fx;
          s.vy += fy;
        }
        if (t.fx == null) {
          t.vx -= fx;
          t.vy -= fy;
        }
      }

      // Gentle gravity toward center + velocity integration
      const cx = SVG_WIDTH / 2;
      const cy = SVG_HEIGHT / 2;
      for (const n of nodes) {
        if (n.fx != null && n.fy != null) {
          n.x = n.fx;
          n.y = n.fy;
          n.vx = 0;
          n.vy = 0;
          continue;
        }
        const centerPull = n.kind === 'track' ? 0.09 : 0.012;
        n.vx = (n.vx + (cx - n.x) * centerPull * alpha) * 0.82;
        n.vy = (n.vy + (cy - n.y) * centerPull * alpha) * 0.82;
        n.x += n.vx;
        n.y += n.vy;
      }
    };

    if (prefersReducedMotion) {
      for (let k = 0; k < 65; k++) {
        stepPhysics(Math.max(0.1, 1 - k / 65));
      }
      setTick((t) => t + 1);
      return;
    }

    let rafId = 0;
    const animate = () => {
      const alpha = alphaRef.current;
      if (alpha > 0.018 || draggingNodeRef.current) {
        stepPhysics(Math.max(0.08, alpha));
        alphaRef.current = draggingNodeRef.current ? Math.max(0.35, alpha) : alpha * 0.972;
        setTick((t) => (t + 1) % 100000);
        rafId = window.requestAnimationFrame(animate);
      }
    };

    rafId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(rafId);
  }, [initialNodes, edges, simVersion]);

  const toGraphCoords = useCallback(
    (clientX: number, clientY: number) => {
      const svg = svgRef.current;
      if (!svg) return { x: SVG_WIDTH / 2, y: SVG_HEIGHT / 2 };
      const rect = svg.getBoundingClientRect();
      const viewX = ((clientX - rect.left) / Math.max(1, rect.width)) * SVG_WIDTH;
      const viewY = ((clientY - rect.top) / Math.max(1, rect.height)) * SVG_HEIGHT;
      const gx = (viewX - SVG_WIDTH / 2 - pan.x) / zoom + SVG_WIDTH / 2;
      const gy = (viewY - SVG_HEIGHT / 2 - pan.y) / zoom + SVG_HEIGHT / 2;
      return { x: gx, y: gy };
    },
    [pan, zoom]
  );

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    setZoom((prev) => Math.min(2.4, Math.max(0.38, Number((prev * factor).toFixed(2)))));
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-graph-node="true"]')) return;
    panningRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingNodeRef.current) {
      const coords = toGraphCoords(e.clientX, e.clientY);
      const node = nodesRef.current.find((n) => n.id === draggingNodeRef.current?.id);
      if (node) {
        draggingNodeRef.current.moved = true;
        node.fx = coords.x;
        node.fy = coords.y;
        node.x = coords.x;
        node.y = coords.y;
        alphaRef.current = Math.max(alphaRef.current, 0.4);
        setTick((t) => (t + 1) % 100000);
      }
      return;
    }

    if (panningRef.current && svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      const scaleX = SVG_WIDTH / Math.max(1, rect.width);
      const scaleY = SVG_HEIGHT / Math.max(1, rect.height);
      const dx = (e.clientX - panningRef.current.startX) * scaleX;
      const dy = (e.clientY - panningRef.current.startY) * scaleY;
      setPan({
        x: panningRef.current.origPanX + dx,
        y: panningRef.current.origPanY + dy
      });
    }
  };

  const handlePointerUp = () => {
    if (draggingNodeRef.current) {
      const node = nodesRef.current.find((n) => n.id === draggingNodeRef.current?.id);
      if (node) {
        node.fx = null;
        node.fy = null;
      }
      draggingNodeRef.current = null;
    }
    panningRef.current = null;
  };

  const handleNodeClick = (node: GraphNode) => {
    setFocusedNodeId(node.id);
    if (node.kind === 'phase' && node.phaseId) {
      onSelectPhase(node.phaseId);
    } else if (node.kind === 'concept' && node.concept && node.phaseId) {
      onSelectConcept(node.concept.id, node.phaseId);
    }
  };

  const nodesMap = new Map<string, GraphNode>();
  nodesRef.current.forEach((n) => nodesMap.set(n.id, n));

  const focusedNode =
    nodesMap.get(focusedNodeId) ||
    nodesRef.current.find((n) => n.id === `concept:${selectedConceptId}`) ||
    nodesRef.current[0];

  const isConceptUnlocked = (nodeId: string): boolean => {
    const reqs = prereqMap[nodeId] || [];
    const conceptReqs = reqs.filter((r) => r.startsWith('concept:'));
    if (conceptReqs.length === 0) return true;
    return conceptReqs.every((r) => completedConcepts.includes(r.replace('concept:', '')));
  };

  const handleResetView = () => {
    setZoom(0.92);
    setPan({ x: 0, y: 0 });
  };

  const handleRelayout = () => {
    nodesRef.current.forEach((n) => {
      n.fx = null;
      n.fy = null;
    });
    setSimVersion((v) => v + 1);
  };

  const focusedPrereqs = (focusedNode ? prereqMap[focusedNode.id] || [] : [])
    .map((id) => nodesMap.get(id))
    .filter((n): n is GraphNode => Boolean(n));

  const focusedDownstream = (focusedNode ? downstreamMap[focusedNode.id] || [] : [])
    .map((id) => nodesMap.get(id))
    .filter((n): n is GraphNode => Boolean(n));

  return (
    <section
      aria-label="Dynamic Force-Directed Roadmap Graph"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden"
    >
      {/* Top Graph Control Strip */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/60">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-indigo-500" />
            <span>Interactive Prerequisite & Career Graph</span>
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
          <span className="text-slate-500 dark:text-slate-400">
            Drag canvas to pan · Scroll to zoom · Drag nodes to rearrange
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={phaseFilter}
            onChange={(e) => setPhaseFilter(e.target.value)}
            aria-label="Filter graph by roadmap phase"
            className="h-8 px-2.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 cursor-pointer"
          >
            <option value="all">All Phases ({activePhases.length})</option>
            {activePhases.map((p) => (
              <option key={p.id} value={p.id}>
                Phase 0{p.phaseNumber}: {p.title.slice(0, 26)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowCareerBridges((prev) => !prev)}
            className={`h-8 px-2.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              showCareerBridges
                ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            Career Bridges: {showCareerBridges ? 'On' : 'Off'}
          </button>

          <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.38, Number((z - 0.14).toFixed(2))))}
              className="h-8 w-8 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Zoom out"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-[11px] font-mono font-semibold tabular-nums text-slate-700 dark:text-slate-200 border-x border-slate-200 dark:border-slate-700">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.14).toFixed(2))))}
              className="h-8 w-8 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Zoom in"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleResetView}
            className="h-8 px-2.5 inline-flex items-center gap-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
            title="Reset zoom & center view"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Fit</span>
          </button>

          <button
            type="button"
            onClick={handleRelayout}
            className="h-8 px-2.5 inline-flex items-center gap-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
            title="Re-run force layout"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Re-Layout</span>
          </button>
        </div>
      </div>

      {/* Two-Zone Sandbox: 65% Interactive Graph Canvas + 35% Concept & Career Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Interactive Zoom/Pan SVG Force Canvas */}
        <div className="lg:col-span-8 relative bg-slate-50 dark:bg-slate-950 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 min-h-[460px] sm:min-h-[560px]">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            onWheel={handleWheel}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="w-full h-[480px] sm:h-[580px] select-none touch-none cursor-grab active:cursor-grabbing"
          >
            <defs>
              <marker
                id="graph-arrow-prereq"
                viewBox="0 0 10 10"
                refX="18"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" className="fill-indigo-400/75 dark:fill-indigo-500/75" />
              </marker>
              <marker
                id="graph-arrow-career"
                viewBox="0 0 10 10"
                refX="18"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" className="fill-emerald-500/80" />
              </marker>
            </defs>

            <g
              transform={`translate(${SVG_WIDTH / 2 + pan.x}, ${SVG_HEIGHT / 2 + pan.y}) scale(${zoom}) translate(${-SVG_WIDTH / 2}, ${-SVG_HEIGHT / 2})`}
            >
              {/* Directed Prerequisite & Career Edges */}
              {edges.map((edge) => {
                const s = nodesMap.get(edge.source);
                const t = nodesMap.get(edge.target);
                if (!s || !t) return null;
                const isConnectedToFocus =
                  focusedNode &&
                  (edge.source === focusedNode.id || edge.target === focusedNode.id);

                return (
                  <line
                    key={edge.id}
                    x1={s.x}
                    y1={s.y}
                    x2={t.x}
                    y2={t.y}
                    strokeWidth={isConnectedToFocus ? 2.4 : edge.kind === 'phase-chain' ? 1.8 : 1.2}
                    strokeDasharray={edge.kind === 'career-bridge' ? '5 4' : undefined}
                    markerEnd={
                      edge.kind === 'career-bridge'
                        ? 'url(#graph-arrow-career)'
                        : edge.kind === 'prereq'
                        ? 'url(#graph-arrow-prereq)'
                        : undefined
                    }
                    className={
                      isConnectedToFocus
                        ? 'stroke-indigo-500 dark:stroke-indigo-400'
                        : edge.kind === 'career-bridge'
                        ? 'stroke-emerald-500/60 dark:stroke-emerald-400/50'
                        : edge.kind === 'phase-chain'
                        ? 'stroke-slate-300 dark:stroke-slate-700'
                        : 'stroke-indigo-300/75 dark:stroke-indigo-700/70'
                    }
                  />
                );
              })}

              {/* Interactive Force Nodes */}
              {nodesRef.current.map((node) => {
                const isFocused = focusedNode?.id === node.id;
                const isMastered =
                  node.kind === 'concept' &&
                  node.concept &&
                  completedConcepts.includes(node.concept.id);
                const isUnlocked =
                  node.kind === 'concept' ? isConceptUnlocked(node.id) : true;
                const matchesSearch =
                  Boolean(queryLower) &&
                  (node.label.toLowerCase().includes(queryLower) ||
                    node.subtitle.toLowerCase().includes(queryLower));

                let fillClass = 'fill-white dark:fill-slate-900';
                let strokeClass = 'stroke-slate-300 dark:stroke-slate-600';
                let glyph = '•';

                if (node.kind === 'track') {
                  fillClass = 'fill-indigo-600';
                  strokeClass = 'stroke-indigo-300 dark:stroke-indigo-400';
                  glyph = '★';
                } else if (node.kind === 'phase') {
                  fillClass = 'fill-amber-50 dark:fill-amber-950';
                  strokeClass = 'stroke-amber-400 dark:stroke-amber-500';
                  glyph = `P${node.phaseNumber}`;
                } else if (node.kind === 'career') {
                  fillClass = 'fill-emerald-50 dark:fill-emerald-950';
                  strokeClass = 'stroke-emerald-500 dark:stroke-emerald-400';
                  glyph = '↗';
                } else if (isMastered) {
                  fillClass = 'fill-emerald-600';
                  strokeClass = 'stroke-emerald-300 dark:stroke-emerald-400';
                  glyph = '✓';
                } else if (isUnlocked) {
                  fillClass = 'fill-indigo-50 dark:fill-indigo-950';
                  strokeClass = 'stroke-indigo-500 dark:stroke-indigo-400';
                  glyph = '○';
                } else {
                  fillClass = 'fill-slate-100 dark:fill-slate-800';
                  strokeClass = 'stroke-slate-400 dark:stroke-slate-600';
                  glyph = '⊘';
                }

                return (
                  <g
                    key={node.id}
                    data-graph-node="true"
                    transform={`translate(${node.x}, ${node.y})`}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      draggingNodeRef.current = { id: node.id, moved: false };
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!draggingNodeRef.current?.moved) {
                        handleNodeClick(node);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    {(isFocused || matchesSearch) && (
                      <circle
                        r={node.radius + 6}
                        className={
                          matchesSearch
                            ? 'fill-amber-400/20 stroke-amber-500'
                            : 'fill-indigo-500/15 stroke-indigo-500'
                        }
                        strokeWidth={2}
                      />
                    )}
                    <circle
                      r={node.radius}
                      className={`${fillClass} ${strokeClass} transition-colors`}
                      strokeWidth={isFocused ? 3 : 2}
                    />
                    <text
                      textAnchor="middle"
                      dy="0.35em"
                      className={`text-[10px] font-mono font-bold pointer-events-none ${
                        node.kind === 'track' || isMastered
                          ? 'fill-white'
                          : 'fill-slate-800 dark:fill-slate-100'
                      }`}
                    >
                      {glyph}
                    </text>
                    <text
                      y={node.radius + 13}
                      textAnchor="middle"
                      className={`text-[10px] pointer-events-none ${
                        isFocused || matchesSearch
                          ? 'font-bold fill-slate-900 dark:fill-white'
                          : 'font-medium fill-slate-600 dark:fill-slate-400'
                      }`}
                    >
                      {node.shortLabel}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Dual-Coded Legend Bar (Icon + Text, never hue-only) */}
          <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Mastered (✓)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Unlock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Ready to Learn (○)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>Prereqs Pending (⊘)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Phase Hub (P#)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Career Path Bridge (↗)</span>
            </span>
          </div>
        </div>

        {/* Right: Concept, Prerequisite & Career Inspector Deck */}
        <div className="lg:col-span-4 p-5 space-y-5 bg-white dark:bg-slate-900">
          {focusedNode ? (
            <>
              <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-bold">
                  <span>
                    {focusedNode.kind === 'concept'
                      ? `Concept · Phase 0${focusedNode.phaseNumber}`
                      : focusedNode.kind === 'phase'
                      ? `Roadmap Phase 0${focusedNode.phaseNumber}`
                      : focusedNode.kind === 'career'
                      ? `Career Path #${focusedNode.career?.rank}`
                      : 'Active Roadmap Root'}
                  </span>
                  {focusedNode.kind === 'concept' && focusedNode.concept && (
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      ~{focusedNode.concept.estHours}h
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {focusedNode.label}
                </h3>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {focusedNode.kind === 'concept' && focusedNode.concept
                    ? language === 'hinglish' && focusedNode.concept.hinglishDesc
                      ? focusedNode.concept.hinglishDesc
                      : focusedNode.concept.description
                    : focusedNode.kind === 'career' && focusedNode.career
                    ? focusedNode.career.coreResponsibilities[0] || focusedNode.subtitle
                    : focusedNode.subtitle}
                </p>
              </div>

              {/* Action Buttons for Selected Node */}
              {focusedNode.kind === 'concept' && focusedNode.concept && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleConcept(focusedNode.concept!.id)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                      completedConcepts.includes(focusedNode.concept.id)
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                        : 'bg-indigo-600 hover:bg-indigo-700 border-indigo-600 text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {completedConcepts.includes(focusedNode.concept.id)
                        ? 'Mastered (Undo)'
                        : 'Mark Mastered'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenQuickQuiz(focusedNode.concept!.id)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Quick Quiz</span>
                  </button>
                </div>
              )}

              {focusedNode.kind === 'career' && focusedNode.career && onSelectCareerId && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      Compensation & Stack
                    </div>
                    <div className="font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {focusedNode.career.averageSalaryINR} · {focusedNode.career.averageSalaryUSD}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      {focusedNode.career.requiredSkills.slice(0, 5).join(' · ')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCareerId(focusedNode.career!.id);
                      handleResetView();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer"
                  >
                    <span>Switch Roadmap to {focusedNode.career.title}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Prerequisites Upstream */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Prerequisites ({focusedPrereqs.length})
                </div>
                {focusedPrereqs.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Entry node — no upstream prerequisites required.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {focusedPrereqs.map((req) => {
                      const reqDone =
                        req.kind === 'concept' &&
                        req.concept &&
                        completedConcepts.includes(req.concept.id);
                      return (
                        <button
                          key={req.id}
                          type="button"
                          onClick={() => handleNodeClick(req)}
                          className="w-full text-left px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                            {req.label}
                          </span>
                          <span className="font-mono text-[10px] shrink-0 text-slate-500">
                            {reqDone ? '✓ Done' : 'Inspect →'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Unlocks Downstream */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Unlocks Next ({focusedDownstream.length})
                </div>
                {focusedDownstream.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Terminal node on this branch.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {focusedDownstream.map((nextNode) => (
                      <button
                        key={nextNode.id}
                        type="button"
                        onClick={() => handleNodeClick(nextNode)}
                        className="w-full text-left px-3 py-2 rounded-lg bg-indigo-50/60 dark:bg-indigo-950/30 hover:bg-indigo-100/70 dark:hover:bg-indigo-900/40 border border-indigo-200/70 dark:border-indigo-800/60 text-xs flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="truncate font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Sparkles className="w-3 h-3 text-indigo-500 shrink-0" />
                          <span className="truncate">{nextNode.label}</span>
                        </span>
                        <span className="font-mono text-[10px] shrink-0 text-indigo-600 dark:text-indigo-400">
                          Jump →
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-500">Select any node on the graph to inspect prerequisites and career connections.</p>
          )}
        </div>
      </div>
    </section>
  );
};

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  NotebookPen,
  Code2,
  X,
  Copy,
  Check,
  Trash2,
  RotateCcw,
  Download,
  Plus,
  ChevronLeft,
  ChevronRight,
  Tag,
  Search,
  Pin,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Play,
  Eye,
  PencilLine,
  Sparkles,
  Terminal,
  Loader2,
  ArrowUpRight,
  Compass,
  Sigma
} from 'lucide-react';
import { Language, ScratchpadStudyContext } from '../types';
import { ensurePyodideScriptLoaded } from '../utils/pyodideRuntime';
import { getStarterTemplatesForCareer, ScratchpadTemplate } from '../data/scratchpadTemplates';
import { ScratchpadMarkdownPreview } from './ScratchpadMarkdownPreview';

interface PersistentScratchpadDrawerProps {
  language: Language;
  activeTab: string;
  studyContext?: ScratchpadStudyContext;
  onDeepLinkNavigate?: (context: ScratchpadStudyContext) => void;
}

type ScratchpadKind = 'notes' | 'code';
type SortOption = 'pinned-newest' | 'newest' | 'oldest' | 'title-az' | 'tag';
type KindFilter = 'all' | 'notes' | 'code';
type NotesEditorMode = 'write' | 'preview';

export interface ScratchpadEntry {
  id: string;
  title: string;
  content: string;
  kind: ScratchpadKind;
  tags: string[];
  pinned: boolean;
  section: string;
  context?: ScratchpadStudyContext;
  createdAt: string;
  updatedAt: string;
}

interface PyodideRunResult {
  entryId: string;
  stdout: string;
  stderr: string | null;
  durationMs: number;
}

const ENTRIES_STORAGE_KEY = 'tensorplay_global_scratchpad_entries_v2';
const ACTIVE_ID_STORAGE_KEY = 'tensorplay_global_scratchpad_active_id_v2';
const LEGACY_NOTES_KEY = 'tensorplay_global_scratchpad_notes_v1';
const LEGACY_CODE_KEY = 'tensorplay_global_scratchpad_code_v1';

const PRESET_TAGS = ['To-do', 'Code', 'Ideas', 'Formula', 'Review'] as const;

const TAG_STYLE_MAP: Record<string, string> = {
  'To-do':
    'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/70',
  Code:
    'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/70',
  Ideas:
    'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70',
  Formula:
    'bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800/70',
  Review:
    'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/70'
};

const DEFAULT_TAG_STYLE =
  'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';

const getTagStyle = (tag: string): string => TAG_STYLE_MAP[tag] || DEFAULT_TAG_STYLE;

const makeId = (): string =>
  `sp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const deriveContextTags = (ctx?: ScratchpadStudyContext): string[] => {
  if (!ctx) return [];
  const tags: string[] = [];
  if (ctx.careerTitle) {
    const cleanCareer =
      ctx.careerId === 'master-ai'
        ? 'AI Mastery'
        : ctx.careerTitle.replace(/\s+Engineer$/i, '').trim().slice(0, 22);
    if (cleanCareer) tags.push(cleanCareer);
  }
  if (ctx.tabId === 'daily-planner' && ctx.dayNumber) {
    tags.push(`Day ${ctx.dayNumber}`);
  } else if (ctx.tabId === 'roadmap' && ctx.phaseTitle) {
    const phaseMatch = ctx.phaseTitle.match(/Phase\s+\d+/i);
    tags.push(phaseMatch ? phaseMatch[0] : ctx.phaseTitle.slice(0, 20));
  }
  return Array.from(new Set(tags));
};

const formatContextBadgeLabel = (ctx?: ScratchpadStudyContext): string => {
  if (!ctx) return '';
  const careerShort =
    ctx.careerId === 'master-ai'
      ? 'AI Mastery'
      : ctx.careerTitle.replace(/\s+Engineer$/i, '').trim().slice(0, 18);

  if (ctx.tabId === 'daily-planner' && ctx.dayNumber) {
    return `${careerShort} · Day ${ctx.dayNumber}`;
  }
  if (ctx.tabId === 'roadmap') {
    if (ctx.conceptTitle) {
      return `${careerShort} · ${ctx.conceptTitle.slice(0, 22)}`;
    }
    if (ctx.phaseTitle) {
      return `${careerShort} · ${ctx.phaseTitle.slice(0, 20)}`;
    }
  }
  return `${careerShort} · ${ctx.tabId}`;
};

const createEmptyEntry = (
  kind: ScratchpadKind = 'notes',
  section = 'general',
  initialTags?: string[],
  context?: ScratchpadStudyContext
): ScratchpadEntry => {
  const now = new Date().toISOString();
  const baseTags =
    initialTags && initialTags.length > 0 ? initialTags : [kind === 'code' ? 'Code' : 'Ideas'];
  const mergedTags = Array.from(new Set([...baseTags, ...deriveContextTags(context)])).slice(0, 8);

  return {
    id: makeId(),
    title: '',
    content: '',
    kind,
    tags: mergedTags,
    pinned: false,
    section,
    context,
    createdAt: now,
    updatedAt: now
  };
};

const sanitizeStudyContext = (raw: any): ScratchpadStudyContext | undefined => {
  if (!raw || typeof raw !== 'object' || typeof raw.tabId !== 'string') return undefined;
  return {
    tabId: raw.tabId.slice(0, 48),
    careerId: typeof raw.careerId === 'string' ? raw.careerId.slice(0, 64) : 'master-ai',
    careerTitle:
      typeof raw.careerTitle === 'string' ? raw.careerTitle.slice(0, 80) : 'AI Mastery',
    phaseId: typeof raw.phaseId === 'string' ? raw.phaseId.slice(0, 64) : undefined,
    phaseTitle: typeof raw.phaseTitle === 'string' ? raw.phaseTitle.slice(0, 100) : undefined,
    conceptId: typeof raw.conceptId === 'string' ? raw.conceptId.slice(0, 64) : undefined,
    conceptTitle:
      typeof raw.conceptTitle === 'string' ? raw.conceptTitle.slice(0, 100) : undefined,
    dayNumber: typeof raw.dayNumber === 'number' && raw.dayNumber >= 1 ? raw.dayNumber : undefined,
    taskTitle: typeof raw.taskTitle === 'string' ? raw.taskTitle.slice(0, 120) : undefined
  };
};

const sanitizeEntry = (raw: any): ScratchpadEntry | null => {
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string') return null;
  const kind: ScratchpadKind = raw.kind === 'code' ? 'code' : 'notes';
  const tags: string[] = Array.isArray(raw.tags)
    ? Array.from(
        new Set<string>(
          raw.tags
            .filter((t: unknown): t is string => typeof t === 'string')
            .map((t: string) => t.trim().slice(0, 24))
            .filter(Boolean)
        )
      ).slice(0, 8)
    : [];
  const now = new Date().toISOString();
  return {
    id: raw.id,
    title: typeof raw.title === 'string' ? raw.title.slice(0, 120) : '',
    content: typeof raw.content === 'string' ? raw.content : '',
    kind,
    tags,
    pinned: Boolean(raw.pinned),
    section: typeof raw.section === 'string' ? raw.section : 'general',
    context: sanitizeStudyContext(raw.context),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : now
  };
};

const loadInitialEntries = (activeTab: string): ScratchpadEntry[] => {
  try {
    const savedV2 = localStorage.getItem(ENTRIES_STORAGE_KEY);
    if (savedV2) {
      const parsed = JSON.parse(savedV2);
      if (Array.isArray(parsed)) {
        const cleaned = parsed.map(sanitizeEntry).filter((x): x is ScratchpadEntry => x !== null);
        if (cleaned.length > 0) return cleaned;
      }
    }

    const legacyNotes = localStorage.getItem(LEGACY_NOTES_KEY) || '';
    const legacyCode = localStorage.getItem(LEGACY_CODE_KEY) || '';
    const migrated: ScratchpadEntry[] = [];
    const now = new Date().toISOString();

    if (legacyNotes.trim()) {
      migrated.push({
        id: makeId(),
        title: 'Saved Quick Notes',
        content: legacyNotes,
        kind: 'notes',
        tags: ['Ideas'],
        pinned: false,
        section: activeTab || 'general',
        createdAt: now,
        updatedAt: now
      });
    }
    if (legacyCode.trim()) {
      migrated.push({
        id: makeId(),
        title: 'Saved Code Snippets',
        content: legacyCode,
        kind: 'code',
        tags: ['Code'],
        pinned: false,
        section: activeTab || 'general',
        createdAt: now,
        updatedAt: now
      });
    }

    if (migrated.length > 0) {
      localStorage.setItem(ENTRIES_STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    }
  } catch {
    // Ignore storage parse/quota issues
  }

  return [createEmptyEntry('notes', activeTab || 'general')];
};

const persistEntries = (entries: ScratchpadEntry[]) => {
  try {
    localStorage.setItem(ENTRIES_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore quota errors
  }
};

const deriveDisplayTitle = (entry: ScratchpadEntry): string => {
  if (entry.title.trim()) return entry.title.trim();
  const firstLine = entry.content
    .split('\n')
    .map((line) => line.replace(/^[#*\-\s]+/, '').trim())
    .find(Boolean);
  if (firstLine) return firstLine.slice(0, 48);
  return entry.kind === 'code' ? 'Untitled Snippet' : 'Untitled Note';
};

export const PersistentScratchpadDrawer: React.FC<PersistentScratchpadDrawerProps> = ({
  language,
  activeTab,
  studyContext,
  onDeepLinkNavigate
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [entries, setEntries] = useState<ScratchpadEntry[]>(() => loadInitialEntries(activeTab));
  const [activeId, setActiveId] = useState<string>(() => {
    try {
      const savedId = localStorage.getItem(ACTIVE_ID_STORAGE_KEY);
      if (savedId) return savedId;
    } catch {}
    return '';
  });

  // Filtering, search & sorting controls
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedTagFilter, setSelectedTagFilter] = useState<string>('ALL');
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('pinned-newest');
  const [isLibraryCollapsed, setIsLibraryCollapsed] = useState<boolean>(false);
  const [expandedCardIds, setExpandedCardIds] = useState<Record<string, boolean>>({});

  // Rich formatting, templates & inline Pyodide execution states
  const [notesMode, setNotesMode] = useState<NotesEditorMode>('write');
  const [showTemplatesMenu, setShowTemplatesMenu] = useState<boolean>(false);
  const [pyRuntimeState, setPyRuntimeState] = useState<'idle' | 'loading' | 'running' | 'ready'>(() =>
    typeof window !== 'undefined' && window.__neuroforgePyodideInstance ? 'ready' : 'idle'
  );
  const [pyOutput, setPyOutput] = useState<PyodideRunResult | null>(null);
  const loadedPackagesRef = useRef<Set<string>>(new Set());
  const templatesMenuRef = useRef<HTMLDivElement | null>(null);
  const editorTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Custom tag input & editor UI states
  const [customTagInput, setCustomTagInput] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [savedVisible, setSavedVisible] = useState<boolean>(false);
  const [deletedUndo, setDeletedUndo] = useState<ScratchpadEntry | null>(null);
  const savedTimeoutRef = useRef<number | null>(null);

  const starterTemplates = useMemo(
    () => getStarterTemplatesForCareer(studyContext?.careerId || 'master-ai'),
    [studyContext?.careerId]
  );

  // Ensure activeId always points to a valid entry
  const resolvedActiveEntry = useMemo(() => {
    const found = entries.find((e) => e.id === activeId);
    return found || entries[0];
  }, [entries, activeId]);

  useEffect(() => {
    if (resolvedActiveEntry && resolvedActiveEntry.id !== activeId) {
      setActiveId(resolvedActiveEntry.id);
    }
  }, [resolvedActiveEntry, activeId]);

  useEffect(() => {
    if (!activeId) return;
    try {
      localStorage.setItem(ACTIVE_ID_STORAGE_KEY, activeId);
    } catch {}
  }, [activeId]);

  // Cross-tab localStorage sync
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === ENTRIES_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) {
            const cleaned = parsed.map(sanitizeEntry).filter((x): x is ScratchpadEntry => x !== null);
            if (cleaned.length > 0) setEntries(cleaned);
          }
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Close templates menu on outside click
  useEffect(() => {
    if (!showTemplatesMenu) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (templatesMenuRef.current && !templatesMenuRef.current.contains(e.target as Node)) {
        setShowTemplatesMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showTemplatesMenu]);

  // Close drawer cleanly on Escape without colliding with Focus Mode Escape handler
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        e.preventDefault();
        if (showTemplatesMenu) {
          setShowTemplatesMenu(false);
          return;
        }
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, showTemplatesMenu]);

  useEffect(() => {
    return () => {
      if (savedTimeoutRef.current) {
        window.clearTimeout(savedTimeoutRef.current);
      }
    };
  }, []);

  const flashSaved = () => {
    setSavedVisible(true);
    if (savedTimeoutRef.current) {
      window.clearTimeout(savedTimeoutRef.current);
    }
    savedTimeoutRef.current = window.setTimeout(() => setSavedVisible(false), 1400);
  };

  const commitEntries = (updater: (prev: ScratchpadEntry[]) => ScratchpadEntry[]) => {
    setEntries((prev) => {
      const next = updater(prev);
      persistEntries(next);
      return next;
    });
    flashSaved();
  };

  const updateActiveEntry = (patch: Partial<ScratchpadEntry>) => {
    if (!resolvedActiveEntry) return;
    setDeletedUndo(null);
    const targetId = resolvedActiveEntry.id;
    const now = new Date().toISOString();
    commitEntries((prev) =>
      prev.map((item) => (item.id === targetId ? { ...item, ...patch, updatedAt: now } : item))
    );
  };

  // Collect all tags across presets + custom/context tags with counts
  const { allAvailableTags, tagCounts } = useMemo(() => {
    const counts: Record<string, number> = {};
    const extraTags = new Set<string>();
    for (const entry of entries) {
      for (const tag of entry.tags) {
        counts[tag] = (counts[tag] || 0) + 1;
        if (!PRESET_TAGS.includes(tag as (typeof PRESET_TAGS)[number])) {
          extraTags.add(tag);
        }
      }
    }
    return {
      allAvailableTags: [...PRESET_TAGS, ...Array.from(extraTags).sort()],
      tagCounts: counts
    };
  }, [entries]);

  // Filtered and sorted entries list
  const filteredAndSortedEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = entries.filter((entry) => {
      if (kindFilter !== 'all' && entry.kind !== kindFilter) return false;
      if (selectedTagFilter !== 'ALL' && !entry.tags.includes(selectedTagFilter)) return false;
      if (q) {
        const ctxStr = entry.context
          ? `${entry.context.careerTitle} ${entry.context.phaseTitle || ''} ${entry.context.conceptTitle || ''} ${entry.context.taskTitle || ''}`
          : '';
        const hay = `${entry.title}\n${entry.content}\n${entry.tags.join(' ')}\n${entry.section}\n${ctxStr}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'pinned-newest') {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
      }
      if (sortBy === 'newest') {
        return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
      }
      if (sortBy === 'oldest') {
        return Date.parse(a.createdAt) - Date.parse(b.createdAt);
      }
      if (sortBy === 'title-az') {
        return deriveDisplayTitle(a).localeCompare(deriveDisplayTitle(b));
      }
      if (sortBy === 'tag') {
        const tagA = (a.tags[0] || 'zzz').toLowerCase();
        const tagB = (b.tags[0] || 'zzz').toLowerCase();
        if (tagA !== tagB) return tagA.localeCompare(tagB);
        return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
      }
      return 0;
    });
    return sorted;
  }, [entries, kindFilter, selectedTagFilter, searchQuery, sortBy]);

  const handleCreateEntry = (kind: ScratchpadKind = 'notes') => {
    const defaultTag =
      selectedTagFilter !== 'ALL'
        ? [selectedTagFilter]
        : [kind === 'code' ? 'Code' : 'Ideas'];
    const fresh = createEmptyEntry(kind, activeTab, defaultTag, studyContext);
    setDeletedUndo(null);
    commitEntries((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setKindFilter('all');
    setSearchQuery('');
    if (kind === 'notes') setNotesMode('write');
  };

  const handleCreateFromTemplate = (tpl: ScratchpadTemplate) => {
    const now = new Date().toISOString();
    const mergedTags = Array.from(
      new Set([...tpl.tags, ...deriveContextTags(studyContext)])
    ).slice(0, 8);
    const fresh: ScratchpadEntry = {
      id: makeId(),
      title: tpl.title,
      content: tpl.content,
      kind: tpl.kind,
      tags: mergedTags,
      pinned: false,
      section: activeTab || 'general',
      context: studyContext,
      createdAt: now,
      updatedAt: now
    };
    setDeletedUndo(null);
    commitEntries((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setShowTemplatesMenu(false);
    setKindFilter('all');
    setSearchQuery('');
    if (tpl.kind === 'notes') {
      setNotesMode('write');
    }
  };

  const handleInsertTemplateIntoActive = (tpl: ScratchpadTemplate) => {
    if (!resolvedActiveEntry) return;
    const hasContent = Boolean(resolvedActiveEntry.content.trim());
    const nextContent = hasContent
      ? `${resolvedActiveEntry.content.trimEnd()}\n\n${tpl.content}`
      : tpl.content;
    const mergedTags = Array.from(
      new Set([...resolvedActiveEntry.tags, ...tpl.tags])
    ).slice(0, 8);

    updateActiveEntry({
      title: resolvedActiveEntry.title.trim() ? resolvedActiveEntry.title : tpl.title,
      kind: hasContent ? resolvedActiveEntry.kind : tpl.kind,
      content: nextContent,
      tags: mergedTags,
      context: resolvedActiveEntry.context || studyContext
    });
    setShowTemplatesMenu(false);
  };

  const handleToggleTagOnActive = (tag: string) => {
    if (!resolvedActiveEntry) return;
    const exists = resolvedActiveEntry.tags.includes(tag);
    const nextTags = exists
      ? resolvedActiveEntry.tags.filter((t) => t !== tag)
      : [...resolvedActiveEntry.tags, tag].slice(0, 8);
    updateActiveEntry({ tags: nextTags });
  };

  const handleAddCustomTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedActiveEntry) return;
    const clean = customTagInput.trim().slice(0, 24);
    if (!clean) return;
    if (!resolvedActiveEntry.tags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      updateActiveEntry({ tags: [...resolvedActiveEntry.tags, clean].slice(0, 8) });
    }
    setCustomTagInput('');
  };

  const handleInsertSectionStamp = () => {
    if (!resolvedActiveEntry) return;
    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const ctxLabel = formatContextBadgeLabel(studyContext) || activeTab;
    const stamp =
      resolvedActiveEntry.kind === 'code'
        ? `\n# --- ${ctxLabel} · ${timeLabel} ---\n`
        : `\n[${ctxLabel} · ${timeLabel}]\n`;
    const base = resolvedActiveEntry.content.trimEnd();
    const ctxTags = deriveContextTags(studyContext);
    const mergedTags = Array.from(new Set([...resolvedActiveEntry.tags, ...ctxTags])).slice(0, 8);
    updateActiveEntry({
      content: base ? `${base}\n${stamp}` : stamp.trimStart(),
      context: studyContext || resolvedActiveEntry.context,
      tags: mergedTags
    });
  };

  const handleInsertLatexFormula = () => {
    if (!resolvedActiveEntry || resolvedActiveEntry.kind !== 'notes') return;
    const textarea = editorTextareaRef.current;
    const current = resolvedActiveEntry.content;
    const nextTags = resolvedActiveEntry.tags.includes('Formula')
      ? resolvedActiveEntry.tags
      : [...resolvedActiveEntry.tags, 'Formula'].slice(0, 8);

    if (textarea && notesMode === 'write') {
      const start = textarea.selectionStart ?? current.length;
      const end = textarea.selectionEnd ?? current.length;
      const selected = current.slice(start, end);
      const snippet = selected
        ? selected.includes('\n')
          ? `$$\n${selected}\n$$`
          : `$${selected}$`
        : `${start > 0 && current[start - 1] !== '\n' ? '\n' : ''}$$\n\\nabla_\\theta \\mathcal{L}(\\theta) = \\frac{1}{N} \\sum_{i=1}^{N} (\\hat{y}_i - y_i) x_i\n$$\n`;
      const updated = `${current.slice(0, start)}${snippet}${current.slice(end)}`;
      updateActiveEntry({ content: updated, tags: nextTags });
      requestAnimationFrame(() => {
        textarea.focus();
        const cursorPos = start + snippet.length;
        textarea.selectionStart = textarea.selectionEnd = cursorPos;
      });
      return;
    }

    const fallbackFormula = '$$\n\\nabla_\\theta \\mathcal{L}(\\theta) = \\frac{1}{N} \\sum_{i=1}^{N} (\\hat{y}_i - y_i) x_i\n$$';
    const base = current.trimEnd();
    updateActiveEntry({
      content: base ? `${base}\n\n${fallbackFormula}` : fallbackFormula,
      tags: nextTags
    });
    setNotesMode('write');
  };

  const handleToggleChecklistLine = (lineIndex: number) => {
    if (!resolvedActiveEntry) return;
    const lines = resolvedActiveEntry.content.split('\n');
    const target = lines[lineIndex];
    if (typeof target !== 'string') return;
    const updatedLine = target.replace(/^(\s*[-*]\s+)\[([ xX])\]/, (_full, prefix, mark) =>
      `${prefix}[${mark === ' ' ? 'x' : ' '}]`
    );
    if (updatedLine === target) return;
    lines[lineIndex] = updatedLine;
    updateActiveEntry({ content: lines.join('\n') });
  };

  const handleRunPythonCode = async () => {
    if (!resolvedActiveEntry || resolvedActiveEntry.kind !== 'code') return;
    const code = resolvedActiveEntry.content;
    if (!code.trim()) return;

    const entryId = resolvedActiveEntry.id;
    const startedAt = performance.now();

    try {
      setPyRuntimeState(window.__neuroforgePyodideInstance ? 'running' : 'loading');
      const pyodide = await ensurePyodideScriptLoaded();

      const needsNumpy = /\bimport\s+numpy\b|\bfrom\s+numpy\b/.test(code);
      if (needsNumpy && !loadedPackagesRef.current.has('numpy')) {
        setPyRuntimeState('loading');
        await pyodide.loadPackage('numpy');
        loadedPackagesRef.current.add('numpy');
      }

      setPyRuntimeState('running');

      const escapedCode = JSON.stringify(code);
      const wrapperScript = `
import sys, io, traceback
_buf = io.StringIO()
_old_out, _old_err = sys.stdout, sys.stderr
sys.stdout = _buf
sys.stderr = _buf
_ns = {}
_err_msg = ""
try:
    exec(${escapedCode}, _ns)
except Exception:
    _err_msg = traceback.format_exc()
finally:
    sys.stdout = _old_out
    sys.stderr = _old_err
(_buf.getvalue(), _err_msg)
`;

      const pyResult = await pyodide.runPythonAsync(wrapperScript);
      const outText = String(pyResult.get(0) ?? '');
      const errText = String(pyResult.get(1) ?? '');
      if (typeof pyResult?.destroy === 'function') {
        pyResult.destroy();
      }

      const durationMs = Math.max(1, Math.round(performance.now() - startedAt));
      setPyOutput({
        entryId,
        stdout: outText.trimEnd(),
        stderr: errText.trim() ? errText.trim() : null,
        durationMs
      });
      setPyRuntimeState('ready');
    } catch (err: any) {
      const durationMs = Math.max(1, Math.round(performance.now() - startedAt));
      setPyRuntimeState(window.__neuroforgePyodideInstance ? 'ready' : 'idle');
      setPyOutput({
        entryId,
        stdout: '',
        stderr: err?.message || 'Python execution failed.',
        durationMs
      });
    }
  };

  const handleCodeKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (resolvedActiveEntry?.kind === 'code') {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        void handleRunPythonCode();
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        const target = e.currentTarget;
        const start = target.selectionStart;
        const end = target.selectionEnd;
        const current = resolvedActiveEntry.content;
        const updated = `${current.slice(0, start)}  ${current.slice(end)}`;
        updateActiveEntry({ content: updated });
        requestAnimationFrame(() => {
          target.selectionStart = target.selectionEnd = start + 2;
        });
      }
    }
  };

  const handleCopy = async () => {
    if (!resolvedActiveEntry?.content.trim()) return;
    try {
      await navigator.clipboard.writeText(resolvedActiveEntry.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  const handleDeleteActive = () => {
    if (!resolvedActiveEntry) return;
    const target = resolvedActiveEntry;
    setDeletedUndo(target);

    if (entries.length <= 1) {
      const replacement = createEmptyEntry(target.kind, activeTab, undefined, studyContext);
      commitEntries(() => [replacement]);
      setActiveId(replacement.id);
      return;
    }

    const remaining = entries.filter((e) => e.id !== target.id);
    commitEntries(() => remaining);
    setActiveId(remaining[0].id);
  };

  const handleUndoDelete = () => {
    if (!deletedUndo) return;
    const restored = deletedUndo;
    setDeletedUndo(null);
    commitEntries((prev) => {
      const withoutEmptyPlaceholder =
        prev.length === 1 && !prev[0].content.trim() && !prev[0].title.trim() ? [] : prev;
      return [restored, ...withoutEmptyPlaceholder];
    });
    setActiveId(restored.id);
  };

  const handleDownload = () => {
    if (!resolvedActiveEntry?.content.trim()) return;
    const ext = resolvedActiveEntry.kind === 'code' ? 'py' : 'md';
    const slug = deriveDisplayTitle(resolvedActiveEntry)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32);
    const ctxLine = resolvedActiveEntry.context
      ? `Context: ${formatContextBadgeLabel(resolvedActiveEntry.context)}\n`
      : '';
    const header =
      resolvedActiveEntry.kind === 'code'
        ? `# ${deriveDisplayTitle(resolvedActiveEntry)}\n# Tags: ${
            resolvedActiveEntry.tags.join(', ') || 'None'
          }\n${ctxLine ? `# ${ctxLine}` : ''}\n`
        : `# ${deriveDisplayTitle(resolvedActiveEntry)}\nTags: ${
            resolvedActiveEntry.tags.join(', ') || 'None'
          }\n${ctxLine}\n`;
    const blob = new Blob([`${header}${resolvedActiveEntry.content}`], {
      type: 'text/plain;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tensorplay-${slug || resolvedActiveEntry.kind}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeepLinkClick = (ctx: ScratchpadStudyContext) => {
    if (!onDeepLinkNavigate) return;
    onDeepLinkNavigate(ctx);
    setIsOpen(false);
  };

  const savedNonEmptyCount = entries.filter((e) => Boolean(e.content.trim() || e.title.trim())).length;
  const activeContent = resolvedActiveEntry?.content || '';
  const trimmed = activeContent.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
  const lineCount = activeContent ? activeContent.split('\n').length : 0;
  const hasActiveFilter = Boolean(
    searchQuery.trim() || selectedTagFilter !== 'ALL' || kindFilter !== 'all'
  );
  const activePyResult =
    pyOutput && resolvedActiveEntry && pyOutput.entryId === resolvedActiveEntry.id
      ? pyOutput
      : null;

  return (
    <>
      {/* Persistent Right-Side Edge Handle attached to right side of container */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-expanded={false}
          aria-controls="persistent-scratchpad-drawer"
          title="Open persistent study scratchpad drawer (Pyodide Python, Markdown+LaTeX, auto-tagged cards)"
          className="fixed right-0 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-1.5 px-2 py-3 rounded-l-xl bg-white dark:bg-slate-900 border border-r-0 border-slate-200 dark:border-slate-700 shadow-lg hover:bg-indigo-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-all cursor-pointer group"
        >
          <ChevronLeft className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 group-hover:-translate-x-0.5 transition-transform" />
          <NotebookPen className="w-4 h-4 text-amber-500" />
          <span
            className="text-[11px] font-bold tracking-wide text-slate-800 dark:text-slate-100"
            style={{ writingMode: 'vertical-rl' }}
          >
            Scratchpad
          </span>
          {savedNonEmptyCount > 0 && (
            <span className="px-1 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-bold tabular-nums">
              {savedNonEmptyCount}
            </span>
          )}
        </button>
      )}

      {/* Subtle click-outside backdrop when drawer is open */}
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-[1px] transition-opacity"
        />
      )}

      {/* Right Slide-Out Persistent Scratchpad Drawer */}
      <aside
        id="persistent-scratchpad-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Persistent Study Scratchpad Drawer"
        className={`fixed top-0 right-0 z-50 h-full w-full sm:w-[500px] max-w-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col transform transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        {/* Drawer Header */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/80 dark:bg-slate-950/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/70 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <NotebookPen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  Study Scratchpad
                </h2>
                {savedVisible && (
                  <span className="text-[11px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                    Saved
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {studyContext
                  ? `Context: ${formatContextBadgeLabel(studyContext)}`
                  : language === 'hinglish'
                  ? 'Pyodide Python, Markdown + LaTeX & Auto-Tags'
                  : 'Inline Python, Markdown + LaTeX & Deep-Links'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="relative" ref={templatesMenuRef}>
              <button
                type="button"
                onClick={() => setShowTemplatesMenu((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70 text-xs font-semibold transition-colors cursor-pointer"
                title="Insert starter code or Markdown+LaTeX templates"
                aria-expanded={showTemplatesMenu}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Templates</span>
              </button>

              {showTemplatesMenu && (
                <div className="absolute right-0 mt-1.5 w-80 max-h-96 overflow-y-auto rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl z-50 p-2 space-y-1.5">
                  <div className="px-2 py-1 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Career Starter Templates
                    </span>
                    <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold truncate max-w-[140px]">
                      {studyContext?.careerTitle || 'AI Mastery'}
                    </span>
                  </div>

                  {starterTemplates.map((tpl) => (
                    <div
                      key={tpl.id}
                      className="p-2 rounded-lg border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 bg-slate-50/70 dark:bg-slate-950/60 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            {tpl.kind === 'code' ? (
                              <Code2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            ) : (
                              <NotebookPen className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            )}
                            <span className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                              {tpl.title}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                            {tpl.description}
                          </p>
                        </div>
                        {tpl.recommended && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[9px] font-mono font-bold uppercase shrink-0">
                            Fit
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-end gap-1.5 pt-0.5">
                        <button
                          type="button"
                          onClick={() => handleInsertTemplateIntoActive(tpl)}
                          className="px-2 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-[10px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          Insert in Current
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCreateFromTemplate(tpl)}
                          className="px-2 py-1 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-semibold cursor-pointer"
                        >
                          + New Card
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleCreateEntry('notes')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              title="Create a new auto-tagged note card"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New</span>
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              title="Close Scratchpad (Esc)"
              aria-label="Close Scratchpad Drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter, Tagging & Sort Controls */}
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 space-y-2 bg-slate-50/40 dark:bg-slate-950/30">
          <div className="flex items-center gap-1.5">
            <div className="relative flex-1 min-w-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes, tags, or career..."
                aria-label="Search saved notes and snippets"
                className="w-full h-8 pl-8 pr-2.5 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="inline-flex items-center rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700 shrink-0">
              {(['all', 'notes', 'code'] as KindFilter[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKindFilter(k)}
                  className={`px-2 py-1 text-[11px] font-semibold rounded-md capitalize transition-colors cursor-pointer ${
                    kindFilter === k
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>

            <div className="relative shrink-0">
              <ArrowUpDown className="w-3 h-3 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort saved notes"
                title="Sort saved notes and snippets"
                className="h-8 pl-6 pr-2 text-[11px] font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="pinned-newest">Pinned + Newest</option>
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="title-az">Title A–Z</option>
                <option value="tag">By Tag</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setSelectedTagFilter('ALL')}
              className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                selectedTagFilter === 'ALL'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
              }`}
            >
              All ({entries.length})
            </button>

            {allAvailableTags.map((tag) => {
              const count = tagCounts[tag] || 0;
              const isSelected = selectedTagFilter === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTagFilter(isSelected ? 'ALL' : tag)}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border whitespace-nowrap transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : `${getTagStyle(tag)} opacity-85 hover:opacity-100`
                  }`}
                >
                  <span>{tag}</span>
                  {count > 0 && (
                    <span className="font-mono text-[10px] tabular-nums opacity-80">{count}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Collapsible Auto-Tagged Note Cards Library */}
        <div className="border-b border-slate-200 dark:border-slate-800">
          <div className="px-4 py-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={() => setIsLibraryCollapsed((prev) => !prev)}
              className="flex-1 flex items-center justify-between hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer text-left"
            >
              <span className="font-mono uppercase tracking-wider">
                Note Cards ({filteredAndSortedEntries.length}/{entries.length})
              </span>
              {isLibraryCollapsed ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" />
              )}
            </button>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTagFilter('ALL');
                  setKindFilter('all');
                }}
                className="text-indigo-600 dark:text-indigo-400 hover:underline ml-2 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          {!isLibraryCollapsed && (
            <div className="px-4 pb-2.5 max-h-44 overflow-y-auto space-y-1.5">
              {filteredAndSortedEntries.length === 0 ? (
                <div className="py-4 text-center text-xs text-slate-500 dark:text-slate-400 space-y-1.5">
                  <p>No saved note cards match the current filter.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedTagFilter('ALL');
                      setKindFilter('all');
                    }}
                    className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                filteredAndSortedEntries.map((entry) => {
                  const isActive = entry.id === resolvedActiveEntry?.id;
                  const isExpanded = Boolean(expandedCardIds[entry.id]);
                  const contextLabel = formatContextBadgeLabel(entry.context);

                  return (
                    <div
                      key={entry.id}
                      className={`p-2 rounded-xl border transition-all space-y-1.5 ${
                        isActive
                          ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-700 ring-1 ring-indigo-500/20'
                          : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-1.5 min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedCardIds((prev) => ({
                                ...prev,
                                [entry.id]: !prev[entry.id]
                              }))
                            }
                            aria-expanded={isExpanded}
                            aria-label={isExpanded ? 'Collapse note card' : 'Expand note card preview'}
                            className="p-0.5 mt-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700/60 cursor-pointer shrink-0"
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setActiveId(entry.id)}
                            className="min-w-0 flex-1 text-left space-y-1 cursor-pointer"
                          >
                            <div className="flex items-center gap-1.5">
                              {entry.kind === 'code' ? (
                                <Code2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                              ) : (
                                <NotebookPen className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                              )}
                              <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {deriveDisplayTitle(entry)}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-1">
                              {entry.tags.slice(0, isExpanded ? 8 : 3).map((tag) => (
                                <span
                                  key={tag}
                                  className={`px-1.5 py-0.2 rounded text-[10px] font-semibold border ${getTagStyle(
                                    tag
                                  )}`}
                                >
                                  {tag}
                                </span>
                              ))}
                              {!isExpanded && entry.tags.length > 3 && (
                                <span className="text-[10px] font-mono text-slate-400">
                                  +{entry.tags.length - 3}
                                </span>
                              )}
                            </div>
                          </button>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {entry.context && onDeepLinkNavigate && (
                            <button
                              type="button"
                              onClick={() => handleDeepLinkClick(entry.context!)}
                              title={`Jump to ${contextLabel}`}
                              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer max-w-[130px]"
                            >
                              <span className="truncate">{contextLabel}</span>
                              <ArrowUpRight className="w-3 h-3 shrink-0" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              commitEntries((prev) =>
                                prev.map((item) =>
                                  item.id === entry.id ? { ...item, pinned: !item.pinned } : item
                                )
                              )
                            }
                            className={`p-1 rounded-md transition-colors cursor-pointer ${
                              entry.pinned
                                ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/40'
                                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                            }`}
                            title={entry.pinned ? 'Unpin note' : 'Pin note to top'}
                            aria-label={entry.pinned ? 'Unpin note' : 'Pin note'}
                          >
                            <Pin className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="pl-5 pt-1 border-t border-slate-200/70 dark:border-slate-700/60 space-y-1">
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-3 whitespace-pre-wrap font-mono">
                            {entry.content.trim() || 'Empty note card'}
                          </p>
                          <div className="flex items-center justify-between text-[10px] text-slate-400">
                            <span>Updated {new Date(entry.updatedAt).toLocaleDateString()}</span>
                            <button
                              type="button"
                              onClick={() => setActiveId(entry.id)}
                              className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
                            >
                              Open in Editor →
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Undo Deleted Banner */}
        {deletedUndo && (
          <div className="mx-4 mt-2.5 px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 flex items-center justify-between text-xs text-amber-800 dark:text-amber-200">
            <span className="truncate">Deleted "{deriveDisplayTitle(deletedUndo)}".</span>
            <button
              type="button"
              onClick={handleUndoDelete}
              className="inline-flex items-center gap-1 font-semibold underline hover:no-underline cursor-pointer shrink-0 ml-2"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Undo</span>
            </button>
          </div>
        )}

        {/* Active Entry Editor Header & Body */}
        {resolvedActiveEntry && (
          <div className="flex-1 flex flex-col min-h-0 p-4 space-y-2.5">
            {/* Title + Mode Switch + Write/Preview or Run Python */}
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={resolvedActiveEntry.title}
                onChange={(e) => updateActiveEntry({ title: e.target.value })}
                placeholder={
                  resolvedActiveEntry.kind === 'code'
                    ? 'Snippet title (e.g., Softmax & SGD)...'
                    : 'Note title (optional)...'
                }
                aria-label="Note or snippet title"
                className="flex-1 min-w-0 h-8 px-2.5 text-xs font-bold rounded-lg bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />

              <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
                <button
                  type="button"
                  onClick={() => updateActiveEntry({ kind: 'notes' })}
                  className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                    resolvedActiveEntry.kind === 'notes'
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                  title="Quick Notes mode (Markdown + LaTeX)"
                >
                  <NotebookPen className="w-3 h-3" />
                  <span>Note</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateActiveEntry({ kind: 'code' })}
                  className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                    resolvedActiveEntry.kind === 'code'
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                  title="Code Snippets mode (Run Python inline with Pyodide)"
                >
                  <Code2 className="w-3 h-3" />
                  <span>Code</span>
                </button>
              </div>
            </div>

            {/* Context Deep-Link & Mode Controls Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              {resolvedActiveEntry.context && onDeepLinkNavigate ? (
                <button
                  type="button"
                  onClick={() => handleDeepLinkClick(resolvedActiveEntry.context!)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer max-w-[230px]"
                  title="Deep-link back to the topic where this note was written"
                >
                  <Compass className="w-3 h-3 shrink-0" />
                  <span className="truncate">
                    {formatContextBadgeLabel(resolvedActiveEntry.context)}
                  </span>
                  <ArrowUpRight className="w-3 h-3 shrink-0" />
                </button>
              ) : studyContext ? (
                <button
                  type="button"
                  onClick={() => {
                    const ctxTags = deriveContextTags(studyContext);
                    const merged = Array.from(
                      new Set([...resolvedActiveEntry.tags, ...ctxTags])
                    ).slice(0, 8);
                    updateActiveEntry({ context: studyContext, tags: merged });
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                  title="Attach current career/phase/day deep-link to this card"
                >
                  <Compass className="w-3 h-3 text-indigo-500" />
                  <span>Link to Current Topic</span>
                </button>
              ) : (
                <span />
              )}

              {/* Contextual Right Control: Write/Preview for Notes OR Run Python for Code */}
              {resolvedActiveEntry.kind === 'notes' ? (
                <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setNotesMode('write')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                      notesMode === 'write'
                        ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <PencilLine className="w-3 h-3" />
                    <span>Write</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotesMode('preview')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                      notesMode === 'preview'
                        ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Eye className="w-3 h-3" />
                    <span>Preview</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleRunPythonCode()}
                  disabled={
                    !trimmed || pyRuntimeState === 'loading' || pyRuntimeState === 'running'
                  }
                  title="Run Python inline via Pyodide (Ctrl/Cmd + Enter)"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-[11px] font-bold shadow-xs transition-colors cursor-pointer"
                >
                  {pyRuntimeState === 'loading' || pyRuntimeState === 'running' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current" />
                  )}
                  <span>
                    {pyRuntimeState === 'loading'
                      ? 'Loading Wasm...'
                      : pyRuntimeState === 'running'
                      ? 'Running...'
                      : 'Run Python (⌘↵)'}
                  </span>
                </button>
              )}
            </div>

            {/* Tag Assignment Bar for Active Note */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 mr-0.5">
                  <Tag className="w-3 h-3" />
                  <span>Tags:</span>
                </span>

                {PRESET_TAGS.map((tag) => {
                  const assigned = resolvedActiveEntry.tags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleToggleTagOnActive(tag)}
                      aria-pressed={assigned}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border transition-all cursor-pointer ${
                        assigned
                          ? `${getTagStyle(tag)} ring-1 ring-indigo-500/30`
                          : 'bg-slate-50 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-800 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      {assigned ? `✓ ${tag}` : `+ ${tag}`}
                    </button>
                  );
                })}

                {resolvedActiveEntry.tags
                  .filter((t) => !PRESET_TAGS.includes(t as (typeof PRESET_TAGS)[number]))
                  .map((customTag) => (
                    <span
                      key={customTag}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${DEFAULT_TAG_STYLE}`}
                    >
                      <span>{customTag}</span>
                      <button
                        type="button"
                        onClick={() => handleToggleTagOnActive(customTag)}
                        className="hover:text-rose-500 cursor-pointer"
                        aria-label={`Remove tag ${customTag}`}
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  ))}
              </div>

              {/* Add Custom Tag + Editor Quick Actions */}
              <div className="flex items-center justify-between gap-2">
                <form onSubmit={handleAddCustomTag} className="flex items-center gap-1">
                  <input
                    type="text"
                    value={customTagInput}
                    onChange={(e) => setCustomTagInput(e.target.value)}
                    maxLength={24}
                    placeholder="+ Custom tag..."
                    aria-label="Add custom tag"
                    className="w-28 h-6 px-2 text-[11px] rounded-md bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  {customTagInput.trim() && (
                    <button
                      type="submit"
                      className="h-6 px-2 rounded-md bg-indigo-600 text-white text-[10px] font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                  )}
                </form>

                <div className="flex items-center gap-1">
                  {resolvedActiveEntry.kind === 'notes' && (
                    <button
                      type="button"
                      onClick={handleInsertLatexFormula}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md bg-cyan-50 dark:bg-cyan-950/50 hover:bg-cyan-100 dark:hover:bg-cyan-900/60 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800/70 cursor-pointer"
                      title="Wrap selection in $...$ or insert a $$LaTeX$$ math block"
                    >
                      <Sigma className="w-3 h-3" />
                      <span>LaTeX</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleInsertSectionStamp}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                    title="Insert timestamp & link current study context"
                  >
                    <Plus className="w-3 h-3 text-indigo-500" />
                    <span>Stamp</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    disabled={!trimmed}
                    className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 cursor-pointer"
                    title="Copy active content"
                    aria-label="Copy scratchpad content"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    disabled={!trimmed}
                    className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 cursor-pointer"
                    title={
                      resolvedActiveEntry.kind === 'code'
                        ? 'Download snippet (.py)'
                        : 'Download note (.md)'
                    }
                    aria-label="Download scratchpad content"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteActive}
                    className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/60 hover:text-rose-600 dark:hover:text-rose-400 text-slate-600 dark:text-slate-300 cursor-pointer"
                    title="Delete current note/snippet"
                    aria-label="Delete current note"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Editor / Live Markdown+LaTeX Preview / Inline Pyodide Runner */}
            {resolvedActiveEntry.kind === 'notes' && notesMode === 'preview' ? (
              <ScratchpadMarkdownPreview
                content={activeContent}
                onToggleChecklistLine={handleToggleChecklistLine}
              />
            ) : (
              <div className="flex-1 flex flex-col min-h-0 gap-2">
                <textarea
                  ref={editorTextareaRef}
                  value={activeContent}
                  onChange={(e) => updateActiveEntry({ content: e.target.value })}
                  onKeyDown={handleCodeKeyDown}
                  spellCheck={resolvedActiveEntry.kind === 'notes'}
                  placeholder={
                    resolvedActiveEntry.kind === 'code'
                      ? `# Write or paste Python / NumPy code and press Run (Ctrl/Cmd + Enter)...\n# Tab inserts 2 spaces; auto-saved to localStorage`
                      : language === 'hinglish'
                      ? 'Markdown (# headings, - [ ] checklist, tables, $$LaTeX$$) likhein ya Templates try karein...'
                      : 'Supports Markdown (# headings, - [ ] checklists, | tables |, ```code```) and $LaTeX$ math...'
                  }
                  aria-label={
                    resolvedActiveEntry.kind === 'code'
                      ? 'Persistent Python and code snippets scratchpad'
                      : 'Persistent Markdown and LaTeX quick notes scratchpad'
                  }
                  className={`w-full flex-1 min-h-[140px] p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none leading-relaxed ${
                    resolvedActiveEntry.kind === 'code' ? 'font-mono text-xs' : 'font-sans text-sm'
                  }`}
                />

                {/* Inline Pyodide Console Output (visible in Code mode after run) */}
                {resolvedActiveEntry.kind === 'code' && activePyResult && (
                  <div className="max-h-44 flex flex-col rounded-xl border border-slate-800 bg-slate-950 text-slate-100 overflow-hidden shrink-0">
                    <div className="px-3 py-1.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-[10px] font-mono">
                      <div className="flex items-center gap-1.5">
                        <Terminal className="w-3 h-3 text-emerald-400" />
                        <span className="text-slate-200 font-semibold">Pyodide Console</span>
                        <span
                          className={`px-1.5 py-0.2 rounded ${
                            activePyResult.stderr
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {activePyResult.stderr ? 'Error' : `OK · ${activePyResult.durationMs}ms`}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPyOutput(null)}
                        className="text-slate-400 hover:text-white cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                    <div className="p-2.5 overflow-y-auto font-mono text-[11px] leading-relaxed space-y-1.5">
                      {activePyResult.stdout && (
                        <pre className="whitespace-pre-wrap text-emerald-300">
                          {activePyResult.stdout}
                        </pre>
                      )}
                      {activePyResult.stderr && (
                        <pre className="whitespace-pre-wrap text-rose-300">
                          {activePyResult.stderr}
                        </pre>
                      )}
                      {!activePyResult.stdout && !activePyResult.stderr && (
                        <span className="text-slate-400 italic">
                          Executed with no stdout output.
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Footer Metadata */}
        <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>
            {resolvedActiveEntry?.kind === 'code'
              ? 'Pyodide Wasm · Auto-saved'
              : 'Markdown + KaTeX · Auto-saved'}
          </span>
          <span className="font-mono tabular-nums">
            {resolvedActiveEntry?.kind === 'code'
              ? `${lineCount} ${lineCount === 1 ? 'line' : 'lines'} · ${activeContent.length} chars`
              : `${wordCount} ${wordCount === 1 ? 'word' : 'words'} · ${activeContent.length} chars`}
          </span>
        </div>
      </aside>
    </>
  );
};

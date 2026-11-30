import React, { useState, useEffect, useRef } from 'react';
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
  ChevronLeft
} from 'lucide-react';
import { Language } from '../types';

interface PersistentScratchpadDrawerProps {
  language: Language;
  activeTab: string;
}

type ScratchpadMode = 'notes' | 'code';

const NOTES_STORAGE_KEY = 'tensorplay_global_scratchpad_notes_v1';
const CODE_STORAGE_KEY = 'tensorplay_global_scratchpad_code_v1';
const MODE_STORAGE_KEY = 'tensorplay_global_scratchpad_mode_v1';

const readStorage = (key: string): string => {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
};

const writeStorage = (key: string, value: string) => {
  try {
    if (value.length === 0) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota or private mode restrictions
  }
};

export const PersistentScratchpadDrawer: React.FC<PersistentScratchpadDrawerProps> = ({
  language,
  activeTab
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [mode, setMode] = useState<ScratchpadMode>(() => {
    try {
      const saved = localStorage.getItem(MODE_STORAGE_KEY);
      return saved === 'code' ? 'code' : 'notes';
    } catch {
      return 'notes';
    }
  });
  const [notesText, setNotesText] = useState<string>(() => readStorage(NOTES_STORAGE_KEY));
  const [codeText, setCodeText] = useState<string>(() => readStorage(CODE_STORAGE_KEY));
  const [copied, setCopied] = useState<boolean>(false);
  const [savedVisible, setSavedVisible] = useState<boolean>(false);
  const [undoBackup, setUndoBackup] = useState<{ mode: ScratchpadMode; text: string } | null>(null);
  const savedTimeoutRef = useRef<number | null>(null);

  const activeContent = mode === 'notes' ? notesText : codeText;

  // Sync across multiple browser tabs via storage event
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === NOTES_STORAGE_KEY) {
        setNotesText(e.newValue || '');
      } else if (e.key === CODE_STORAGE_KEY) {
        setCodeText(e.newValue || '');
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Close drawer cleanly on Escape without colliding with Focus Mode Escape handler
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        e.preventDefault();
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen]);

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

  const handleModeChange = (nextMode: ScratchpadMode) => {
    setMode(nextMode);
    setCopied(false);
    try {
      localStorage.setItem(MODE_STORAGE_KEY, nextMode);
    } catch {}
  };

  const updateActiveContent = (nextValue: string) => {
    setUndoBackup(null);
    if (mode === 'notes') {
      setNotesText(nextValue);
      writeStorage(NOTES_STORAGE_KEY, nextValue);
    } else {
      setCodeText(nextValue);
      writeStorage(CODE_STORAGE_KEY, nextValue);
    }
    flashSaved();
  };

  const handleInsertSectionStamp = () => {
    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const stamp =
      mode === 'code'
        ? `\n# --- ${activeTab} · ${timeLabel} ---\n`
        : `\n[${activeTab} · ${timeLabel}]\n`;
    const base = activeContent.trimEnd();
    updateActiveContent(base ? `${base}\n${stamp}` : stamp.trimStart());
  };

  const handleCodeKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (mode === 'code' && e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = `${codeText.slice(0, start)}  ${codeText.slice(end)}`;
      updateActiveContent(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  const handleCopy = async () => {
    if (!activeContent.trim()) return;
    try {
      await navigator.clipboard.writeText(activeContent);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  const handleClear = () => {
    if (!activeContent) return;
    setUndoBackup({ mode, text: activeContent });
    if (mode === 'notes') {
      setNotesText('');
      writeStorage(NOTES_STORAGE_KEY, '');
    } else {
      setCodeText('');
      writeStorage(CODE_STORAGE_KEY, '');
    }
  };

  const handleUndoClear = () => {
    if (!undoBackup) return;
    if (undoBackup.mode === 'notes') {
      setNotesText(undoBackup.text);
      writeStorage(NOTES_STORAGE_KEY, undoBackup.text);
      setMode('notes');
    } else {
      setCodeText(undoBackup.text);
      writeStorage(CODE_STORAGE_KEY, undoBackup.text);
      setMode('code');
    }
    setUndoBackup(null);
    flashSaved();
  };

  const handleDownload = () => {
    if (!activeContent.trim()) return;
    const ext = mode === 'code' ? 'py' : 'md';
    const blob = new Blob([activeContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tensorplay-scratchpad-${mode}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const hasSavedContent = Boolean(notesText.trim() || codeText.trim());
  const trimmed = activeContent.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
  const lineCount = activeContent ? activeContent.split('\n').length : 0;

  return (
    <>
      {/* Persistent Right-Side Edge Handle attached to right side of container */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-expanded={false}
          aria-controls="persistent-scratchpad-drawer"
          title="Open persistent study scratchpad drawer (notes & code snippets)"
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
          {hasSavedContent && (
            <span className="w-2 h-2 rounded-full bg-emerald-500" title="Has saved notes" />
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
        className={`fixed top-0 right-0 z-50 h-full w-full sm:w-[430px] max-w-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col transform transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        {/* Drawer Header */}
        <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/80 dark:bg-slate-950/60">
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
                {language === 'hinglish'
                  ? 'Notes & code snippets browser mein auto-save hote hain'
                  : 'Persistent notes & code snippets saved in localStorage'}
              </p>
            </div>
          </div>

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

        {/* Mode Switcher + Quick Toolbar */}
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => handleModeChange('notes')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'notes'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <NotebookPen className="w-3.5 h-3.5" />
              <span>Quick Notes</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('code')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'code'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Code Snippets</span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleInsertSectionStamp}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Insert timestamp & current section stamp"
            >
              <Plus className="w-3 h-3 text-indigo-500" />
              <span>Stamp</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!trimmed}
              className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 cursor-pointer"
              title="Copy scratchpad content"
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
              title={mode === 'code' ? 'Download snippets (.py)' : 'Download notes (.md)'}
              aria-label="Download scratchpad content"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={!activeContent}
              className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/60 hover:text-rose-600 dark:hover:text-rose-400 text-slate-600 dark:text-slate-300 disabled:opacity-40 cursor-pointer"
              title="Clear current scratchpad tab"
              aria-label="Clear scratchpad"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Undo Banner */}
        {undoBackup && (
          <div className="mx-4 mt-3 px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 flex items-center justify-between text-xs text-amber-800 dark:text-amber-200">
            <span>
              Cleared {undoBackup.mode === 'code' ? 'code snippets' : 'quick notes'}.
            </span>
            <button
              type="button"
              onClick={handleUndoClear}
              className="inline-flex items-center gap-1 font-semibold underline hover:no-underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Undo</span>
            </button>
          </div>
        )}

        {/* Persistent Editor Body */}
        <div className="flex-1 p-4 flex flex-col min-h-0">
          <textarea
            value={activeContent}
            onChange={(e) => updateActiveContent(e.target.value)}
            onKeyDown={handleCodeKeyDown}
            spellCheck={mode === 'notes'}
            placeholder={
              mode === 'code'
                ? `# Paste or jot Python / PyTorch / SQL snippets here...\n# Press Tab to indent (auto-saved to localStorage)`
                : language === 'hinglish'
                ? 'Yahan quick study notes, math formulas, ya doubts likhein... (auto-saved in localStorage)'
                : 'Jot down quick study notes, formulas, or ideas across any section... (auto-saved in localStorage)'
            }
            aria-label={mode === 'code' ? 'Persistent code snippets scratchpad' : 'Persistent quick notes scratchpad'}
            className={`w-full flex-1 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none leading-relaxed ${
              mode === 'code' ? 'font-mono text-xs' : 'font-sans text-sm'
            }`}
          />
        </div>

        {/* Footer Metadata */}
        <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>Auto-saved to localStorage</span>
          <span className="font-mono tabular-nums">
            {mode === 'code'
              ? `${lineCount} ${lineCount === 1 ? 'line' : 'lines'} · ${activeContent.length} chars`
              : `${wordCount} ${wordCount === 1 ? 'word' : 'words'} · ${activeContent.length} chars`}
          </span>
        </div>
      </aside>
    </>
  );
};

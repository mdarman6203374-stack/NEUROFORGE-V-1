import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  ShieldAlert,
  Trash2,
  X
} from 'lucide-react';
import { Language } from '../types';
import { TotpAccountEntry, generateTotpCode, parseTotpInput } from '../utils/totp';

interface TotpAuthenticatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

const STORAGE_KEY = 'tensorplay_local_totp_entries_v1';

function loadEntries(): TotpAccountEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export const TotpAuthenticatorModal: React.FC<TotpAuthenticatorModalProps> = ({
  isOpen,
  onClose,
  language
}) => {
  const [entries, setEntries] = useState<TotpAccountEntry[]>(() => loadEntries());
  const [setupInput, setSetupInput] = useState('');
  const [showSecretInput, setShowSecretInput] = useState(false);
  const [issuerInput, setIssuerInput] = useState('');
  const [accountInput, setAccountInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [liveCodes, setLiveCodes] = useState<
    Record<string, { code: string; remainingSeconds: number; period: number }>
  >({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {}
  }, [entries]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || entries.length === 0) return;

    let cancelled = false;
    const refreshCodes = async () => {
      const next: Record<string, { code: string; remainingSeconds: number; period: number }> = {};
      for (const entry of entries) {
        try {
          next[entry.id] = await generateTotpCode(entry);
        } catch {
          next[entry.id] = { code: '------', remainingSeconds: 0, period: entry.period };
        }
      }
      if (!cancelled) {
        setLiveCodes(next);
      }
    };

    void refreshCodes();
    const interval = window.setInterval(() => {
      void refreshCodes();
    }, 1000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [isOpen, entries]);

  if (!isOpen) return null;

  const handleAddKey = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      const parsed = parseTotpInput(setupInput, issuerInput, accountInput);
      const newEntry: TotpAccountEntry = {
        ...parsed,
        id: `totp-${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      setEntries((prev) => [newEntry, ...prev]);
      setSetupInput('');
      setIssuerInput('');
      setAccountInput('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to parse setup key.');
    }
  };

  const handleCopyCode = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {}
  };

  const handleDeleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const formatOtp = (code: string) =>
    code.length === 6 ? `${code.slice(0, 3)} ${code.slice(3)}` : code;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Local Browser TOTP 2FA Authenticator"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <KeyRound className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                Local TOTP 2FA Authenticator
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {language === 'hinglish'
                  ? 'Browser-local RFC 6238 6-digit codes — keys server par nahi jaate'
                  : 'Browser-only RFC 6238 code generator · Secrets stay on this device'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Close TOTP Authenticator"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto">
          {/* Security Notice */}
          <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Setup keys entered here are stored only in your browser&apos;s local storage and computed with Web Crypto. For production accounts, prefer a dedicated authenticator app or password manager.
            </p>
          </div>

          {/* Setup Key Entry Form */}
          <form onSubmit={handleAddKey} className="space-y-3">
            <div className="space-y-1.5">
              <label
                htmlFor="totp-setup-key-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Setup Key (Base32) or <code className="font-mono">otpauth://totp/...</code> URI
              </label>
              <div className="relative">
                <input
                  id="totp-setup-key-input"
                  type={showSecretInput ? 'text' : 'password'}
                  value={setupInput}
                  onChange={(e) => setSetupInput(e.target.value)}
                  placeholder="Paste Base32 setup key or otpauth://totp/... URI"
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full pl-3 pr-10 py-2.5 text-xs font-mono rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowSecretInput((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  aria-label={showSecretInput ? 'Hide setup key' : 'Show setup key'}
                >
                  {showSecretInput ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={issuerInput}
                onChange={(e) => setIssuerInput(e.target.value)}
                placeholder="Service / Issuer (e.g. Vercel)"
                className="px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="text"
                value={accountInput}
                onChange={(e) => setAccountInput(e.target.value)}
                placeholder="Account email (optional)"
                className="px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{errorMsg}</p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Setup Key &amp; Generate 6-Digit Code</span>
            </button>
          </form>

          {/* Active TOTP Codes */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-400">
              <span>Active Authenticator Codes ({entries.length})</span>
              <span>30s TOTP</span>
            </div>

            {entries.length === 0 ? (
              <div className="p-6 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                No setup keys added yet. Paste a setup key above to generate a live 6-digit verification code.
              </div>
            ) : (
              <div className="space-y-2.5">
                {entries.map((entry) => {
                  const live = liveCodes[entry.id];
                  const codeStr = live?.code || '------';
                  const remaining = live?.remainingSeconds ?? entry.period;
                  const period = live?.period ?? entry.period;
                  const pct = Math.max(0, Math.min(100, Math.round((remaining / period) * 100)));
                  const isExpiring = remaining <= 5;

                  return (
                    <div
                      key={entry.id}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {entry.issuer}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {entry.account} · {entry.algorithm}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`text-xl sm:text-2xl font-mono font-extrabold tabular-nums tracking-wider ${
                              isExpiring
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-indigo-600 dark:text-indigo-400'
                            }`}
                          >
                            {formatOtp(codeStr)}
                          </span>

                          <button
                            type="button"
                            onClick={() => void handleCopyCode(entry.id, codeStr)}
                            className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                            title="Copy 6-digit code"
                            aria-label={`Copy code for ${entry.issuer}`}
                          >
                            {copiedId === entry.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteEntry(entry.id)}
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                            title="Remove key"
                            aria-label={`Remove ${entry.issuer}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${
                              isExpiring ? 'bg-amber-500' : 'bg-indigo-600 dark:bg-indigo-400'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 w-7 text-right">
                          {remaining}s
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

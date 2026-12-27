import React, { useEffect, useState } from 'react';
import { Delete, KeyRound, Lock, RotateCcw, Unlock } from 'lucide-react';
import { AccessMethod, SiteSection, ThemeConfig } from '../../types/builder';

interface StagePasswordProps {
  section: SiteSection;
  theme: ThemeConfig;
  accessMethod: AccessMethod;
  onVerifyPin: (pin: string) => Promise<{ valid: boolean; error?: string }>;
  onUnlocked: () => void;
}

export const StagePassword: React.FC<StagePasswordProps> = ({
  section,
  theme,
  accessMethod,
  onVerifyPin,
  onUnlocked,
}) => {
  const [pin, setPin] = useState('');
  const [checking, setChecking] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [shake, setShake] = useState(false);

  const maxLen = accessMethod === 'passphrase' ? 32 : 6;

  const triggerError = (msg: string) => {
    setErrorMsg(msg);
    setShake(true);
    setTimeout(() => setShake(false), 450);
  };

  const handleDigit = (digit: string) => {
    if (checking) return;
    setErrorMsg('');
    setPin((prev) => (prev.length < maxLen ? prev + digit : prev));
  };

  const handleDelete = () => {
    if (checking) return;
    setErrorMsg('');
    setPin((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    if (checking) return;
    setErrorMsg('');
    setPin('');
  };

  const handleUnlock = async () => {
    if (checking || pin.trim().length === 0) {
      triggerError('Please enter the secret code.');
      return;
    }
    setChecking(true);
    setErrorMsg('');
    try {
      const result = await onVerifyPin(pin);
      if (result.valid) {
        onUnlocked();
      } else {
        triggerError(
          result.error ||
            section.config.errorMessage ||
            'Incorrect code. Please try again.'
        );
        setPin('');
      }
    } catch {
      triggerError('Unable to verify code right now. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    if (accessMethod !== 'pin_keypad') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleDelete();
      } else if (e.key === 'Enter') {
        void handleUnlock();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <section
      className="relative flex min-h-screen w-full items-center justify-center px-5 py-16 sm:px-8"
      style={{
        backgroundColor:
          section.backgroundType === 'solid' && section.backgroundValue
            ? section.backgroundValue
            : undefined,
        color: theme.textColor,
      }}
    >
      <div
        className={`relative z-20 w-full max-w-md border border-white/20 bg-black/15 p-6 shadow-2xl backdrop-blur-[3px] sm:p-8 ${
          shake ? 'animate-shake-error' : ''
        }`}
        style={{ borderRadius: theme.borderRadius }}
      >
        <div className="mb-6 flex flex-col items-center text-center">
          <div
            className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/20 backdrop-blur-[2px]"
            style={{ color: theme.accentColor }}
          >
            <Lock className="h-5 w-5" />
          </div>
          <h2
            className="mb-2 text-2xl font-semibold drop-shadow-md sm:text-3xl"
            style={{ fontFamily: `"${theme.fontFamily}", serif` }}
          >
            {section.title}
          </h2>
          <p className="text-sm opacity-90 drop-shadow-sm">{section.subtitle}</p>
          {section.config.hintText && (
            <p className="mt-2 text-xs opacity-75 drop-shadow-sm">{section.config.hintText}</p>
          )}
        </div>

        {accessMethod === 'pin_keypad' ? (
          <>
            {/* Password Dots Indicator */}
            <div
              className="mb-6 flex items-center justify-center gap-3 py-3"
              aria-label={`Entered ${pin.length} of 6 digits`}
            >
              {Array.from({ length: 6 }).map((_, idx) => {
                const filled = idx < pin.length;
                return (
                  <span
                    key={idx}
                    className="h-3.5 w-3.5 rounded-full border transition-all duration-150"
                    style={{
                      borderColor: filled ? theme.primaryColor : 'rgba(255,255,255,0.45)',
                      backgroundColor: filled ? theme.primaryColor : 'transparent',
                      transform: filled ? 'scale(1.15)' : 'scale(1)',
                    }}
                  />
                );
              })}
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="mb-4 text-center text-xs font-medium text-rose-300 drop-shadow-sm"
              >
                {errorMsg}
              </p>
            )}

            {/* Numeric Keypad */}
            <div className="mx-auto grid max-w-[280px] grid-cols-3 gap-3">
              {keys.map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleDigit(digit)}
                  className="flex h-14 items-center justify-center rounded-xl border border-white/20 bg-black/20 text-lg font-medium tabular-nums text-white backdrop-blur-[2px] transition hover:bg-white/20 active:scale-95 focus-visible:outline-2 focus-visible:outline-white"
                >
                  {digit}
                </button>
              ))}

              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear PIN"
                className="flex h-14 items-center justify-center gap-1 rounded-xl border border-white/20 bg-black/15 text-xs font-medium text-white/85 backdrop-blur-[2px] transition hover:bg-white/15 active:scale-95"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>

              <button
                type="button"
                onClick={() => handleDigit('0')}
                className="flex h-14 items-center justify-center rounded-xl border border-white/20 bg-black/20 text-lg font-medium tabular-nums text-white backdrop-blur-[2px] transition hover:bg-white/20 active:scale-95"
              >
                0
              </button>

              <button
                type="button"
                onClick={handleDelete}
                aria-label="Delete last digit"
                className="flex h-14 items-center justify-center gap-1 rounded-xl border border-white/20 bg-black/15 text-xs font-medium text-white/85 backdrop-blur-[2px] transition hover:bg-white/15 active:scale-95"
              >
                <Delete className="h-4 w-4" />
                <span>Del</span>
              </button>
            </div>
          </>
        ) : (
          <div className="mb-6">
            <label className="sr-only" htmlFor="secret-passphrase-input">
              Secret Passphrase
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60" />
              <input
                id="secret-passphrase-input"
                type="password"
                value={pin}
                onChange={(e) => {
                  setErrorMsg('');
                  setPin(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void handleUnlock();
                }}
                placeholder="Enter secret passphrase..."
                className="w-full rounded-xl border border-white/20 bg-white/10 py-3 pl-10 pr-4 text-sm text-white placeholder:text-white/50 focus:border-white/50 focus:outline-none"
              />
            </div>
            {errorMsg && (
              <p role="alert" className="mt-3 text-center text-xs font-medium text-rose-300">
                {errorMsg}
              </p>
            )}
          </div>
        )}

        <button
          type="button"
          disabled={checking}
          onClick={() => void handleUnlock()}
          className="mt-6 flex min-h-[48px] w-full items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-95 disabled:opacity-60"
          style={{
            backgroundColor: theme.primaryColor,
            borderRadius:
              theme.buttonStyle === 'pill'
                ? '9999px'
                : theme.buttonStyle === 'sharp'
                ? '4px'
                : theme.borderRadius,
          }}
        >
          <Unlock className="h-4 w-4" />
          <span>{checking ? 'Verifying...' : section.buttonText || 'Unlock Surprise'}</span>
        </button>
      </div>
    </section>
  );
};

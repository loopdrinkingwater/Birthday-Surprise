import React, { useState } from 'react';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { siteService } from '../../services/siteService';
import { AccessMethod, BuilderState, PublicAccessMode, SecurityMeta } from '../../types/builder';

interface SecurityPrivacyModuleProps {
  state: BuilderState;
  onUpdateSecurity: (patch: Partial<SecurityMeta>) => void;
  onNotify: (msg: string, type: 'success' | 'error') => void;
}

export const SecurityPrivacyModule: React.FC<SecurityPrivacyModuleProps> = ({
  state,
  onUpdateSecurity,
  onNotify,
}) => {
  const sec = state.securityMeta;
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [updatingPin, setUpdatingPin] = useState(false);

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.trim().length < 4) {
      onNotify('Secret PIN must be at least 4 characters.', 'error');
      return;
    }
    if (newPin !== confirmPin) {
      onNotify('PIN confirmation does not match.', 'error');
      return;
    }
    setUpdatingPin(true);
    const res = await siteService.updatePin(newPin);
    setUpdatingPin(false);
    if (res.error) {
      onNotify(res.error, 'error');
    } else {
      setNewPin('');
      setConfirmPin('');
      onNotify('Secret PIN updated securely.', 'success');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Password & Privacy Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Control stage 2 PIN protection, public access modes, and secret PIN updates without exposing credentials.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Access Policy */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-rose-600" />
            <h2 className="text-sm font-semibold text-slate-900">Access Controls</h2>
          </div>

          <div className="space-y-4">
            <label className="flex items-center justify-between rounded-lg border border-slate-200 p-3.5">
              <div>
                <p className="text-sm font-medium text-slate-900">Require Secret PIN Gate</p>
                <p className="text-xs text-slate-500">
                  Shows Stage 2 numeric keypad before revealing gifts and letters.
                </p>
              </div>
              <input
                type="checkbox"
                checked={sec.passwordProtectionEnabled}
                onChange={(e) =>
                  onUpdateSecurity({ passwordProtectionEnabled: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 text-rose-600"
              />
            </label>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Access Method
              </label>
              <select
                value={sec.accessMethod}
                onChange={(e) =>
                  onUpdateSecurity({ accessMethod: e.target.value as AccessMethod })
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
              >
                <option value="pin_keypad">Numeric PIN Keypad (Recommended)</option>
                <option value="passphrase">Text Passphrase Input</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Public Visibility
              </label>
              <select
                value={sec.publicAccessMode}
                onChange={(e) =>
                  onUpdateSecurity({ publicAccessMode: e.target.value as PublicAccessMode })
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
              >
                <option value="pin_protected">PIN Protected Public Experience</option>
                <option value="public">Open Public Experience</option>
                <option value="private_admin_only">Private (Admin Only)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Update Secret PIN */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-rose-600" />
            <h2 className="text-sm font-semibold text-slate-900">Change Secret PIN / Passcode</h2>
          </div>
          <p className="mb-4 text-xs leading-relaxed text-slate-500">
            Secret PINs are hashed on the server and never exposed in public frontend queries. Enter a new 6-digit PIN (or passphrase) below to update it.
          </p>

          <form onSubmit={(e) => void handleChangePin(e)} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700" htmlFor="new-pin">
                New Secret PIN
              </label>
              <input
                id="new-pin"
                type="password"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="Enter new PIN (min 4 characters)"
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700" htmlFor="confirm-pin">
                Confirm New PIN
              </label>
              <input
                id="confirm-pin"
                type="password"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value)}
                placeholder="Re-enter new PIN"
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={updatingPin}
              className="flex h-10 w-full items-center justify-center rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
            >
              {updatingPin ? 'Updating PIN...' : 'Update Secret PIN'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

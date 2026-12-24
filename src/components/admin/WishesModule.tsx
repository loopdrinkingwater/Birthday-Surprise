import React, { useState } from 'react';
import { RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { siteService } from '../../services/siteService';
import { BirthdayWish, BuilderState } from '../../types/builder';

interface WishesModuleProps {
  state: BuilderState;
  onUpdateWishes: (wishes: BirthdayWish[]) => void;
  onNotify: (msg: string, type: 'success' | 'error') => void;
}

export const WishesModule: React.FC<WishesModuleProps> = ({
  state,
  onUpdateWishes,
  onNotify,
}) => {
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleRefresh = async () => {
    setRefreshing(true);
    const res = await siteService.fetchBirthdayWishes();
    setRefreshing(false);
    if (res.error) {
      onNotify(res.error, 'error');
      return;
    }
    onUpdateWishes(res.wishes);
    onNotify('Refreshed birthday wishes.', 'success');
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    const res = await siteService.deleteBirthdayWish(id);
    setDeletingId(null);
    if (res.error) {
      onNotify(res.error, 'error');
      return;
    }
    onUpdateWishes(state.birthdayWishes.filter((w) => w.id !== id));
    onNotify('Wish deleted.', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Birthday Wishes</h1>
          <p className="mt-1 text-sm text-slate-500">
            Wishes written and submitted by {state.settings.nickname || state.settings.personFullName} after blowing out the birthday candles.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleRefresh()}
          disabled={refreshing}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Refreshing...' : 'Refresh Wishes'}</span>
        </button>
      </div>

      {state.birthdayWishes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Sparkles className="mx-auto mb-3 h-8 w-8 text-rose-400" />
          <p className="text-sm font-medium text-slate-800">No birthday wishes submitted yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Once all candles are blown out and a wish is sent on the live site, it will appear right here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {state.birthdayWishes.map((wish, idx) => (
            <div
              key={wish.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-rose-200"
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      {wish.senderName || state.settings.nickname || 'Birthday Girl'}
                      {idx === 0 && (
                        <span className="ml-2 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
                          Latest
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      {new Date(wish.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={deletingId === wish.id}
                  onClick={() => void handleDelete(wish.id)}
                  aria-label="Delete wish"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <p className="whitespace-pre-wrap rounded-lg bg-rose-50/50 px-4 py-3 text-sm leading-relaxed text-slate-800">
                {wish.wishText}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

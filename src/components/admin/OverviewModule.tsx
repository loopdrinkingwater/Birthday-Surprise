import React from 'react';
import {
  Clock,
  ExternalLink,
  Eye,
  FileText,
  Heart,
  Image as ImageIcon,
  Layers,
  Lock,
  Palette,
  Send,
} from 'lucide-react';
import { BuilderState } from '../../types/builder';
import { AdminModuleKey } from './AdminLayout';

interface OverviewModuleProps {
  state: BuilderState;
  onNavigate: (module: AdminModuleKey) => void;
  onOpenPreview: () => void;
  onOpenPublish: () => void;
}

export const OverviewModule: React.FC<OverviewModuleProps> = ({
  state,
  onNavigate,
  onOpenPreview,
  onOpenPublish,
}) => {
  const activeTheme =
    state.themes.find((t) => t.id === state.settings.defaultThemeId) || state.themes[0];

  const stats = [
    { label: 'Pages', value: state.pages.length, icon: FileText },
    { label: 'Sections', value: state.sections.length, icon: Layers },
    { label: 'Media Files', value: state.mediaLibrary.length, icon: ImageIcon },
    { label: 'Published Versions', value: state.publishedVersions.length, icon: Clock },
  ];

  return (
    <div className="space-y-8">
      {/* Status Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Recipient: {state.settings.personFullName} ({state.settings.nickname})
          </p>
          <h1 className="mt-1 text-xl font-semibold text-slate-900 sm:text-2xl">
            {state.settings.websiteTitle}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span>
              Status:{' '}
              <strong className={state.settings.isPublished ? 'text-emerald-700' : 'text-amber-700'}>
                {state.settings.maintenanceMode
                  ? 'Maintenance Mode'
                  : state.settings.isPublished
                  ? 'Published'
                  : 'Unpublished'}
              </strong>
            </span>
            <span>·</span>
            <span>Theme: {activeTheme?.name || 'Custom'}</span>
            <span>·</span>
            <span className="tabular-nums">
              Updated {new Date(state.settings.updatedAt).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open Live Site</span>
          </a>
          <button
            type="button"
            onClick={onOpenPreview}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Preview Draft</span>
          </button>
          <button
            type="button"
            onClick={onOpenPublish}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-rose-600 px-4 text-xs font-semibold text-white transition hover:bg-rose-700"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Publish Changes</span>
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
            >
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium">{item.label}</span>
                <Icon className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-base font-semibold text-slate-900">Quick Actions</h2>
          <p className="mt-1 text-xs text-slate-500">
            Jump straight to the most common customization workflows.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onNavigate('content')}
              className="flex items-start gap-3 rounded-lg border border-slate-200 p-3.5 text-left transition hover:border-rose-300 hover:bg-rose-50/40"
            >
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <p className="text-sm font-medium text-slate-900">Write Love Letter</p>
                <p className="text-xs text-slate-500">Add your personal birthday note</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('media')}
              className="flex items-start gap-3 rounded-lg border border-slate-200 p-3.5 text-left transition hover:border-rose-300 hover:bg-rose-50/40"
            >
              <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <p className="text-sm font-medium text-slate-900">Upload Memories</p>
                <p className="text-xs text-slate-500">Photos, videos & music tracks</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('themes')}
              className="flex items-start gap-3 rounded-lg border border-slate-200 p-3.5 text-left transition hover:border-rose-300 hover:bg-rose-50/40"
            >
              <Palette className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <p className="text-sm font-medium text-slate-900">Customize Theme</p>
                <p className="text-xs text-slate-500">Colors, fonts & visual mood</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('security')}
              className="flex items-start gap-3 rounded-lg border border-slate-200 p-3.5 text-left transition hover:border-rose-300 hover:bg-rose-50/40"
            >
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <p className="text-sm font-medium text-slate-900">Secret PIN & Access</p>
                <p className="text-xs text-slate-500">Manage stage 2 password gate</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('wishes')}
              className="flex items-start gap-3 rounded-lg border border-slate-200 p-3.5 text-left transition hover:border-rose-300 hover:bg-rose-50/40"
            >
              <Heart className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Birthday Wishes ({state.birthdayWishes.length})
                </p>
                <p className="text-xs text-slate-500">
                  {state.birthdayWishes[0]
                    ? `"${state.birthdayWishes[0].wishText.slice(0, 38)}${state.birthdayWishes[0].wishText.length > 38 ? '…' : ''}"`
                    : 'Read wishes submitted on the cake stage'}
                </p>
              </div>
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-base font-semibold text-slate-900">Recent Activity</h2>
          <p className="mt-1 text-xs text-slate-500">
            Latest draft saves, uploads, and publish events.
          </p>

          <div className="mt-4 divide-y divide-slate-100">
            {state.activityLogs.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">No activity recorded yet.</p>
            ) : (
              state.activityLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-800">
                      {log.action.replace(/_/g, ' ')}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">{log.actorEmail}</p>
                  </div>
                  <span className="shrink-0 tabular-nums text-[11px] text-slate-400">
                    {new Date(log.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

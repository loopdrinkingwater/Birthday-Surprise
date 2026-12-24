import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Eye,
  FileText,
  Globe,
  Heart,
  History,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Music,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Save,
  Send,
  Settings,
  Sparkles,
  Type,
  X,
} from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';
import { AdminUser } from '../../types/builder';

export type AdminModuleKey =
  | 'overview'
  | 'general'
  | 'themes'
  | 'sections'
  | 'content'
  | 'media'
  | 'wishes'
  | 'music'
  | 'animations'
  | 'security'
  | 'pages'
  | 'global';

interface AdminLayoutProps {
  activeModule: AdminModuleKey;
  onSelectModule: (mod: AdminModuleKey) => void;
  user: AdminUser;
  siteTitle: string;
  isPublished: boolean;
  hasUnsavedChanges: boolean;
  hasUnpublishedChanges: boolean;
  saving: boolean;
  publishing: boolean;
  onSaveDraft: () => void;
  onOpenPreview: () => void;
  onOpenPublish: () => void;
  onOpenVersions: () => void;
  onSignOut: () => void;
  wishCount?: number;
  children: React.ReactNode;
}

const NAV_ITEMS: { key: AdminModuleKey; label: string; icon: React.FC<{ className?: string }> }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'general', label: 'General Settings', icon: Settings },
  { key: 'themes', label: 'Themes', icon: Palette },
  { key: 'sections', label: 'Section Manager', icon: Layers },
  { key: 'content', label: 'Content Editor', icon: Type },
  { key: 'media', label: 'Media Library', icon: ImageIcon },
  { key: 'wishes', label: 'Birthday Wishes', icon: Heart },
  { key: 'music', label: 'Music & Sound', icon: Music },
  { key: 'animations', label: 'Animations', icon: Sparkles },
  { key: 'security', label: 'Password & Privacy', icon: Lock },
  { key: 'pages', label: 'Page Builder', icon: FileText },
  { key: 'global', label: 'Global & SEO', icon: Globe },
];

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  activeModule,
  onSelectModule,
  user,
  siteTitle,
  isPublished,
  hasUnsavedChanges,
  hasUnpublishedChanges,
  saving,
  publishing,
  onSaveDraft,
  onOpenPreview,
  onOpenPublish,
  onOpenVersions,
  onSignOut,
  wishCount = 0,
  children,
}) => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const activeLabel = NAV_ITEMS.find((n) => n.key === activeModule)?.label || 'Overview';

  const SidebarContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col bg-white text-slate-900">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
        {(!sidebarCollapsed || isMobile) && (
          <Link to="/" className="truncate text-sm font-semibold tracking-tight text-slate-900">
            Surprise Builder
          </Link>
        )}
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            aria-label="Close menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Dashboard sections">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeModule === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                onSelectModule(item.key);
                if (isMobile) setMobileDrawerOpen(false);
              }}
              className={`flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                active
                  ? 'bg-rose-50 text-rose-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
              title={sidebarCollapsed && !isMobile ? item.label : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {(!sidebarCollapsed || isMobile) && (
                <span className="flex flex-1 items-center justify-between gap-2 truncate">
                  <span className="truncate">{item.label}</span>
                  {item.key === 'wishes' && wishCount > 0 && (
                    <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-rose-700">
                      {wishCount}
                    </span>
                  )}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-3">
        {(!sidebarCollapsed || isMobile) && (
          <div className="mb-2 px-2">
            <p className="truncate text-xs font-medium text-slate-900">{user.fullName}</p>
            <p className="truncate text-[11px] text-slate-500">{user.email}</p>
          </div>
        )}
        <button
          type="button"
          onClick={onSignOut}
          className="flex min-h-[40px] w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-rose-700"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!sidebarCollapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-slate-200 bg-white transition-all duration-200 lg:block ${
          sidebarCollapsed ? 'w-[68px]' : 'w-[250px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{SidebarContent(false)}</div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative z-10 h-full w-[270px] max-w-[82vw] border-r border-slate-200 bg-white shadow-xl">
            {SidebarContent(true)}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Demo Mode Indicator */}
        {!isSupabaseConfigured && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 sm:px-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
              <span>
                <strong>Demo Mode:</strong> Supabase credentials are not configured. Edits save locally in this browser for preview only.
              </span>
            </div>
            <span className="text-[11px] font-medium text-amber-800">
              Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY to enable cloud sync
            </span>
          </div>
        )}

        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="hidden truncate sm:inline">{siteTitle}</span>
                <span className="hidden sm:inline">/</span>
                <span className="font-medium text-slate-900">{activeLabel}</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <span>{isPublished ? 'Published' : 'Unpublished'}</span>
                {hasUnsavedChanges && (
                  <>
                    <span>·</span>
                    <span className="font-medium text-amber-700">Unsaved edits</span>
                  </>
                )}
                {!hasUnsavedChanges && hasUnpublishedChanges && (
                  <>
                    <span>·</span>
                    <span className="font-medium text-rose-700">Draft ahead of live</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Desktop Action Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenVersions}
              className="hidden h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 sm:inline-flex whitespace-nowrap shrink-0"
            >
              <History className="h-3.5 w-3.5" />
              <span>Versions</span>
            </button>

            <button
              type="button"
              onClick={onOpenPreview}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Eye className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Preview</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={onSaveDraft}
              className="hidden h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-900 px-3.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50 sm:inline-flex whitespace-nowrap shrink-0"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving...' : 'Save Draft'}</span>
            </button>

            <button
              type="button"
              disabled={publishing}
              onClick={onOpenPublish}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{publishing ? 'Publishing...' : 'Publish'}</span>
            </button>
          </div>
        </header>

        {/* Main Workspace Viewport */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 sm:pb-10">
          {children}
        </main>

        {/* Mobile Sticky Action Bar (strictly <= 60px, well below 15% mobile height cap) */}
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-2 border-t border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur-md sm:hidden">
          <button
            type="button"
            onClick={onOpenVersions}
            className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700"
          >
            <History className="h-4 w-4" />
            <span>History</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={onSaveDraft}
            className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Draft'}</span>
          </button>
          <button
            type="button"
            disabled={publishing}
            onClick={onOpenPublish}
            className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>Publish</span>
          </button>
        </div>
      </div>
    </div>
  );
};

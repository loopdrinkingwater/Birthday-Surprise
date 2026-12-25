import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { authService } from '../services/authService';
import { siteService } from '../services/siteService';
import { AdminUser, BuilderState } from '../types/builder';
import { AdminLayout, AdminModuleKey } from '../components/admin/AdminLayout';
import { AnimationManagerModule } from '../components/admin/AnimationManagerModule';
import { ContentManagerModule } from '../components/admin/ContentManagerModule';
import { GeneralSettingsModule } from '../components/admin/GeneralSettingsModule';
import { GlobalSettingsModule } from '../components/admin/GlobalSettingsModule';
import { LivePreviewModal } from '../components/admin/LivePreviewModal';
import { MediaLibraryModule } from '../components/admin/MediaLibraryModule';
import { MusicManagerModule } from '../components/admin/MusicManagerModule';
import { OverviewModule } from '../components/admin/OverviewModule';
import { PageBuilderModule } from '../components/admin/PageBuilderModule';
import { PublishModal, VersionHistoryModal } from '../components/admin/PublishAndVersionsModal';
import { SectionManagerModule } from '../components/admin/SectionManagerModule';
import { SecurityPrivacyModule } from '../components/admin/SecurityPrivacyModule';
import { ThemeEditorModule } from '../components/admin/ThemeEditorModule';
import { WishesModule } from '../components/admin/WishesModule';

interface AdminDashboardProps {
  user: AdminUser;
  onSignedOut: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, onSignedOut }) => {
  const [state, setState] = useState<BuilderState | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [activeModule, setActiveModule] = useState<AdminModuleKey>('overview');
  const [selectedPageId, setSelectedPageId] = useState<string>('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const [showPreview, setShowPreview] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showVersionsModal, setShowVersionsModal] = useState(false);

  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const notify = (msg: string, type: 'success' | 'error') => {
    setToast({ msg, type });
    setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 4000);
  };

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const data = await siteService.fetchAdminBuilderState();
        if (!cancelled) {
          setState(data);
          setSelectedPageId(data.pages[0]?.id || '');
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Failed to load builder state.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const mutate = (updater: (prev: BuilderState) => BuilderState) => {
    setState((prev) => (prev ? updater(prev) : prev));
    setHasUnsavedChanges(true);
  };

  const handleSaveDraft = async () => {
    if (!state) return;
    setSaving(true);
    const res = await siteService.saveDraft(state, user.email);
    setSaving(false);
    if (res.error) {
      notify(res.error, 'error');
    } else {
      setState(res.state);
      setHasUnsavedChanges(false);
      notify('Draft saved.', 'success');
    }
  };

  const handlePublish = async (notes: string) => {
    if (!state) return;
    setPublishing(true);
    const res = await siteService.publishWebsite(state, notes, user.email);
    setPublishing(false);
    if (res.error) {
      notify(res.error, 'error');
    } else {
      setState(res.state);
      setHasUnsavedChanges(false);
      setShowPublishModal(false);
      notify('Website published successfully.', 'success');
    }
  };

  const handleUnpublish = async () => {
    if (!state) return;
    setPublishing(true);
    const res = await siteService.unpublishWebsite(state, user.email);
    setPublishing(false);
    if (res.error) {
      notify(res.error, 'error');
    } else {
      setState(res.state);
      setShowPublishModal(false);
      notify('Public website unpublished.', 'success');
    }
  };

  const handleRestoreVersion = async (version: BuilderState['publishedVersions'][number]) => {
    if (!state) return;
    setRestoring(true);
    const res = await siteService.restoreVersion(state, version, user.email);
    setRestoring(false);
    if (res.error) {
      notify(res.error, 'error');
    } else {
      setState(res.state);
      setHasUnsavedChanges(false);
      setShowVersionsModal(false);
      notify(
        `Version ${version.versionNumber} restored to Draft. Preview or Publish when ready.`,
        'success'
      );
    }
  };

  const handleSignOut = async () => {
    await authService.signOut();
    onSignedOut();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-600">
        <div className="flex items-center gap-3 text-sm">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-rose-600 border-t-transparent" />
          <span>Loading Builder Studio...</span>
        </div>
      </div>
    );
  }

  if (loadError || !state) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
        <h1 className="text-xl font-semibold text-slate-900">Unable to Load Dashboard</h1>
        <p className="mt-2 max-w-md text-sm text-slate-600">{loadError || 'Unknown error'}</p>
      </div>
    );
  }

  return (
    <>
      <AdminLayout
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        user={user}
        siteTitle={state.settings.websiteTitle}
        isPublished={state.settings.isPublished}
        hasUnsavedChanges={hasUnsavedChanges}
        hasUnpublishedChanges={state.settings.hasUnpublishedChanges}
        saving={saving}
        publishing={publishing}
        onSaveDraft={() => void handleSaveDraft()}
        onOpenPreview={() => setShowPreview(true)}
        onOpenPublish={() => setShowPublishModal(true)}
        onOpenVersions={() => setShowVersionsModal(true)}
        onSignOut={() => void handleSignOut()}
        wishCount={state.birthdayWishes.length}
      >
        {activeModule === 'overview' && (
          <OverviewModule
            state={state}
            onNavigate={setActiveModule}
            onOpenPreview={() => setShowPreview(true)}
            onOpenPublish={() => setShowPublishModal(true)}
          />
        )}

        {activeModule === 'general' && (
          <GeneralSettingsModule
            state={state}
            onUpdateSettings={(patch) =>
              mutate((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
            }
            onAddMedia={(item) =>
              mutate((prev) => ({ ...prev, mediaLibrary: [...prev.mediaLibrary, item] }))
            }
            onNotify={notify}
          />
        )}

        {activeModule === 'themes' && (
          <ThemeEditorModule
            state={state}
            onSelectDefaultTheme={(themeId) =>
              mutate((prev) => ({
                ...prev,
                settings: { ...prev.settings, defaultThemeId: themeId },
                themes: prev.themes.map((t) => ({ ...t, isActive: t.id === themeId })),
              }))
            }
            onUpdateTheme={(updated) =>
              mutate((prev) => ({
                ...prev,
                themes: prev.themes.map((t) => (t.id === updated.id ? updated : t)),
              }))
            }
            onCreateCustomTheme={(custom) => {
              mutate((prev) => ({
                ...prev,
                settings: { ...prev.settings, defaultThemeId: custom.id },
                themes: [...prev.themes.map((t) => ({ ...t, isActive: false })), custom],
              }));
              notify(`Created custom theme "${custom.name}".`, 'success');
            }}
            onAddMedia={(item) =>
              mutate((prev) => ({ ...prev, mediaLibrary: [...prev.mediaLibrary, item] }))
            }
            onNotify={notify}
          />
        )}

        {activeModule === 'sections' && (
          <SectionManagerModule
            state={state}
            selectedPageId={selectedPageId || state.pages[0]?.id || ''}
            onSelectPageId={setSelectedPageId}
            onUpdateSections={(sections) => mutate((prev) => ({ ...prev, sections }))}
            onAddMedia={(item) =>
              mutate((prev) => ({ ...prev, mediaLibrary: [...prev.mediaLibrary, item] }))
            }
            onNotify={notify}
          />
        )}

        {activeModule === 'content' && (
          <ContentManagerModule
            state={state}
            onUpdateSections={(sections) => mutate((prev) => ({ ...prev, sections }))}
            onUpdateMusic={(patch) =>
              mutate((prev) => ({ ...prev, music: { ...prev.music, ...patch } }))
            }
            onUpdateMediaItem={(item) =>
              mutate((prev) => ({
                ...prev,
                mediaLibrary: prev.mediaLibrary.map((m) => (m.id === item.id ? item : m)),
              }))
            }
            onAddMedia={(item) =>
              mutate((prev) => ({ ...prev, mediaLibrary: [...prev.mediaLibrary, item] }))
            }
            onNotify={notify}
          />
        )}

        {activeModule === 'media' && (
          <MediaLibraryModule
            state={state}
            onAddMedia={(item) =>
              mutate((prev) => ({ ...prev, mediaLibrary: [...prev.mediaLibrary, item] }))
            }
            onUpdateMedia={(item) =>
              mutate((prev) => ({
                ...prev,
                mediaLibrary: prev.mediaLibrary.map((m) => (m.id === item.id ? item : m)),
              }))
            }
            onReorderMedia={(items) => mutate((prev) => ({ ...prev, mediaLibrary: items }))}
            onDeleteMedia={(id) =>
              mutate((prev) => ({
                ...prev,
                mediaLibrary: prev.mediaLibrary.filter((m) => m.id !== id),
              }))
            }
            onNotify={notify}
          />
        )}

        {activeModule === 'wishes' && (
          <WishesModule
            state={state}
            onUpdateWishes={(wishes) =>
              setState((prev) => (prev ? { ...prev, birthdayWishes: wishes } : prev))
            }
            onNotify={notify}
          />
        )}

        {activeModule === 'music' && (
          <MusicManagerModule
            state={state}
            onUpdateMusic={(patch) =>
              mutate((prev) => ({ ...prev, music: { ...prev.music, ...patch } }))
            }
            onUpdateSections={(sections) => mutate((prev) => ({ ...prev, sections }))}
            onAddMedia={(item) =>
              mutate((prev) => ({ ...prev, mediaLibrary: [...prev.mediaLibrary, item] }))
            }
            onNotify={notify}
          />
        )}

        {activeModule === 'animations' && (
          <AnimationManagerModule
            state={state}
            onUpdateAnimation={(updated) =>
              mutate((prev) => ({
                ...prev,
                animations: prev.animations.map((a) => (a.id === updated.id ? updated : a)),
              }))
            }
          />
        )}

        {activeModule === 'security' && (
          <SecurityPrivacyModule
            state={state}
            onUpdateSecurity={(patch) =>
              mutate((prev) => ({
                ...prev,
                securityMeta: { ...prev.securityMeta, ...patch },
              }))
            }
            onNotify={notify}
          />
        )}

        {activeModule === 'pages' && (
          <PageBuilderModule
            state={state}
            onUpdatePages={(pages) => mutate((prev) => ({ ...prev, pages }))}
            onOpenPageSections={(pageId) => {
              setSelectedPageId(pageId);
              setActiveModule('sections');
            }}
            onAddMedia={(item) =>
              mutate((prev) => ({ ...prev, mediaLibrary: [...prev.mediaLibrary, item] }))
            }
            onNotify={notify}
          />
        )}

        {activeModule === 'global' && (
          <GlobalSettingsModule
            state={state}
            onUpdateSettings={(patch) =>
              mutate((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
            }
            onAddMedia={(item) =>
              mutate((prev) => ({ ...prev, mediaLibrary: [...prev.mediaLibrary, item] }))
            }
            onNotify={notify}
          />
        )}
      </AdminLayout>

      {showPreview && (
        <LivePreviewModal state={state} onClose={() => setShowPreview(false)} />
      )}

      {showPublishModal && (
        <PublishModal
          state={state}
          publishing={publishing}
          onPublish={handlePublish}
          onUnpublish={handleUnpublish}
          onClose={() => setShowPublishModal(false)}
        />
      )}

      {showVersionsModal && (
        <VersionHistoryModal
          versions={state.publishedVersions}
          restoring={restoring}
          onRestore={handleRestoreVersion}
          onClose={() => setShowVersionsModal(false)}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed right-4 top-20 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium shadow-lg ${
            toast.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}
    </>
  );
};

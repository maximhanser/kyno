'use client';

import React from 'react';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, StatusBadge, ProgressBar } from '@/components/ui';
import { DossierFormFields, DossierFormFieldsHandle } from '@/components/dossier-form-fields';
import { DocumentUpload } from '@/components/document-upload';
import { DossierSummary } from '@/components/dossier-summary';

interface DossierOverview {
  dossier: {
    id: string;
    name: string;
    status: 'draft' | 'incomplete' | 'to_review' | 'ready';
    clientType: 'individual' | 'company';
    completeness: number;
    updatedAt: string;
  };
  stats: {
    documentCount: number;
    issueCount: number;
    errorCount: number;
    warningCount: number;
    completedRequired: number;
    requiredFields: number;
  };
  inconsistencies: Array<{
    id: string;
    severity: 'info' | 'warning' | 'error';
    message: string;
    fieldName: string | null;
  }>;
}

export default function DossierDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const formRef = React.useRef<DossierFormFieldsHandle>(null);
  const pendingScrollRestoreRef = React.useRef<number | null>(null);
  const tabContentRef = React.useRef<HTMLDivElement | null>(null);
  const [dossierId, setDossierId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [activeTab, setActiveTab] = useState<'data' | 'documents' | 'summary'>('data');
  const [overview, setOverview] = useState<DossierOverview | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [focusFieldName, setFocusFieldName] = useState<string | null>(null);
  const [stableTabMinHeight, setStableTabMinHeight] = useState(0);
  const [isPriorityOpen, setIsPriorityOpen] = useState(false);

  React.useEffect(() => {
    params.then(p => setDossierId(p.id));
  }, [params]);

  React.useEffect(() => {
    if (!dossierId) return;

    const fetchOverview = async () => {
      try {
        const res = await fetch(`/api/dossiers/${dossierId}`);
        const data = await res.json();
        setOverview(data);
      } catch (error) {
        console.error('Failed to fetch dossier overview:', error);
      } finally {
        setLoadingOverview(false);
      }
    };

    fetchOverview();
  }, [dossierId, refreshKey]);

  const handleDataUpdate = () => {
    setRefreshKey(prev => prev + 1);
  };

  const changeTab = React.useCallback((nextTab: 'data' | 'documents' | 'summary') => {
    pendingScrollRestoreRef.current = window.scrollY;
    setActiveTab(nextTab);
  }, []);

  React.useLayoutEffect(() => {
    if (pendingScrollRestoreRef.current === null) return;

    const scrollY = pendingScrollRestoreRef.current;
    pendingScrollRestoreRef.current = null;

    // Apply immediately before paint, then re-apply once content settles.
    window.scrollTo({ top: scrollY, left: 0 });

    window.requestAnimationFrame(() => {
      window.scrollTo({ top: scrollY, left: 0 });

      window.requestAnimationFrame(() => {
        window.scrollTo({ top: scrollY, left: 0 });
      });
    });
  }, [activeTab]);

  React.useEffect(() => {
    const node = tabContentRef.current;
    if (!node) return;

    const updateHeight = () => {
      const height = Math.ceil(node.getBoundingClientRect().height);
      if (height > 0) {
        setStableTabMinHeight(prev => (height > prev ? height : prev));
      }
    };

    updateHeight();

    const observer = new ResizeObserver(() => {
      updateHeight();
    });

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [activeTab]);

  const handleStartEditing = () => {
    if (activeTab !== 'data') {
      changeTab('data');
    }
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!isEditing || !hasChanges || activeTab !== 'data') return;

    setIsSaving(true);
    const saved = await formRef.current?.save();
    setIsSaving(false);

    if (saved) {
      setIsEditing(false);
      setHasChanges(false);
    }
  };

  const handleDelete = async () => {
    if (!dossierId || isDeleting) return;

    const confirmed = window.confirm('Supprimer ce dossier ? Cette action est definitive.');
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/dossiers/${dossierId}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        throw new Error('Failed to delete dossier');
      }

      router.push('/dashboard');
    } catch (error) {
      console.error('Failed to delete dossier:', error);
      alert('Erreur lors de la suppression du dossier');
      setIsDeleting(false);
    }
  };

  const handleIssueAction = (fieldName: string | null) => {
    if (!fieldName) {
      changeTab('summary');
      return;
    }

    changeTab('data');
    setIsEditing(true);
    setFocusFieldName(fieldName);
  };

  const tabs = [
    { id: 'data', label: 'Informations', description: 'Profil client et donnees KYC' },
    { id: 'documents', label: 'Documents', description: 'Pieces justificatives et preuves' },
    { id: 'summary', label: 'Controle', description: 'Anomalies et etat de completion' },
  ] as const;

  const activeTabIndex = tabs.findIndex(tab => tab.id === activeTab);

  const goToPreviousTab = () => {
    const previousIndex = activeTabIndex <= 0 ? 0 : activeTabIndex - 1;
    changeTab(tabs[previousIndex].id);
  };

  const goToNextTab = () => {
    const nextIndex = activeTabIndex >= tabs.length - 1 ? tabs.length - 1 : activeTabIndex + 1;
    changeTab(tabs[nextIndex].id);
  };

  const currentProgress = overview?.dossier.completeness ?? 0;
  const statusLabel = overview?.dossier.status ?? 'draft';
  const actionableIssues = (overview?.inconsistencies || []).filter(issue => issue.severity !== 'info');

  if (!dossierId) {
    return <div>Chargement...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/20"
            >
              Retour a l&apos;accueil
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleStartEditing}
                className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                  isEditing
                    ? 'border-emerald-300 bg-emerald-500/25 text-emerald-100 shadow-[0_0_0_1px_rgba(110,231,183,0.45)]'
                    : 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {isEditing ? 'Edition active' : 'Editer'}
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={!isEditing || !hasChanges || activeTab !== 'data' || isSaving}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  !isEditing || !hasChanges || activeTab !== 'data' || isSaving
                    ? 'cursor-not-allowed bg-slate-400/50 text-slate-100'
                    : 'bg-emerald-500 text-white hover:bg-emerald-600'
                }`}
              >
                {isSaving ? 'Enregistrement...' : 'Enregistrer'}
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isDeleting
                    ? 'cursor-not-allowed bg-rose-300 text-rose-100'
                    : 'bg-rose-500 text-white hover:bg-rose-600'
                }`}
              >
                {isDeleting ? 'Suppression...' : 'Supprimer'}
              </button>
            </div>
          </div>

          <p className="text-sm text-blue-100">
            {loadingOverview
              ? 'Analyse du dossier en cours...'
              : overview?.dossier.updatedAt
                ? `Derniere mise a jour: ${new Date(overview.dossier.updatedAt).toLocaleString('fr-FR')}`
                : 'Derniere mise a jour: indisponible'}
          </p>

          <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-blue-200">Cockpit dossier</p>
              <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-4xl">
                {overview?.dossier.name || 'Dossier client'}
              </h1>
              <p className="mt-2 text-sm text-blue-100">
                {overview?.dossier.clientType === 'company' ? 'Entreprise' : 'Particulier'} • Parcours de saisie, verification et finalisation
              </p>
            </div>

            <div className="flex items-center gap-3">
              <StatusBadge status={statusLabel} />
              <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur-sm">
                <p className="text-xs text-blue-100">Progression</p>
                <p className="text-2xl font-semibold text-white">{currentProgress}%</p>
              </div>
            </div>
          </div>

          <div className="mt-5 max-w-2xl">
            <ProgressBar progress={currentProgress} />
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[280px,1fr] lg:px-8">
        <aside className="space-y-4 lg:self-start">
          <Card className="overflow-hidden border-slate-200 p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Navigation dossier</h2>
            <div className="mt-4 space-y-2">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => changeTab(tab.id)}
                  className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                    activeTab === tab.id
                      ? 'border-blue-600 bg-blue-50 text-blue-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <p className="text-sm font-semibold">{tab.label}</p>
                  <p className="mt-1 text-xs opacity-80">{tab.description}</p>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Indicateurs</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Documents</p>
                <p className="text-xl font-semibold text-slate-900">{overview?.stats.documentCount ?? '-'}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Alertes</p>
                <p className="text-xl font-semibold text-slate-900">{overview?.stats.issueCount ?? '-'}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Erreurs</p>
                <p className="text-xl font-semibold text-red-700">{overview?.stats.errorCount ?? '-'}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Obligatoires</p>
                <p className="text-xl font-semibold text-slate-900">
                  {overview?.stats.completedRequired ?? '-'}
                  {!loadingOverview && overview?.stats.requiredFields ? `/${overview.stats.requiredFields}` : ''}
                </p>
              </div>
            </div>
          </Card>
        </aside>

        <section className="space-y-6">
          {actionableIssues.length > 0 && (
            <Card className="border-amber-300 bg-amber-50 p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <h2 className="text-lg font-semibold text-slate-900">Corrections prioritaires</h2>
                  <span className="rounded-full border border-amber-300 bg-gradient-to-r from-amber-200 to-rose-200 px-3 py-1 text-xs font-semibold text-rose-900">
                    {actionableIssues.length} modif{actionableIssues.length > 1 ? 's' : ''}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPriorityOpen(prev => !prev)}
                  className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-amber-100"
                >
                  {isPriorityOpen ? 'Masquer' : 'Afficher'}
                </button>
              </div>

              {isPriorityOpen && (
                <div className="mt-3 space-y-2">
                  {actionableIssues.slice(0, 6).map(issue => (
                    <div key={issue.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-white p-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-900">{issue.message}</p>
                        {issue.fieldName && (
                          <p className="text-xs text-slate-600">Champ concerne: {issue.fieldName}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleIssueAction(issue.fieldName)}
                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700"
                      >
                        Corriger
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          <Card className="p-5">
            <h2 className="text-lg font-semibold text-slate-900">Parcours de finalisation</h2>
            <p className="mt-1 text-sm text-slate-600">
              Avancez etape par etape: saisie des donnees, ajout des justificatifs, puis validation de coherence.
            </p>
            <div className="mt-5 flex min-w-0 items-center justify-center gap-3">
              {tabs.map((tab, index) => {
                const isCurrent = activeTab === tab.id;

                if (!isCurrent) {
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => changeTab(tab.id)}
                      aria-label={`Aller a l'etape ${index + 1}: ${tab.label}`}
                      className="h-3.5 w-3.5 shrink-0 rounded-full bg-slate-300 transition hover:scale-110 hover:bg-slate-500"
                    />
                  );
                }

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => changeTab(tab.id)}
                    className="min-w-0 max-w-md flex-1 rounded-xl border border-blue-600 bg-blue-50 p-4 text-left transition"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Etape {index + 1}</p>
                    <p className="mt-2 font-semibold text-slate-900">{tab.label}</p>
                    <p className="mt-1 text-xs text-slate-600">{tab.description}</p>
                  </button>
                );
              })}
            </div>

          </Card>

          <div
            key={refreshKey}
            ref={tabContentRef}
            style={stableTabMinHeight > 0 ? { minHeight: `${stableTabMinHeight}px` } : undefined}
          >
            <div className={activeTab === 'data' ? 'block' : 'hidden'}>
              <DossierFormFields
                ref={formRef}
                dossierId={dossierId}
                onDataUpdate={handleDataUpdate}
                isEditable={isEditing}
                onDirtyChange={setHasChanges}
                onSavingChange={setIsSaving}
                focusFieldName={focusFieldName}
                onFieldFocused={() => setFocusFieldName(null)}
              />
            </div>

            <div className={activeTab === 'documents' ? 'block' : 'hidden'}>
              <DocumentUpload
                dossierId={dossierId}
                onUploadSuccess={handleDataUpdate}
              />
            </div>

            <div className={activeTab === 'summary' ? 'block' : 'hidden'}>
              <DossierSummary dossierId={dossierId} />
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={goToPreviousTab}
              disabled={activeTabIndex === 0}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                activeTabIndex === 0
                  ? 'cursor-not-allowed bg-slate-300 text-slate-500'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              Retour
            </button>

            <button
              type="button"
              onClick={goToNextTab}
              disabled={activeTabIndex === tabs.length - 1}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                activeTabIndex === tabs.length - 1
                  ? 'cursor-not-allowed bg-slate-300 text-slate-500'
                  : 'bg-sky-400 text-slate-950 hover:bg-sky-300'
              }`}
            >
              Continuer
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Card, StatusBadge } from '@/components/ui';

interface Dossier {
  id: string;
  name: string;
  displayName: string;
  searchIndex: string;
  status: 'draft' | 'incomplete' | 'to_review' | 'ready';
  completeness: number;
  clientType: 'individual' | 'company';
  updatedAt: string;
}

interface DossierListStats {
  total: number;
  ready: number;
  toReview: number;
}

interface DossierListProps {
  onStatsChange?: (stats: DossierListStats) => void;
}

export function DossierList({ onStatsChange }: DossierListProps) {
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const filterPopoverRef = useRef<HTMLDivElement | null>(null);
  const [clientTypeFilters, setClientTypeFilters] = useState({
    individual: false,
    company: false,
  });
  const [completionFilters, setCompletionFilters] = useState({
    complete: false,
    incomplete: false,
  });

  useEffect(() => {
    const fetchDossiers = async () => {
      try {
        const res = await fetch('/api/dossiers');
        const data = await res.json();
        setDossiers(data);
      } catch (error) {
        console.error('Failed to fetch dossiers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDossiers();
  }, []);

  useEffect(() => {
    if (!showFilters) return;

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!filterPopoverRef.current || !target) return;

      if (!filterPopoverRef.current.contains(target)) {
        setShowFilters(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [showFilters]);

  const normalizedQuery = useMemo(() => normalizeSearchText(searchQuery), [searchQuery]);

  const filteredDossiers = useMemo(() => {
    return dossiers.filter((dossier) => {
      const hasClientTypeSelection = clientTypeFilters.individual || clientTypeFilters.company;
      const matchesClientType = !hasClientTypeSelection
        || (dossier.clientType === 'individual' && clientTypeFilters.individual)
        || (dossier.clientType === 'company' && clientTypeFilters.company);

      const isComplete = dossier.completeness >= 100 || dossier.status === 'ready';
      const hasCompletionSelection = completionFilters.complete || completionFilters.incomplete;
      const matchesCompletion = !hasCompletionSelection
        || (isComplete && completionFilters.complete)
        || (!isComplete && completionFilters.incomplete);

      const matchesSearch = !normalizedQuery || dossier.searchIndex.includes(normalizedQuery);

      return matchesClientType && matchesCompletion && matchesSearch;
    });
  }, [dossiers, clientTypeFilters, completionFilters, normalizedQuery]);

  const listStats = useMemo(() => {
    const ready = filteredDossiers.filter(dossier => dossier.status === 'ready').length;
    const toReview = filteredDossiers.filter(
      dossier => dossier.status === 'to_review' || dossier.status === 'incomplete'
    ).length;

    return {
      total: filteredDossiers.length,
      ready,
      toReview,
    };
  }, [filteredDossiers]);

  useEffect(() => {
    onStatsChange?.(listStats);
  }, [listStats, onStatsChange]);

  const clearFilters = () => {
    setClientTypeFilters({ individual: false, company: false });
    setCompletionFilters({ complete: false, incomplete: false });
  };

  if (loading) {
    return <div className="text-center py-8">Chargement...</div>;
  }

  if (dossiers.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">Aucun dossier pour l&apos;instant</p>
        <Link
          href="/dossier/create"
          className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700"
        >
          Creer le premier dossier
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <label htmlFor="dashboard-search" className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Recherche dossier
        </label>
        <input
          id="dashboard-search"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Nom PP/PM, adresse postale, telephone"
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
        />
      </div>

      <h2 className="text-xl font-semibold">Dossiers recents</h2>

      <div ref={filterPopoverRef} className="relative flex justify-end">
        <button
          type="button"
          onClick={() => setShowFilters(prev => !prev)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100"
        >
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M3 5h18M6 12h12M10 19h4" />
          </svg>
          Filtres
        </button>

        {showFilters && (
          <div className="absolute right-0 top-10 z-20 w-72 rounded-xl border border-slate-300 bg-white p-4 shadow-lg">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Filtres</p>
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Clear
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Type client</p>
                <div className="mt-2 space-y-2">
                  <label className="flex items-center gap-2 text-sm text-slate-800">
                    <input
                      type="checkbox"
                      checked={clientTypeFilters.individual}
                      onChange={() => setClientTypeFilters(prev => ({ ...prev, individual: !prev.individual }))}
                    />
                    PP
                  </label>
                  <label className="flex items-center gap-2 text-sm text-slate-800">
                    <input
                      type="checkbox"
                      checked={clientTypeFilters.company}
                      onChange={() => setClientTypeFilters(prev => ({ ...prev, company: !prev.company }))}
                    />
                    PM
                  </label>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Etat du dossier</p>
                <div className="mt-2 space-y-2">
                  <label className="flex items-center gap-2 text-sm text-slate-800">
                    <input
                      type="checkbox"
                      checked={completionFilters.complete}
                      onChange={() => setCompletionFilters(prev => ({ ...prev, complete: !prev.complete }))}
                    />
                    Complet
                  </label>
                  <label className="flex items-center gap-2 text-sm text-slate-800">
                    <input
                      type="checkbox"
                      checked={completionFilters.incomplete}
                      onChange={() => setCompletionFilters(prev => ({ ...prev, incomplete: !prev.incomplete }))}
                    />
                    Incomplet
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {filteredDossiers.length === 0 && (
        <div className="rounded-xl border border-slate-300 bg-slate-50 p-6 text-center">
          <p className="text-sm font-medium text-slate-700">Aucun dossier ne correspond a votre recherche ou aux filtres selectionnes.</p>
        </div>
      )}

      {filteredDossiers.map((dossier) => (
        <Link key={dossier.id} href={`/dossier/${dossier.id}`}>
          <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-center justify-between mb-3">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{dossier.displayName || dossier.name}</h3>
                <p className="text-sm text-gray-500">
                  {dossier.clientType === 'individual' ? 'Particulier' : 'Entreprise'}
                </p>
              </div>
              <StatusBadge status={dossier.status} />
            </div>
            <div className="space-y-2">
              <div className="w-full rounded-full bg-blue-600 h-2">
                <div
                  className="h-2 rounded-full bg-gray-200 transition-all duration-300"
                  style={{ width: `${dossier.completeness}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>Complétude: {dossier.completeness}%</span>
                <span>{new Date(dossier.updatedAt).toLocaleDateString('fr-FR')}</span>
              </div>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
}

function normalizeSearchText(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

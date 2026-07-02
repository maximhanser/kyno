'use client';

import { useEffect, useState } from 'react';
import { Card, ProgressBar } from '@/components/ui';

interface Inconsistency {
  id: string;
  type: 'missing_field' | 'invalid_value' | 'data_conflict';
  severity: 'info' | 'warning' | 'error';
  message: string;
  fieldName: string | null;
}

interface Stats {
  totalFields: number;
  completedFields: number;
  requiredFields: number;
  completedRequired: number;
  documentCount: number;
  issueCount: number;
  errorCount: number;
  warningCount: number;
}

export function DossierSummary({ dossierId }: { dossierId: string }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [inconsistencies, setInconsistencies] = useState<Inconsistency[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSummary();
  }, [dossierId]);

  const fetchSummary = async () => {
    try {
      const res = await fetch(`/api/dossiers/${dossierId}`);
      const data = await res.json();
      setStats(data.stats);
      setInconsistencies(data.inconsistencies);
    } catch (error) {
      console.error('Failed to fetch summary:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return <div className="text-center py-4">Chargement...</div>;
  }

  const completionPercent = Math.round((stats.completedRequired / stats.requiredFields) * 100);

  const severityIcons = {
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️',
  };

  const severityColors = {
    error: 'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  };

  return (
    <div className="space-y-4">
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Résumé du dossier</h2>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">Champs complétés</span>
              <span className="text-sm font-semibold text-gray-900">{completionPercent}%</span>
            </div>
            <ProgressBar progress={completionPercent} />
            <p className="text-xs text-gray-500 mt-1">
              {stats.completedRequired} / {stats.requiredFields} champs obligatoires
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500">Champs remplis</p>
              <p className="text-xl font-semibold text-gray-900">{stats.completedFields}/{stats.totalFields}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500">Documents</p>
              <p className="text-xl font-semibold text-gray-900">{stats.documentCount}</p>
            </div>
          </div>
        </div>
      </Card>

      {inconsistencies.length > 0 && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">
            Points à vérifier ({stats.errorCount} erreur{stats.errorCount > 1 ? 's' : ''}, {stats.warningCount} avertissement{stats.warningCount > 1 ? 's' : ''})
          </h2>

          <div className="space-y-2">
            {inconsistencies.map(issue => (
              <div
                key={issue.id}
                className={`p-3 border rounded-lg ${severityColors[issue.severity]}`}
              >
                <div className="flex items-start gap-2">
                  <span className="text-lg mt-0.5">{severityIcons[issue.severity]}</span>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{issue.message}</p>
                    {issue.fieldName && (
                      <p className="text-xs opacity-75 mt-0.5">Champ: {issue.fieldName}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {inconsistencies.length === 0 && (
        <Card className="p-6 border-green-200 bg-green-50">
          <p className="text-green-800 font-medium">✓ Aucun problème détecté</p>
        </Card>
      )}
    </div>
  );
}

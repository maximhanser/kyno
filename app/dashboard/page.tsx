"use client";

import { useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui';
import { DossierList } from '@/components/dossier-list';

export default function DashboardPage() {
  const [stats, setStats] = useState({ total: 0, ready: 0, toReview: 0 });

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Kyno</h1>
              <p className="text-sm text-gray-500 mt-1">Moteur d&apos;onboarding bancaire et compliance</p>
            </div>
            <Link
              href="/dossier/create"
              className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700"
            >
              + Nouveau dossier
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card className="p-4">
            <p className="text-sm text-gray-500 mb-1">Mes dossiers</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </Card>
          <Card className="p-4">
            <p className="text-sm text-gray-500 mb-1">Prêts</p>
            <p className="text-2xl font-bold text-green-600">{stats.ready}</p>
          </Card>
          <Card className="p-4">
            <p className="text-sm text-gray-500 mb-1">À revoir</p>
            <p className="text-2xl font-bold text-orange-600">{stats.toReview}</p>
          </Card>
        </div>

        <Card className="p-6">
          <DossierList onStatsChange={setStats} />
        </Card>
      </main>
    </div>
  );
}

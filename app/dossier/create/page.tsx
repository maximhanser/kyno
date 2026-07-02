import Link from 'next/link';
import { CreateDossierForm } from '@/components/create-dossier-form';

export default function CreateDossierPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-blue-600 hover:text-blue-800">
              ← Retour a l&apos;accueil
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">Créer un dossier</h1>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <CreateDossierForm />
      </main>
    </div>
  );
}

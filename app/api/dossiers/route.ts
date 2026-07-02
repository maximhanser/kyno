import { createDossier, getDossiersForDashboard, validateDossier } from '@/lib/dossier-service';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    const dossiers = getDossiersForDashboard();
    return NextResponse.json(dossiers);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch dossiers' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { clientType } = await request.json();

    if (!['individual', 'company'].includes(clientType)) {
      return NextResponse.json({ error: 'Invalid client type' }, { status: 400 });
    }

    const dossier = createDossier(clientType as 'individual' | 'company');
    validateDossier(dossier.id);

    return NextResponse.json(dossier, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create dossier' }, { status: 500 });
  }
}

import { deleteDossier, getDossier, validateDossier, updateClientData, updateDossier, getDossierSummary } from '@/lib/dossier-service';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: dossierId } = await params;
    const summary = getDossierSummary(dossierId);

    if (!summary) {
      return NextResponse.json({ error: 'Dossier not found' }, { status: 404 });
    }

    return NextResponse.json(summary);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch dossier' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: dossierId } = await params;
    const body = await request.json();

    const dossier = getDossier(dossierId);
    if (!dossier) {
      return NextResponse.json({ error: 'Dossier not found' }, { status: 404 });
    }

    // Update dossier name or description
    if (body.name || body.description) {
      updateDossier(dossierId, {
        name: body.name || dossier.name,
        description: body.description || dossier.description,
      });
    }

    // Update client data fields
    if (body.data) {
      for (const [fieldName, fieldValue] of Object.entries(body.data)) {
        updateClientData(dossierId, fieldName, fieldValue as string);
      }
    }

    // Re-validate
    validateDossier(dossierId);

    const updated = getDossierSummary(dossierId);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Failed to update dossier' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: dossierId } = await params;
    const dossier = getDossier(dossierId);

    if (!dossier) {
      return NextResponse.json({ error: 'Dossier not found' }, { status: 404 });
    }

    deleteDossier(dossierId);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete dossier' }, { status: 500 });
  }
}

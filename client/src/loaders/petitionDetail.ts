import { type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { getIssue, getPetition, signPetition } from '../data/api';
import { getNeighbor, saveNeighbor } from '../data/neighbor';
import type { ErrorKey } from '../i18n/translations';

export async function loader({ params }: LoaderFunctionArgs) {
  const petition = await getPetition(params.petitionId ?? '');

  return {
    petition,
    issue: petition.issueId ? await getIssue(petition.issueId) : undefined,
    hasSigned: petition.signatures.some((s) => s.neighborId === getNeighbor().id),
  };
}

export async function action({ request, params }: ActionFunctionArgs) {
  const formData = await request.formData();
  const name = String(formData.get('name') ?? '').trim();
  const agree = formData.get('agree') === 'on';

  if (name.length < 2) return { error: 'name' as ErrorKey };
  if (!agree) return { error: 'agree' as ErrorKey };

  saveNeighbor({ name });
  await signPetition(params.petitionId ?? '', name);
  return { ok: true };
}

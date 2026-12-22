import { redirect, type ActionFunctionArgs } from 'react-router';
import { createIssue, getIssues, ValidationError } from '../data/api';
import { CATEGORY_KEYS } from '../data/constants';
import { saveNeighbor } from '../data/neighbor';
import type { ErrorKey } from '../i18n/translations';
import type { Category, Severity } from '../types';

export type Field = 'title' | 'description' | 'category' | 'neighborhood' | 'address' | 'location' | 'author' | 'form';

/** The action returns error KEYS (not texts) so the page can show them in the selected language. */
export type FieldErrors = Partial<Record<Field, ErrorKey>>;

/** Existing reports, so the form can warn about similar ones. Without them the form still works. */
export async function loader() {
  return { issues: await getIssues().catch(() => []) };
}

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const get = (name: string) => String(formData.get(name) ?? '').trim();

  const values = {
    title: get('title'),
    description: get('description'),
    category: get('category') as Category,
    severity: (get('severity') || 'medium') as Severity,
    neighborhood: get('neighborhood'),
    address: get('address'),
    author: get('author'),
    photo: get('photo') || undefined,
    // the spot clicked on the map (hidden fields filled by <LocationPicker>)
    lat: Number(get('lat')),
    lng: Number(get('lng')),
  };

  // validate in the browser first (the server validates again)
  const errors: FieldErrors = {};
  if (values.title.length < 8) errors.title = 'titleShort';
  if (values.description.length < 20) errors.description = 'descShort';
  if (!CATEGORY_KEYS.includes(values.category)) errors.category = 'category';
  if (!values.neighborhood) errors.neighborhood = 'neighborhood';
  if (values.address.length < 3) errors.address = 'address';
  if (!get('lat') || !get('lng')) errors.location = 'location';

  if (Object.keys(errors).length > 0) return { errors };

  // remember the city (and the name, if one was given – an empty name means an anonymous report)
  saveNeighbor(values.author ? { name: values.author, neighborhood: values.neighborhood } : { neighborhood: values.neighborhood });
  try {
    const issue = await createIssue(values);
    return redirect(`/issues/${issue.id}?new=1`);
  } catch (error) {
    if (error instanceof ValidationError) {
      return { errors: (error.errors.location ? { location: 'location' } : { form: 'server' }) as FieldErrors };
    }
    throw error;
  }
}

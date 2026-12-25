import { redirect, type ActionFunctionArgs } from 'react-router';
import { loginOfficial, MessageError, UnauthorizedError } from '../data/api';
import { enterAsCitizen, enterAsOfficial } from '../data/session';

/** Both buttons post to this action. `role` tells which one was pressed. */
export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();

  // the page from a shared link; only addresses inside our app ("//other.com" would leave it)
  const next = new URL(request.url).searchParams.get('next') ?? '';
  const target = next.startsWith('/') && !next.startsWith('//') ? next : null; 

  if (formData.get('role') === 'citizen') {
    enterAsCitizen();
    return redirect(target ?? '/');
  }

  try {
    const { token } = await loginOfficial(String(formData.get('password') ?? ''));
    enterAsOfficial(token);
    return redirect(target ?? '/official');
  } catch (error) {
      if (error instanceof UnauthorizedError) return { error: 'wrongPassword' } as const;
      if (error instanceof MessageError && error.key === 'tooMany') return { error: 'tooMany' } as const;
      return { error: 'serverDown' } as const;
  }
}

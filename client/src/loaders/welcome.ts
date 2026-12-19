import { redirect, type ActionFunctionArgs } from 'react-router';
import { loginOfficial, UnauthorizedError } from '../data/api';
import { enterAsCitizen, enterAsOfficial } from '../data/session';

/** Both buttons post to this action. `role` tells which one was pressed. */
export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();

  if (formData.get('role') === 'citizen') {
    enterAsCitizen();
    return redirect('/');
  }

  try {
    const { token } = await loginOfficial(String(formData.get('password') ?? ''));
    enterAsOfficial(token);
    return redirect('/official');
  } catch (error) {
    return { error: error instanceof UnauthorizedError ? 'wrongPassword' : 'serverDown' } as const;
  }
}

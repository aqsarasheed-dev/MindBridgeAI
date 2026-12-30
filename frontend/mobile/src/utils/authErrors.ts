export function getAuthErrorMessage(error: unknown): string {
  const authError = error as {
    code?: string;
    name?: string;
    status?: number;
  } | null;

  switch (authError?.code) {
    case 'invalid_credentials':
      return 'Incorrect email or password.';

    case 'email_not_confirmed':
      return 'Please verify your email before signing in.';

    case 'user_already_exists':
    case 'email_exists':
      return 'Unable to create an account. Try signing in or resetting your password.';

    case 'weak_password':
      return 'Please choose a stronger password.';

    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Too many attempts. Please try again later.';

    case 'signup_disabled':
      return 'Registration is currently unavailable.';
  }

  if (authError?.status === 429) {
    return 'Too many attempts. Please try again later.';
  }

  if (
    authError?.name === 'AuthRetryableFetchError' ||
    error instanceof TypeError
  ) {
    return 'Unable to connect. Check your internet and try again.';
  }

  return 'Something went wrong. Please try again.';
}
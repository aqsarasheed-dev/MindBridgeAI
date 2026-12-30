export const validateName = (name: string): string => {
  if (!name.trim()) {
    return 'Full name is required.';
  }

  if (name.trim().length < 2) {
    return 'Please enter your full name.';
  }

  if (name.trim().length > 100) {
    return 'Name is too long.';
  }

  return '';
};

export const validateEmail = (email: string): string => {
  if (!email.trim()) {
    return 'Email address is required.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email.trim())) {
    return 'Please enter a valid email address.';
  }

  return '';
};

export function validatePassword(
  password: string
): string {
  if (!password) {
    return 'Password is required.';
  }

  if (password.length < 8) {
    return 'Password must contain at least 8 characters.';
  }

  if (!/[A-Z]/.test(password)) {
    return 'Include at least one uppercase letter.';
  }

  if (!/[a-z]/.test(password)) {
    return 'Include at least one lowercase letter.';
  }

  if (!/[0-9]/.test(password)) {
    return 'Include at least one number.';
  }

  if (!/[^A-Za-z0-9\s]/.test(password)) {
    return 'Include at least one special character.';
  }

  return '';
}

export const validateConfirmPassword = (
  password: string,
  confirmPassword: string
): string => {
  if (!confirmPassword) {
    return 'Please confirm your password.';
  }

  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }

  return '';
};
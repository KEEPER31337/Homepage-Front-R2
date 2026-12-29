import { REGEX } from '@constants/regex';

export const validateEmail = (input: string): boolean => {
  if (input) {
    return REGEX.email.test(input);
  }
  return false;
};

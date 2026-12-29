export const REGEX = {
  email: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
  password: /^(?=.*[a-zA-Z])(?=.*[0-9]).{8,20}$/,
  alphanumericPassword: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,20}$/,
  loginId: /^[a-zA-Z0-9_]{4,12}$/,
  name: /^[가-힣a-zA-Z]{1,20}$/,
  onlyNumber: /^[0-9]+$/,
  githubLink: /^(https:\/\/github.com)/,
  httpsLink: /^(https:\/\/)/,
} as const;

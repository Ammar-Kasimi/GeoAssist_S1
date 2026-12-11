export function getErrorMessage(error) {
  const data = error.response?.data;
  if (data?.errors?.length) {
    return data.errors.join(', ');
  }
  return data?.message || 'Une erreur est survenue.';
}

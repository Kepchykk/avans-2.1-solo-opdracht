import { isAxiosError } from 'axios';

export function authFoutmelding(error: unknown, actie: 'login' | 'registratie'): string {
  if (!isAxiosError(error)) {
    return 'Er ging iets mis bij het verwerken van je verzoek. Probeer het opnieuw.';
  }

  if (!error.response) {
    return 'De backend is niet bereikbaar. Controleer of de API-server draait en probeer opnieuw.';
  }

  if (error.response.status === 401) {
    return 'E-mailadres of wachtwoord klopt niet. Controleer je gegevens en probeer opnieuw.';
  }

  if (error.response.status === 409) {
    return 'Er bestaat al een account met dit e-mailadres. Log in of gebruik een ander e-mailadres.';
  }

  if (error.response.status === 400) {
    return actie === 'registratie'
      ? 'Controleer je e-mailadres, rol en wachtwoord. Je wachtwoord moet minimaal 8 tekens bevatten.'
      : 'Controleer of je e-mailadres geldig is en alle velden zijn ingevuld.';
  }

  return `De server kon ${actie === 'login' ? 'inloggen' : 'registreren'} niet afronden (fout ${error.response.status}). Probeer het later opnieuw.`;
}
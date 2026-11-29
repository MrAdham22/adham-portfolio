import type { Locale, Portfolio } from '../domain/models';
import type { PortfolioRepository } from '../domain/ports';
import { ar } from './content/ar';
import { en } from './content/en';

const BY_LOCALE: Record<Locale, Portfolio> = { en, ar };

/** Content bundled with the site. Swap this class for a CMS-backed one without touching the UI. */
export class StaticPortfolioRepository implements PortfolioRepository {
  get(locale: Locale): Portfolio {
    return BY_LOCALE[locale];
  }
}

/** The one repository the app uses (composition root for the site). */
export const portfolioRepository: PortfolioRepository = new StaticPortfolioRepository();

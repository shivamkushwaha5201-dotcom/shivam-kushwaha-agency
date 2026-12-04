import type { LaunchRecord } from '../server';
interface UrlValidationResult {
  valid: boolean;
  error?: string;
  isProductHuntDomain: boolean;
  warning?: string;
}

function validateLaunchUrl(rawUrl: string): UrlValidationResult {
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return {
      valid: false,
      error: 'Product Hunt launch URL is required.',
      isProductHuntDomain: false,
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return {
      valid: false,
      error:
        'Malformed URL. Please enter a complete URL starting with https://',
      isProductHuntDomain: false,
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      error: 'URL must use http:// or https:// protocol.',
      isProductHuntDomain: false,
    };
  }

  const host = parsed.hostname.toLowerCase();
  const isPh =
    host === 'producthunt.com' ||
    host === 'www.producthunt.com' ||
    host.endsWith('.producthunt.com');

  const cleanPath = parsed.pathname.replace(/\/+$/, '');
  if (isPh && cleanPath === '') {
    return {
      valid: false,
      error:
        'Please provide a specific Product Hunt launch page URL (e.g. https://www.producthunt.com/products/your-product), not the generic Product Hunt homepage.',
      isProductHuntDomain: true,
    };
  }

  if (!isPh) {
    return {
      valid: true,
      isProductHuntDomain: false,
      warning: `Warning: "${parsed.hostname}" is not a standard producthunt.com domain.`,
    };
  }

  return {
    valid: true,
    isProductHuntDomain: true,
  };
}

export function validateLaunchPayload(
  body: Record<string, unknown>,
  existingLaunches: LaunchRecord[],
  editingId?: string
): {
  valid: boolean;
  error?: string;
  warning?: string;
  sanitized?: Omit<LaunchRecord, 'id' | 'createdAt' | 'updatedAt'>;
} {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name) {
    return { valid: false, error: 'Product name is required.' };
  }
  if (name.length > 120) {
    return {
      valid: false,
      error: 'Product name must be 120 characters or fewer.',
    };
  }

  const productHuntUrl =
    typeof body.productHuntUrl === 'string' ? body.productHuntUrl.trim() : '';
  const urlCheck = validateLaunchUrl(productHuntUrl);
  if (!urlCheck.valid) {
    return { valid: false, error: urlCheck.error };
  }

  const duplicateUrlLaunch = existingLaunches.find(
    (item) =>
      item.id !== editingId &&
      item.productHuntUrl.toLowerCase() === productHuntUrl.toLowerCase()
  );
  if (duplicateUrlLaunch) {
    return {
      valid: false,
      error: `This URL is already used by "${duplicateUrlLaunch.name}". Every launch must have its own unique Product Hunt URL.`,
    };
  }

  const rawVotes = body.votes;
  if (rawVotes === undefined || rawVotes === null || rawVotes === '') {
    return { valid: false, error: 'Total votes is required.' };
  }
  const votes = Number(rawVotes);
  if (!Number.isInteger(votes) || votes < 0) {
    return {
      valid: false,
      error: 'Total votes must be a whole number (0 or greater).',
    };
  }

  const rawRanking = body.ranking;
  if (rawRanking === undefined || rawRanking === null || rawRanking === '') {
    return { valid: false, error: 'Final ranking is required.' };
  }
  const parsedRanking =
    typeof rawRanking === 'string'
      ? Number(rawRanking.replace(/^#/, '').trim())
      : Number(rawRanking);

  if (!Number.isInteger(parsedRanking) || parsedRanking < 1) {
    return {
      valid: false,
      error: 'Final ranking must be a positive integer (e.g. 1 for #1).',
    };
  }

  const rawWeekRanking = body.weekRanking;
  let parsedWeekRanking: number | undefined = undefined;
  if (
    rawWeekRanking !== undefined &&
    rawWeekRanking !== null &&
    rawWeekRanking !== ''
  ) {
    parsedWeekRanking =
      typeof rawWeekRanking === 'string'
        ? Number(rawWeekRanking.replace(/^#/, '').trim())
        : Number(rawWeekRanking);

    if (!Number.isInteger(parsedWeekRanking) || parsedWeekRanking < 1) {
      return {
        valid: false,
        error: 'Week ranking must be a positive integer when provided.',
      };
    }
  }

  const rawLaunchDate =
    typeof body.launchDate === 'string' ? body.launchDate.trim() : '';
  let launchDate: string | undefined = undefined;
  if (rawLaunchDate !== '') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(rawLaunchDate)) {
      return {
        valid: false,
        error:
          'Internal launch date must be in YYYY-MM-DD format when provided.',
      };
    }
    const parsedDate = new Date(`${rawLaunchDate}T00:00:00Z`);
    if (Number.isNaN(parsedDate.getTime())) {
      return { valid: false, error: 'Invalid calendar date for launch date.' };
    }
    launchDate = rawLaunchDate;
  }

  const logoUrl =
    typeof body.logoUrl === 'string' && body.logoUrl.trim() !== ''
      ? body.logoUrl.trim()
      : undefined;

  if (logoUrl && !logoUrl.startsWith('data:image/')) {
    try {
      const parsedLogo = new URL(logoUrl);
      if (parsedLogo.protocol !== 'http:' && parsedLogo.protocol !== 'https:') {
        return {
          valid: false,
          error:
            'Optional logo URL must be a valid http(s) URL or uploaded image.',
        };
      }
    } catch {
      return {
        valid: false,
        error: 'Optional logo URL is malformed.',
      };
    }
  }

  return {
    valid: true,
    warning: urlCheck.warning,
    sanitized: {
      name,
      productHuntUrl,
      votes,
      ranking: parsedRanking,
      weekRanking: parsedWeekRanking,
      launchDate,
      needsDateConfirmation: launchDate
        ? false
        : Boolean(body.needsDateConfirmation),
      logoUrl,
    },
  };
}


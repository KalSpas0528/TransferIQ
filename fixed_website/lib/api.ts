import type { School } from './types';

/*
 * Simple API module for the TransferCompare app.
 *
 * The original project referenced an external ``lib/api`` module that was
 * missing from the provided code. To finish the site and avoid build
 * failures, this file defines the exported symbols that components expect.
 *
 * ``US_STATES`` is an array of US state codes and full names used by the
 * ``SchoolSearch`` component to populate the state dropdown. Each entry
 * contains a two‑letter abbreviation and the corresponding state or
 * territory name. Feel free to extend this list if you need additional
 * territories or commonwealths in the future.
 *
 * ``getSchool`` is a placeholder function intended to fetch detailed
 * information about a school by its identifier. In the current
 * implementation we attempt to call the US Department of Education’s
 * College Scorecard API. Because that service requires an API key, the
 * function gracefully falls back to returning ``null`` when a request
 * fails or a key is not provided. You can supply your own API key by
 * defining the ``NEXT_PUBLIC_COLLEGE_SCORECARD_API_KEY`` environment
 * variable at build or runtime. If you’d rather integrate with a
 * different data source, replace the body of ``getSchool`` with a call
 * to your preferred API and map the result into the ``School`` type.
 */

// List of US states and the District of Columbia. These values are
// referenced by the SchoolSearch component. The order is alphabetical.
export const US_STATES: { code: string; name: string }[] = [
  { code: 'AL', name: 'Alabama' },
  { code: 'AK', name: 'Alaska' },
  { code: 'AZ', name: 'Arizona' },
  { code: 'AR', name: 'Arkansas' },
  { code: 'CA', name: 'California' },
  { code: 'CO', name: 'Colorado' },
  { code: 'CT', name: 'Connecticut' },
  { code: 'DE', name: 'Delaware' },
  { code: 'FL', name: 'Florida' },
  { code: 'GA', name: 'Georgia' },
  { code: 'HI', name: 'Hawaii' },
  { code: 'ID', name: 'Idaho' },
  { code: 'IL', name: 'Illinois' },
  { code: 'IN', name: 'Indiana' },
  { code: 'IA', name: 'Iowa' },
  { code: 'KS', name: 'Kansas' },
  { code: 'KY', name: 'Kentucky' },
  { code: 'LA', name: 'Louisiana' },
  { code: 'ME', name: 'Maine' },
  { code: 'MD', name: 'Maryland' },
  { code: 'MA', name: 'Massachusetts' },
  { code: 'MI', name: 'Michigan' },
  { code: 'MN', name: 'Minnesota' },
  { code: 'MS', name: 'Mississippi' },
  { code: 'MO', name: 'Missouri' },
  { code: 'MT', name: 'Montana' },
  { code: 'NE', name: 'Nebraska' },
  { code: 'NV', name: 'Nevada' },
  { code: 'NH', name: 'New Hampshire' },
  { code: 'NJ', name: 'New Jersey' },
  { code: 'NM', name: 'New Mexico' },
  { code: 'NY', name: 'New York' },
  { code: 'NC', name: 'North Carolina' },
  { code: 'ND', name: 'North Dakota' },
  { code: 'OH', name: 'Ohio' },
  { code: 'OK', name: 'Oklahoma' },
  { code: 'OR', name: 'Oregon' },
  { code: 'PA', name: 'Pennsylvania' },
  { code: 'RI', name: 'Rhode Island' },
  { code: 'SC', name: 'South Carolina' },
  { code: 'SD', name: 'South Dakota' },
  { code: 'TN', name: 'Tennessee' },
  { code: 'TX', name: 'Texas' },
  { code: 'UT', name: 'Utah' },
  { code: 'VT', name: 'Vermont' },
  { code: 'VA', name: 'Virginia' },
  { code: 'WA', name: 'Washington' },
  { code: 'WV', name: 'West Virginia' },
  { code: 'WI', name: 'Wisconsin' },
  { code: 'WY', name: 'Wyoming' },
  { code: 'DC', name: 'District of Columbia' },
];

// Helper to derive a size category from a numeric enrollment count. The
// thresholds here roughly correspond to common definitions for small,
// medium, large and very large institutions. If no enrollment is
// provided, ``medium`` is returned by default. You can adjust these
// thresholds to better suit your needs.
function sizeCategory(pop: number | null): 'small' | 'medium' | 'large' | 'very-large' {
  if (pop == null) return 'medium';
  if (pop < 5000) return 'small';
  if (pop < 15000) return 'medium';
  if (pop < 30000) return 'large';
  return 'very-large';
}

// Map the College Scorecard ``locale`` code to one of the setting values
// defined in our ``School`` type. See
// https://collegescorecard.ed.gov/assets/LocaleCodes.pdf for details.
function mapLocale(locale: number | string | null | undefined): 'urban' | 'suburban' | 'rural' | 'college-town' {
  const code = typeof locale === 'string' ? parseInt(locale, 10) : locale;
  if (!code) return 'suburban';
  // City locales (11, 12, 13) → urban
  if ([11, 12, 13].includes(code)) return 'urban';
  // Suburb locales (21, 22, 23) → suburban
  if ([21, 22, 23].includes(code)) return 'suburban';
  // Town locales (31, 32, 33) → college‑town
  if ([31, 32, 33].includes(code)) return 'college-town';
  // Rural locales (41, 42, 43) → rural
  if ([41, 42, 43].includes(code)) return 'rural';
  return 'suburban';
}

/**
 * Fetch detailed information about a school by its College Scorecard ID.
 *
 * This function performs a fetch to the public College Scorecard API. A
 * valid API key must be supplied via the ``NEXT_PUBLIC_COLLEGE_SCORECARD_API_KEY``
 * environment variable for requests to succeed. Without a key the API
 * returns an ``API_KEY_MISSING`` response and the function will
 * immediately return ``null``. When the request is successful the
 * response is mapped into the ``School`` interface used throughout this
 * application. Any fields not provided by the API are given sensible
 * default values (``null``, empty strings, or reasonable defaults).
 *
 * @param id A numeric or string identifier corresponding to the IPEDS
 *           school ID. If a string is provided it will be passed to the
 *           API unchanged.
 * @returns A ``School`` object when the school can be looked up, or
 *          ``null`` otherwise.
 */
export async function getSchool(id: number | string): Promise<School | null> {
  try {
    const apiKey = process.env.NEXT_PUBLIC_COLLEGE_SCORECARD_API_KEY;
    if (!apiKey) {
      // Without an API key the service refuses requests. Return null to
      // indicate that the school could not be fetched.
      return null;
    }
    const params = new URLSearchParams({ school_id: String(id), api_key: apiKey });
    // Limit the response to the fields we care about to reduce payload
    params.append('fields', [
      'id',
      'school.name',
      'school.city',
      'school.state',
      'school.school_url',
      'school.ownership',
      'school.locale',
      'latest.student.size',
      'latest.admissions.admission_rate.overall',
      'latest.cost.tuition.in_state',
      'latest.cost.tuition.out_of_state',
      'latest.cost.net_price.average_overall',
      'latest.completion.completion_rate_4yr_150nt',
      'latest.student.retention_rate.four_year_full_time',
      'latest.earnings.10_yrs_after_entry.median_earnings',
      'latest.earnings.6_yrs_after_entry.median_earnings',
    ].join(','));
    params.append('per_page', '1');
    const url = `https://api.data.gov/ed/collegescorecard/v1/schools?${params.toString()}`;
    const resp = await fetch(url);
    if (!resp.ok) {
      return null;
    }
    const data = await resp.json();
    const results = data.results as any[];
    if (!results || results.length === 0) {
      return null;
    }
    const d = results[0];
    // Extract nested fields safely
    const get = (path: string): any => {
      return path.split('.').reduce((obj: any, key: string) => (obj && obj[key] !== undefined ? obj[key] : undefined), d);
    };
    const name: string = get('school.name') ?? '';
    const city: string = get('school.city') ?? '';
    const state: string = get('school.state') ?? '';
    const website: string = get('school.school_url') ?? '';
    const ownership: number | undefined = get('school.ownership');
    const locale: number | string | undefined = get('school.locale');
    const size: number | null = get('latest.student.size') ?? null;
    const admissionRate: number | null = get('latest.admissions.admission_rate.overall') ?? null;
    const tuitionIn: number | null = get('latest.cost.tuition.in_state') ?? null;
    const tuitionOut: number | null = get('latest.cost.tuition.out_of_state') ?? null;
    const netPrice: number | null = get('latest.cost.net_price.average_overall') ?? null;
    const completionRate: number | null = get('latest.completion.completion_rate_4yr_150nt') ?? null;
    const retention: number | null = get('latest.student.retention_rate.four_year_full_time') ?? null;
    const earnings10: number | null = get('latest.earnings.10_yrs_after_entry.median_earnings') ?? null;
    const earnings6: number | null = get('latest.earnings.6_yrs_after_entry.median_earnings') ?? null;

    const school: School = {
      id: String(get('id') ?? id),
      name,
      city,
      state,
      website: website ? (website.startsWith('http') ? website : `https://${website}`) : '',
      type:
        ownership === 1
          ? 'public'
          : ownership === 2
          ? 'private-nonprofit'
          : 'private-for-profit',
      setting: mapLocale(locale),
      size: sizeCategory(size),
      studentPopulation: size,
      accreditation: 'regional',
      isR1Research: false,
      usnewsRanking: null,
      rankingCategory: null,
      overallAcceptanceRate: admissionRate ? Math.round(admissionRate * 100) : null,
      transferAcceptanceRate: null,
      avgTransferGPA: null,
      transferCreditsAccepted: null,
      hasArticulationAgreements: false,
      articulationNotes: '',
      tuitionInState: tuitionIn,
      tuitionOutOfState: tuitionOut,
      roomAndBoard: null,
      avgNetPrice: netPrice,
      avgTransferAid: null,
      meritScholarshipsForTransfers: false,
      graduationRate4Year: completionRate ? Math.round(completionRate * 100) : null,
      graduationRate6Year: null,
      retentionRate: retention ? Math.round(retention * 100) : null,
      medianEarnings10Year: earnings10,
      medianEarnings6Year: earnings6,
      employmentRate: null,
      housingRating: null,
      housingGuaranteedForTransfers: false,
      foodRating: null,
      campusSafetyRating: null,
      socialLifeRating: null,
      greekLife: false,
      greekParticipation: null,
      studentFacultyRatio: null,
      avgClassSize: null,
      majorOffered: true,
      majorRanking: null,
      majorNotes: '',
      undergraduateFocus: false,
      distanceFromHome: null,
      nearMajorCity: false,
      publicTransit: false,
      climate: 'varied',
      nicheGrade: null,
      overallReviewScore: null,
      academicsReviewScore: null,
      valueReviewScore: null,
      campusReviewScore: null,
      locationReviewScore: null,
      transferDeadlineFall: null,
      transferDeadlineSpring: null,
      priorityDeadline: null,
      dataLastUpdated: new Date().toISOString().split('T')[0],
      sources: 'College Scorecard API',
    };
    return school;
  } catch (error) {
    console.error('Error fetching school', error);
    return null;
  }
}
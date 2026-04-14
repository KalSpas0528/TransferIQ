import type { School, PriorityWeights, SavedSchool, UserProfile } from './types';

// Normalize a value to 0-100 scale
// For metrics where lower is better (cost), set inverse=true
function normalize(
  value: number | null,
  min: number,
  max: number,
  inverse: boolean = false
): number {
  if (value === null) return 50; // neutral score for missing data
  
  const clamped = Math.max(min, Math.min(max, value));
  const normalized = ((clamped - min) / (max - min)) * 100;
  
  return inverse ? 100 - normalized : normalized;
}

// Star rating to score (1-5 stars = 20-100)
function starToScore(rating: number | null): number {
  if (rating === null) return 50;
  return rating * 20;
}

// Calculate affordability score
function getAffordabilityScore(school: School, profile: UserProfile): number {
  const cost = school.avgNetPrice || school.tuitionOutOfState || school.tuitionInState;
  if (!cost) return 50;
  
  // If user has a budget, score relative to that
  if (profile.budgetMax) {
    const ratio = cost / profile.budgetMax;
    if (ratio <= 0.5) return 100; // Well under budget
    if (ratio <= 0.8) return 80;
    if (ratio <= 1.0) return 60;
    if (ratio <= 1.2) return 40;
    return 20; // Over budget
  }
  
  // Default scoring: $10k-$60k range
  return normalize(cost, 10000, 60000, true);
}

// Calculate academic quality score
function getAcademicQualityScore(school: School): number {
  let score = 50;
  let factors = 0;
  
  // US News ranking (lower is better)
  if (school.usnewsRanking) {
    factors++;
    if (school.usnewsRanking <= 25) score += 100;
    else if (school.usnewsRanking <= 50) score += 85;
    else if (school.usnewsRanking <= 100) score += 70;
    else if (school.usnewsRanking <= 150) score += 55;
    else score += 40;
  }
  
  // R1 research university
  if (school.isR1Research) {
    factors++;
    score += 80;
  }
  
  // Niche grade
  if (school.nicheGrade) {
    factors++;
    const gradeScores: Record<string, number> = {
      'A+': 100, 'A': 90, 'A-': 85,
      'B+': 75, 'B': 65, 'B-': 60,
      'C+': 50, 'C': 40, 'C-': 35,
    };
    score += gradeScores[school.nicheGrade] || 50;
  }
  
  // Academics review score
  if (school.academicsReviewScore) {
    factors++;
    score += starToScore(school.academicsReviewScore);
  }
  
  // Student-faculty ratio (lower is better)
  if (school.studentFacultyRatio) {
    const ratio = parseInt(school.studentFacultyRatio);
    if (!isNaN(ratio)) {
      factors++;
      score += normalize(ratio, 8, 25, true);
    }
  }
  
  return factors > 0 ? Math.round(score / (factors + 1)) : 50;
}

// Calculate major strength score
function getMajorStrengthScore(school: School): number {
  let score = 50;
  let factors = 0;
  
  if (!school.majorOffered) return 0; // Major not offered is a dealbreaker
  
  if (school.majorRanking) {
    factors++;
    if (school.majorRanking <= 10) score += 100;
    else if (school.majorRanking <= 25) score += 85;
    else if (school.majorRanking <= 50) score += 70;
    else if (school.majorRanking <= 100) score += 55;
    else score += 40;
  }
  
  if (school.undergraduateFocus) {
    factors++;
    score += 70; // Undergrad focus often means better teaching
  }
  
  return factors > 0 ? Math.round(score / (factors + 1)) : 50;
}

// Calculate post-grad earnings score
function getEarningsScore(school: School): number {
  const earnings = school.medianEarnings10Year || school.medianEarnings6Year;
  if (!earnings) return 50;
  
  // $30k-$120k range
  return normalize(earnings, 30000, 120000);
}

// Calculate graduation rate score
function getGraduationScore(school: School): number {
  let score = 50;
  let factors = 0;
  
  if (school.graduationRate4Year) {
    factors++;
    score += school.graduationRate4Year;
  }
  
  if (school.graduationRate6Year) {
    factors++;
    score += school.graduationRate6Year;
  }
  
  if (school.retentionRate) {
    factors++;
    score += school.retentionRate;
  }
  
  return factors > 0 ? Math.round(score / (factors + 1)) : 50;
}

// Calculate transfer friendliness score
function getTransferFriendlinessScore(school: School): number {
  let score = 50;
  let factors = 0;
  
  if (school.transferAcceptanceRate) {
    factors++;
    score += school.transferAcceptanceRate; // Higher = more transfer-friendly
  }
  
  if (school.transferCreditsAccepted) {
    factors++;
    const creditScores = { generous: 90, moderate: 60, strict: 30 };
    score += creditScores[school.transferCreditsAccepted];
  }
  
  if (school.hasArticulationAgreements) {
    factors++;
    score += 80;
  }
  
  if (school.avgTransferGPA) {
    factors++;
    // Lower required GPA = more accessible
    score += normalize(school.avgTransferGPA, 2.5, 3.8, true);
  }
  
  return factors > 0 ? Math.round(score / (factors + 1)) : 50;
}

// Calculate housing quality score
function getHousingScore(school: School): number {
  let score = 50;
  let factors = 0;
  
  if (school.housingRating) {
    factors++;
    score += starToScore(school.housingRating);
  }
  
  if (school.housingGuaranteedForTransfers) {
    factors++;
    score += 80;
  }
  
  if (school.foodRating) {
    factors++;
    score += starToScore(school.foodRating);
  }
  
  if (school.campusSafetyRating) {
    factors++;
    score += starToScore(school.campusSafetyRating);
  }
  
  return factors > 0 ? Math.round(score / (factors + 1)) : 50;
}

// Calculate social scene score
function getSocialScore(school: School): number {
  let score = 50;
  let factors = 0;
  
  if (school.socialLifeRating) {
    factors++;
    score += starToScore(school.socialLifeRating);
  }
  
  if (school.campusReviewScore) {
    factors++;
    score += starToScore(school.campusReviewScore);
  }
  
  // Greek life presence (neutral - depends on preference)
  // Just use it if social rating isn't available
  if (factors === 0 && school.greekParticipation) {
    score = 50 + (school.greekParticipation > 20 ? 10 : 0);
  }
  
  return factors > 0 ? Math.round(score / (factors + 1)) : 50;
}

// Calculate location score
function getLocationScore(school: School, profile: UserProfile): number {
  let score = 50;
  let factors = 0;
  
  if (school.locationReviewScore) {
    factors++;
    score += starToScore(school.locationReviewScore);
  }
  
  if (school.nearMajorCity) {
    factors++;
    score += 70;
  }
  
  if (school.publicTransit) {
    factors++;
    score += 60;
  }
  
  // In-state bonus (cheaper + closer to home)
  if (profile.homeState && school.state === profile.homeState) {
    factors++;
    score += 80;
  }
  
  return factors > 0 ? Math.round(score / (factors + 1)) : 50;
}

// Calculate prestige score
function getPrestigeScore(school: School): number {
  let score = 50;
  let factors = 0;
  
  if (school.isR1Research) {
    factors++;
    score += 85;
  }
  
  if (school.usnewsRanking) {
    factors++;
    if (school.usnewsRanking <= 25) score += 100;
    else if (school.usnewsRanking <= 50) score += 80;
    else if (school.usnewsRanking <= 100) score += 60;
    else score += 40;
  }
  
  if (school.rankingCategory === 'national-university' || school.rankingCategory === 'national-lac') {
    factors++;
    score += 70;
  }
  
  return factors > 0 ? Math.round(score / (factors + 1)) : 50;
}

// Calculate overall weighted score
export function calculateScore(
  school: School, 
  weights: PriorityWeights,
  profile: UserProfile = { currentGPA: null, intendedMajor: '', homeState: '', currentSchoolType: 'community-college', budgetMax: null }
): number {
  const scores = {
    affordability: getAffordabilityScore(school, profile),
    academicQuality: getAcademicQualityScore(school),
    majorStrength: getMajorStrengthScore(school),
    postGradEarnings: getEarningsScore(school),
    graduationRate: getGraduationScore(school),
    transferFriendliness: getTransferFriendlinessScore(school),
    housingQuality: getHousingScore(school),
    socialScene: getSocialScore(school),
    location: getLocationScore(school, profile),
    prestige: getPrestigeScore(school),
  };
  
  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
  if (totalWeight === 0) return 50;
  
  let weightedSum = 0;
  for (const [key, weight] of Object.entries(weights)) {
    weightedSum += scores[key as keyof typeof scores] * weight;
  }
  
  return Math.round(weightedSum / totalWeight);
}

// Get individual category scores for display
export function getCategoryScores(
  school: School,
  profile: UserProfile = { currentGPA: null, intendedMajor: '', homeState: '', currentSchoolType: 'community-college', budgetMax: null }
): Record<string, number> {
  return {
    affordability: getAffordabilityScore(school, profile),
    academicQuality: getAcademicQualityScore(school),
    majorStrength: getMajorStrengthScore(school),
    postGradEarnings: getEarningsScore(school),
    graduationRate: getGraduationScore(school),
    transferFriendliness: getTransferFriendlinessScore(school),
    housingQuality: getHousingScore(school),
    socialScene: getSocialScore(school),
    location: getLocationScore(school, profile),
    prestige: getPrestigeScore(school),
  };
}

// Get color class based on score
export function getScoreColor(score: number): string {
  if (score >= 70) return 'text-emerald-600 dark:text-emerald-400';
  if (score >= 50) return 'text-amber-600 dark:text-amber-400';
  return 'text-red-600 dark:text-red-400';
}

export function getScoreBgColor(score: number): string {
  if (score >= 70) return 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800';
  if (score >= 50) return 'bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800';
  return 'bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800';
}

// Format helpers
export function formatCurrency(value: number | null): string {
  if (value === null) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(value: number | null): string {
  if (value === null) return '—';
  return `${Math.round(value)}%`;
}

export function formatNumber(value: number | null): string {
  if (value === null) return '—';
  return new Intl.NumberFormat('en-US').format(value);
}

// Compare schools on a metric and return ranking info
export function compareMetric(
  schools: School[],
  getValue: (school: School) => number | null,
  higherIsBetter: boolean = true
): Map<string, { rank: number; isBest: boolean; isWorst: boolean }> {
  const result = new Map<string, { rank: number; isBest: boolean; isWorst: boolean }>();
  
  const withValues = schools
    .map(s => ({ id: s.id, value: getValue(s) }))
    .filter(x => x.value !== null) as { id: string; value: number }[];
  
  if (withValues.length === 0) {
    schools.forEach(s => result.set(s.id, { rank: 0, isBest: false, isWorst: false }));
    return result;
  }
  
  const sorted = [...withValues].sort((a, b) => 
    higherIsBetter ? b.value - a.value : a.value - b.value
  );
  
  const bestId = sorted[0]?.id;
  const worstId = sorted[sorted.length - 1]?.id;
  
  sorted.forEach((item, index) => {
    result.set(item.id, {
      rank: index + 1,
      isBest: item.id === bestId && withValues.length > 1,
      isWorst: item.id === worstId && withValues.length > 1,
    });
  });
  
  // Add entries for schools with null values
  schools.forEach(s => {
    if (!result.has(s.id)) {
      result.set(s.id, { rank: 0, isBest: false, isWorst: false });
    }
  });
  
  return result;
}

// Data completeness score (how much data has been filled in)
export function getDataCompleteness(school: School): number {
  const fields = [
    school.studentPopulation,
    school.usnewsRanking,
    school.transferAcceptanceRate,
    school.avgTransferGPA,
    school.transferCreditsAccepted,
    school.tuitionInState || school.tuitionOutOfState,
    school.avgNetPrice,
    school.graduationRate4Year || school.graduationRate6Year,
    school.medianEarnings10Year || school.medianEarnings6Year,
    school.housingRating,
    school.nicheGrade || school.overallReviewScore,
    school.transferDeadlineFall || school.transferDeadlineSpring,
  ];
  
  const filled = fields.filter(f => f !== null && f !== undefined).length;
  return Math.round((filled / fields.length) * 100);
}

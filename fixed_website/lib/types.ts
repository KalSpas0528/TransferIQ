// Comprehensive college data - manually curated from official sources

export interface School {
  id: string; // unique identifier (slug or generated)
  name: string;
  city: string;
  state: string;
  website: string;
  
  // Basic Info
  type: 'public' | 'private-nonprofit' | 'private-for-profit';
  setting: 'urban' | 'suburban' | 'rural' | 'college-town';
  size: 'small' | 'medium' | 'large' | 'very-large'; // <5k, 5-15k, 15-30k, 30k+
  studentPopulation: number | null;
  
  // Accreditation & Rankings
  accreditation: 'regional' | 'national' | 'unaccredited';
  isR1Research: boolean; // Research 1 university
  usnewsRanking: number | null; // National or regional rank
  rankingCategory: 'national-university' | 'national-lac' | 'regional-university' | 'regional-college' | null;
  
  // Admissions
  overallAcceptanceRate: number | null; // 0-100
  transferAcceptanceRate: number | null; // 0-100
  avgTransferGPA: number | null; // e.g., 3.2
  transferCreditsAccepted: 'generous' | 'moderate' | 'strict' | null;
  hasArticulationAgreements: boolean;
  articulationNotes: string;
  
  // Costs
  tuitionInState: number | null;
  tuitionOutOfState: number | null;
  roomAndBoard: number | null;
  avgNetPrice: number | null; // after aid
  avgTransferAid: number | null;
  meritScholarshipsForTransfers: boolean;
  
  // Outcomes
  graduationRate4Year: number | null; // 0-100
  graduationRate6Year: number | null; // 0-100
  retentionRate: number | null; // 0-100
  medianEarnings10Year: number | null; // salary 10 years after enrollment
  medianEarnings6Year: number | null;
  employmentRate: number | null; // 0-100, employed within 6 months
  
  // Campus Life
  housingRating: 1 | 2 | 3 | 4 | 5 | null; // 1-5 stars
  housingGuaranteedForTransfers: boolean;
  foodRating: 1 | 2 | 3 | 4 | 5 | null;
  campusSafetyRating: 1 | 2 | 3 | 4 | 5 | null;
  socialLifeRating: 1 | 2 | 3 | 4 | 5 | null;
  greekLife: boolean;
  greekParticipation: number | null; // 0-100 percent
  
  // Academics
  studentFacultyRatio: string | null; // e.g., "16:1"
  avgClassSize: number | null;
  majorOffered: boolean; // Does it offer your intended major?
  majorRanking: number | null; // Ranking in your specific major
  majorNotes: string;
  undergraduateFocus: boolean; // vs research/grad focused
  
  // Location & Lifestyle  
  distanceFromHome: number | null; // miles
  nearMajorCity: boolean;
  publicTransit: boolean;
  climate: 'warm' | 'moderate' | 'cold' | 'varied';
  
  // Student Reviews (from Niche, etc.)
  nicheGrade: string | null; // A+, A, A-, B+, etc.
  overallReviewScore: number | null; // 1-5
  academicsReviewScore: number | null;
  valueReviewScore: number | null;
  campusReviewScore: number | null;
  locationReviewScore: number | null;
  
  // Dates
  transferDeadlineFall: string | null; // ISO date
  transferDeadlineSpring: string | null;
  priorityDeadline: string | null;
  
  // Sources - where you got the data
  dataLastUpdated: string; // ISO date
  sources: string; // URLs or notes about where data came from
}

export interface SavedSchool {
  schoolId: string;
  school: School;
  savedAt: string;
  
  // Personal notes
  notes: string;
  pros: string[];
  cons: string[];
  
  // Application tracking
  applicationStatus: ApplicationStatus;
  deadline: string | null;
  materials: MaterialItem[];
  
  // Personal ratings (your gut feeling after research)
  personalFitRating: 1 | 2 | 3 | 4 | 5 | null;
  excitementLevel: 1 | 2 | 3 | 4 | 5 | null;
  
  // Calculated
  matchScore?: number;
}

export type ApplicationStatus = 
  | 'researching'
  | 'interested'
  | 'preparing'
  | 'submitted'
  | 'accepted'
  | 'rejected'
  | 'waitlisted'
  | 'committed';

export interface MaterialItem {
  id: string;
  name: string;
  completed: boolean;
  dueDate?: string | null;
}

// Expanded priority weights for comprehensive comparison
export interface PriorityWeights {
  // Costs
  affordability: number; // overall cost consideration
  
  // Academics
  academicQuality: number; // rankings, reputation
  majorStrength: number; // program-specific quality
  
  // Outcomes
  postGradEarnings: number;
  graduationRate: number;
  
  // Admissions
  transferFriendliness: number; // acceptance rate, credit transfer
  
  // Campus Life
  housingQuality: number;
  socialScene: number;
  
  // Location
  location: number; // distance, setting, climate
  
  // Prestige/Recognition
  prestige: number; // R1, rankings, name recognition
}

export interface UserData {
  savedSchools: SavedSchool[];
  priorityWeights: PriorityWeights;
  comparisonIds: string[];
  profile: UserProfile;
}

// User's background for context
export interface UserProfile {
  currentGPA: number | null;
  intendedMajor: string;
  homeState: string;
  currentSchoolType: 'community-college' | '4-year' | 'other';
  budgetMax: number | null; // max willing to pay per year
}

// Helper to create a blank school template
export function createBlankSchool(): School {
  return {
    id: `school-${Date.now()}`,
    name: '',
    city: '',
    state: '',
    website: '',
    type: 'public',
    setting: 'suburban',
    size: 'medium',
    studentPopulation: null,
    accreditation: 'regional',
    isR1Research: false,
    usnewsRanking: null,
    rankingCategory: null,
    overallAcceptanceRate: null,
    transferAcceptanceRate: null,
    avgTransferGPA: null,
    transferCreditsAccepted: null,
    hasArticulationAgreements: false,
    articulationNotes: '',
    tuitionInState: null,
    tuitionOutOfState: null,
    roomAndBoard: null,
    avgNetPrice: null,
    avgTransferAid: null,
    meritScholarshipsForTransfers: false,
    graduationRate4Year: null,
    graduationRate6Year: null,
    retentionRate: null,
    medianEarnings10Year: null,
    medianEarnings6Year: null,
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
    undergraduateFocus: true,
    distanceFromHome: null,
    nearMajorCity: false,
    publicTransit: false,
    climate: 'moderate',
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
    sources: '',
  };
}

// Generate a slug from school name
export function generateSchoolId(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || `school-${Date.now()}`;
}

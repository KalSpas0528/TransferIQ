import type { SavedSchool, PriorityWeights, UserData, School, ApplicationStatus, MaterialItem, UserProfile } from './types';

const STORAGE_KEY = 'transfer-compare-data';

const DEFAULT_WEIGHTS: PriorityWeights = {
  affordability: 70,
  academicQuality: 60,
  majorStrength: 80,
  postGradEarnings: 50,
  graduationRate: 60,
  transferFriendliness: 70,
  housingQuality: 40,
  socialScene: 30,
  location: 50,
  prestige: 40,
};

const DEFAULT_PROFILE: UserProfile = {
  currentGPA: null,
  intendedMajor: '',
  homeState: '',
  currentSchoolType: 'community-college',
  budgetMax: null,
};

const DEFAULT_DATA: UserData = {
  savedSchools: [],
  priorityWeights: DEFAULT_WEIGHTS,
  comparisonIds: [],
  profile: DEFAULT_PROFILE,
};

// Get all user data
export function getUserData(): UserData {
  if (typeof window === 'undefined') return DEFAULT_DATA;
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return DEFAULT_DATA;
    const parsed = JSON.parse(stored) as UserData;
    // Merge with defaults to handle new fields
    return {
      ...DEFAULT_DATA,
      ...parsed,
      priorityWeights: { ...DEFAULT_WEIGHTS, ...parsed.priorityWeights },
      profile: { ...DEFAULT_PROFILE, ...parsed.profile },
    };
  } catch {
    return DEFAULT_DATA;
  }
}

// Save all user data
function saveUserData(data: UserData): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Saved schools
export function getSavedSchools(): SavedSchool[] {
  return getUserData().savedSchools;
}

export function getSavedSchool(schoolId: string): SavedSchool | undefined {
  return getSavedSchools().find(s => s.schoolId === schoolId);
}

export function isSchoolSaved(schoolId: string): boolean {
  return getSavedSchools().some(s => s.schoolId === schoolId);
}

export function saveSchool(school: School): SavedSchool {
  const data = getUserData();
  const existing = data.savedSchools.find(s => s.schoolId === school.id);
  
  if (existing) {
    // Update the school data but keep user's notes
    existing.school = school;
    saveUserData(data);
    return existing;
  }
  
  const newSaved: SavedSchool = {
    schoolId: school.id,
    school,
    savedAt: new Date().toISOString(),
    notes: '',
    pros: [],
    cons: [],
    applicationStatus: 'researching',
    deadline: school.transferDeadlineFall || school.priorityDeadline || null,
    materials: getDefaultMaterials(),
    personalFitRating: null,
    excitementLevel: null,
  };
  
  data.savedSchools.push(newSaved);
  saveUserData(data);
  return newSaved;
}

export function getDefaultMaterials(): MaterialItem[] {
  return [
    { id: '1', name: 'Research school website', completed: false },
    { id: '2', name: 'Check transfer credit policies', completed: false },
    { id: '3', name: 'Request official transcripts', completed: false },
    { id: '4', name: 'Write application essay', completed: false },
    { id: '5', name: 'Get letters of recommendation', completed: false },
    { id: '6', name: 'Complete application form', completed: false },
    { id: '7', name: 'Submit application fee / waiver', completed: false },
    { id: '8', name: 'Apply for financial aid (FAFSA)', completed: false },
  ];
}

export function removeSavedSchool(schoolId: string): void {
  const data = getUserData();
  data.savedSchools = data.savedSchools.filter(s => s.schoolId !== schoolId);
  data.comparisonIds = data.comparisonIds.filter(id => id !== schoolId);
  saveUserData(data);
}

export function updateSavedSchool(schoolId: string, updates: Partial<SavedSchool>): void {
  const data = getUserData();
  const school = data.savedSchools.find(s => s.schoolId === schoolId);
  if (school) {
    Object.assign(school, updates);
    saveUserData(data);
  }
}

export function updateSchoolData(schoolId: string, schoolUpdates: Partial<School>): void {
  const data = getUserData();
  const saved = data.savedSchools.find(s => s.schoolId === schoolId);
  if (saved) {
    saved.school = { ...saved.school, ...schoolUpdates };
    saveUserData(data);
  }
}

export function updateSchoolNotes(schoolId: string, notes: string): void {
  updateSavedSchool(schoolId, { notes });
}

export function updateSchoolProsCons(schoolId: string, pros: string[], cons: string[]): void {
  updateSavedSchool(schoolId, { pros, cons });
}

export function updateApplicationStatus(schoolId: string, status: ApplicationStatus): void {
  updateSavedSchool(schoolId, { applicationStatus: status });
}

export function updateDeadline(schoolId: string, deadline: string | null): void {
  updateSavedSchool(schoolId, { deadline });
}

export function updateMaterials(schoolId: string, materials: MaterialItem[]): void {
  updateSavedSchool(schoolId, { materials });
}

export function updatePersonalRatings(
  schoolId: string, 
  personalFitRating: 1 | 2 | 3 | 4 | 5 | null,
  excitementLevel: 1 | 2 | 3 | 4 | 5 | null
): void {
  updateSavedSchool(schoolId, { personalFitRating, excitementLevel });
}

// Priority weights
export function getPriorityWeights(): PriorityWeights {
  return getUserData().priorityWeights;
}

export function updatePriorityWeights(weights: PriorityWeights): void {
  const data = getUserData();
  data.priorityWeights = weights;
  saveUserData(data);
}

// User profile
export function getUserProfile(): UserProfile {
  return getUserData().profile;
}

export function updateUserProfile(profile: Partial<UserProfile>): void {
  const data = getUserData();
  data.profile = { ...data.profile, ...profile };
  saveUserData(data);
}

// Comparison
export function getComparisonIds(): string[] {
  return getUserData().comparisonIds;
}

export function addToComparison(schoolId: string): boolean {
  const data = getUserData();
  if (data.comparisonIds.length >= 4) return false;
  if (data.comparisonIds.includes(schoolId)) return true;
  
  data.comparisonIds.push(schoolId);
  saveUserData(data);
  return true;
}

export function removeFromComparison(schoolId: string): void {
  const data = getUserData();
  data.comparisonIds = data.comparisonIds.filter(id => id !== schoolId);
  saveUserData(data);
}

export function clearComparison(): void {
  const data = getUserData();
  data.comparisonIds = [];
  saveUserData(data);
}

// Export/Import for backup
export function exportData(): string {
  return JSON.stringify(getUserData(), null, 2);
}

export function importData(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString) as UserData;
    // Basic validation
    if (!Array.isArray(data.savedSchools) || !data.priorityWeights) {
      return false;
    }
    saveUserData(data);
    return true;
  } catch {
    return false;
  }
}

export function clearAllData(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

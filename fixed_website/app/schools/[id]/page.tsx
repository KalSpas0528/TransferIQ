'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { NotesEditor } from '@/components/notes-editor';
import { getSchool } from '@/lib/api';
import { formatCurrency, formatPercent, formatNumber, calculateScore, getScoreColor } from '@/lib/scoring';
import {
  getSavedSchool,
  saveSchool,
  removeSavedSchool,
  addToComparison,
  getComparisonIds,
  removeFromComparison,
  getPriorityWeights,
} from '@/lib/storage';
import type { School } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Spinner } from '@/components/ui/spinner';
import {
  ArrowLeft,
  MapPin,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  GitCompare,
  DollarSign,
  GraduationCap,
  Users,
  TrendingUp,
  Building,
  Calculator,
} from 'lucide-react';

interface SchoolDetailPageProps {
  params: { id: string };
}

export default function SchoolDetailPage({ params }: SchoolDetailPageProps) {
  // The route parameter ``id`` corresponds to the slug used for saved
  // schools. It may not be numeric, so we treat it as a string. If the
  // school is not already saved we optionally try to fetch it from the
  // external API.
  const { id } = params;
  const router = useRouter();
  const [school, setSchool] = useState<School | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [inComparison, setInComparison] = useState(false);

  useEffect(() => {
    async function loadSchool() {
      setIsLoading(true);
      setError(null);
      // First try to load a school from local storage (saved schools).
      const savedEntry = getSavedSchool(id);
      if (savedEntry) {
        setSchool(savedEntry.school);
        setSaved(true);
        setInComparison(getComparisonIds().includes(savedEntry.schoolId));
        setIsLoading(false);
        return;
      }
      // If the school isn’t saved, attempt to fetch it from the external API.
      try {
        const remote = await getSchool(id);
        if (!remote) {
          setError('School not found');
        } else {
          setSchool(remote);
          setSaved(false);
          setInComparison(getComparisonIds().includes(remote.id));
        }
      } catch {
        setError('Failed to load school data');
      } finally {
        setIsLoading(false);
      }
    }
    loadSchool();
  }, [id]);

  const handleSave = () => {
    if (!school) return;
    if (saved) {
      // When a school is removed from saved, also remove it from the
      // comparison list if present.
      removeSavedSchool(school.id);
      setSaved(false);
      setInComparison(getComparisonIds().includes(school.id));
    } else {
      // Persist the school to local storage.
      saveSchool(school);
      setSaved(true);
    }
  };

  const handleCompare = () => {
    if (!school) return;
    if (inComparison) {
      removeFromComparison(school.id);
      setInComparison(false);
    } else {
      const added = addToComparison(school.id);
      if (added) {
        // If the school isn’t saved yet, save it before adding to comparison
        if (!saved) {
          saveSchool(school);
          setSaved(true);
        }
        setInComparison(true);
        // Navigate to comparison page
        router.push('/compare');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="mx-auto flex max-w-6xl items-center justify-center px-4 py-16">
          <Spinner className="h-8 w-8" />
        </main>
      </div>
    );
  }

  if (error || !school) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="mx-auto max-w-6xl px-4 py-16 text-center">
          <p className="text-lg text-muted-foreground">{error || 'School not found'}</p>
          <Button className="mt-4" onClick={() => router.push('/')}>
            Back to Search
          </Button>
        </main>
      </div>
    );
  }

  const weights = getPriorityWeights();
  const score = calculateScore(school, weights);

  // Derive fallback values for missing fields. Many of the fields in
  // the School type are optional, so we compute these helpers to
  // simplify the JSX below. ``completionRate`` favours the 4‑year
  // graduation rate but falls back to the 6‑year rate when
  // unavailable. ``admissionRate`` comes from ``overallAcceptanceRate``.
  const completionRate: number | null = school.graduationRate4Year ?? school.graduationRate6Year;
  const admissionRate: number | null = school.overallAcceptanceRate;
  const medianEarnings: number | null = school.medianEarnings10Year ?? school.medianEarnings6Year;
  const studentSize: number | null = school.studentPopulation;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="mx-auto max-w-6xl px-4 py-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          className="mb-6 gap-2"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        {/* School Header */}
        <div className="mb-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">{school.name}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {school.city}, {school.state}
                </span>
                <Badge variant="outline">
                  {school.type === 'public' ? 'Public' : 'Private'}
                </Badge>
                {school.setting && (
                  <Badge variant="secondary">
                    {/* Capitalize first letter and replace hyphens with spaces */}
                    {String(school.setting)
                      .replace(/-/g, ' ')
                      .replace(/^\w/, (c) => c.toUpperCase())}
                  </Badge>
                )}
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button
                variant={inComparison ? 'default' : 'outline'}
                className="gap-2"
                onClick={handleCompare}
              >
                <GitCompare className="h-4 w-4" />
                {inComparison ? 'In Comparison' : 'Compare'}
              </Button>
              <Button
                variant={saved ? 'default' : 'outline'}
                className="gap-2"
                onClick={handleSave}
              >
                {saved ? (
                  <BookmarkCheck className="h-4 w-4" />
                ) : (
                  <Bookmark className="h-4 w-4" />
                )}
                {saved ? 'Saved' : 'Save'}
              </Button>
            </div>
          </div>

          {/* Your Score */}
          <Card className="mt-6">
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <p className="text-sm text-muted-foreground">Your Personalized Score</p>
                <p className="text-xs text-muted-foreground">Based on your priority weights</p>
              </div>
              <div className={`text-4xl font-bold ${getScoreColor(score)}`}>
                {score}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="notes">My Notes</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Net Price</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(school.avgNetPrice)}</div>
                  <p className="text-xs text-muted-foreground">Average after financial aid</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Graduation Rate</CardTitle>
                  <GraduationCap className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatPercent(completionRate)}</div>
                  <p className="text-xs text-muted-foreground">4-year completion rate</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Acceptance Rate</CardTitle>
                  <Building className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatPercent(admissionRate)}</div>
                  <p className="text-xs text-muted-foreground">Overall admission rate</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Median Earnings</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(medianEarnings)}</div>
                  <p className="text-xs text-muted-foreground">10 years after enrollment</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Student Body</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatNumber(studentSize)}</div>
                  <p className="text-xs text-muted-foreground">Total enrollment</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Retention Rate</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatPercent(school.retentionRate)}</div>
                  <p className="text-xs text-muted-foreground">Students returning after year 1</p>
                </CardContent>
              </Card>
            </div>

            {/* Tuition Details */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Tuition Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-muted-foreground">In-State Tuition</p>
                    <p className="text-xl font-semibold">{formatCurrency(school.tuitionInState)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Out-of-State Tuition</p>
                    <p className="text-xl font-semibold">{formatCurrency(school.tuitionOutOfState)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* External Links */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Resources</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-3">
                {school.website && (
                  <Button variant="outline" asChild className="gap-2">
                    <a
                      href={school.website.startsWith('http') ? school.website : `https://${school.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4" />
                      School Website
                    </a>
                  </Button>
                )}
                {/* Show a link to the College Scorecard page if an ID is available. */}
                {school.id && (
                  <Button variant="outline" asChild className="gap-2">
                    <a
                      href={`https://collegescorecard.ed.gov/school/?${school.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4" />
                      College Scorecard
                    </a>
                  </Button>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notes">
            <NotesEditor schoolId={school.id} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

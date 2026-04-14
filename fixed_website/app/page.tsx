'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/header';
import { SchoolForm } from '@/components/school-form';
import type { School, SavedSchool } from '@/lib/types';
import { getSavedSchools, saveSchool, removeSavedSchool, addToComparison, getComparisonIds } from '@/lib/storage';
import { calculateScore, formatCurrency, formatPercent, getScoreColor, getDataCompleteness } from '@/lib/scoring';
import { getPriorityWeights, getUserProfile } from '@/lib/storage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Plus, 
  Scale, 
  ClipboardList, 
  Sliders,
  ChevronRight,
  GraduationCap,
  MapPin,
  Building2,
  Trash2,
  ExternalLink,
  Edit,
  TrendingUp,
  Award,
  DollarSign
} from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const [savedSchools, setSavedSchools] = useState<SavedSchool[]>([]);
  const [comparisonIds, setComparisonIds] = useState<string[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState<School | undefined>();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    setSavedSchools(getSavedSchools());
    setComparisonIds(getComparisonIds());
  }, []);

  const handleSaveSchool = (school: School) => {
    saveSchool(school);
    setSavedSchools(getSavedSchools());
    setEditingSchool(undefined);
  };

  const handleRemoveSchool = (schoolId: string) => {
    if (confirm('Remove this school from your list?')) {
      removeSavedSchool(schoolId);
      setSavedSchools(getSavedSchools());
      setComparisonIds(getComparisonIds());
    }
  };

  const handleAddToComparison = (schoolId: string) => {
    if (addToComparison(schoolId)) {
      setComparisonIds(getComparisonIds());
    } else {
      alert('You can compare up to 4 schools at a time');
    }
  };

  const handleEditSchool = (school: School) => {
    setEditingSchool(school);
    setIsFormOpen(true);
  };

  const weights = isClient ? getPriorityWeights() : undefined;
  const profile = isClient ? getUserProfile() : undefined;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="mx-auto max-w-6xl px-4 py-8">
        {/* Hero Section */}
        <section className="mb-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                TransferCompare
              </h1>
              <p className="mt-2 text-muted-foreground">
                Your personal college comparison tool. Add schools, research data from official sources, and make informed decisions.
              </p>
            </div>
            <Button onClick={() => { setEditingSchool(undefined); setIsFormOpen(true); }} size="lg">
              <Plus className="mr-2 h-4 w-4" />
              Add School
            </Button>
          </div>
        </section>

        {/* Empty State */}
        {isClient && savedSchools.length === 0 && (
          <>
            <section className="mb-12">
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center py-12 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                    <GraduationCap className="h-8 w-8 text-primary" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">Start Your Research</h2>
                  <p className="mt-2 max-w-md text-muted-foreground">
                    Add schools you&apos;re considering and fill in data from official sources like 
                    college websites, Niche, US News, and College Navigator.
                  </p>
                  <Button className="mt-6" onClick={() => setIsFormOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Your First School
                  </Button>
                </CardContent>
              </Card>
            </section>

            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="border-border/50">
                <CardContent className="flex flex-col items-center p-6 text-center">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <Building2 className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">Your Data</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Curate accurate data from official .edu websites and trusted sources
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border/50">
                <CardContent className="flex flex-col items-center p-6 text-center">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <Scale className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">Side-by-Side Compare</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Compare up to 4 schools on 50+ data points in one view
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border/50">
                <CardContent className="flex flex-col items-center p-6 text-center">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <Sliders className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">Your Priorities</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Set what matters to YOU and get personalized match scores
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border/50">
                <CardContent className="flex flex-col items-center p-6 text-center">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <ClipboardList className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">Track Progress</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Monitor deadlines, materials, and application status
                  </p>
                </CardContent>
              </Card>
            </section>

            <section className="mt-12">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Where to Find Data</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  <a 
                    href="https://collegescorecard.ed.gov/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
                  >
                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">College Scorecard</p>
                      <p className="text-xs text-muted-foreground">Official US Dept of Education data</p>
                    </div>
                  </a>
                  <a 
                    href="https://niche.com/colleges/search/best-colleges/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
                  >
                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">Niche</p>
                      <p className="text-xs text-muted-foreground">Student reviews & grades</p>
                    </div>
                  </a>
                  <a 
                    href="https://www.usnews.com/best-colleges" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
                  >
                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">US News Rankings</p>
                      <p className="text-xs text-muted-foreground">National & program rankings</p>
                    </div>
                  </a>
                  <a 
                    href="https://nces.ed.gov/collegenavigator/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
                  >
                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">College Navigator</p>
                      <p className="text-xs text-muted-foreground">Detailed institutional data</p>
                    </div>
                  </a>
                </CardContent>
              </Card>
            </section>
          </>
        )}

        {/* Schools List */}
        {isClient && savedSchools.length > 0 && (
          <>
            <section className="mb-6 flex flex-wrap items-center gap-4">
              <Badge variant="secondary" className="text-sm">
                {savedSchools.length} {savedSchools.length === 1 ? 'school' : 'schools'} saved
              </Badge>
              {comparisonIds.length > 0 && (
                <Button variant="outline" size="sm" asChild>
                  <Link href="/compare">
                    Compare {comparisonIds.length} Schools
                    <ChevronRight className="ml-1 h-3 w-3" />
                  </Link>
                </Button>
              )}
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard">
                  Dashboard
                  <ChevronRight className="ml-1 h-3 w-3" />
                </Link>
              </Button>
            </section>

            <section className="grid gap-4">
              {savedSchools.map((saved) => {
                const school = saved.school;
                const score = weights && profile ? calculateScore(school, weights, profile) : null;
                const completeness = getDataCompleteness(school);
                const isInComparison = comparisonIds.includes(school.id);

                return (
                  <Card key={school.id} className="overflow-hidden">
                    <CardContent className="p-0">
                      <div className="flex flex-col lg:flex-row">
                        {/* Main Info */}
                        <div className="flex-1 p-4 sm:p-6">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <Link 
                                href={`/schools/${school.id}`}
                                className="text-xl font-semibold text-foreground hover:text-primary"
                              >
                                {school.name}
                              </Link>
                              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  {school.city}, {school.state}
                                </span>
                                <span className="text-border">|</span>
                                <span className="capitalize">{school.type.replace('-', ' ')}</span>
                                {school.isR1Research && (
                                  <>
                                    <span className="text-border">|</span>
                                    <Badge variant="secondary" className="text-xs">R1 Research</Badge>
                                  </>
                                )}
                              </div>
                            </div>
                            {score !== null && (
                              <div className="text-right">
                                <div className={`text-2xl font-bold ${getScoreColor(score)}`}>
                                  {score}
                                </div>
                                <div className="text-xs text-muted-foreground">Match Score</div>
                              </div>
                            )}
                          </div>

                          {/* Key Stats */}
                          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            <div className="rounded-lg bg-muted/50 p-2">
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <TrendingUp className="h-3 w-3" />
                                Transfer Rate
                              </div>
                              <div className="mt-1 font-semibold">
                                {formatPercent(school.transferAcceptanceRate)}
                              </div>
                            </div>
                            <div className="rounded-lg bg-muted/50 p-2">
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <DollarSign className="h-3 w-3" />
                                Net Price
                              </div>
                              <div className="mt-1 font-semibold">
                                {formatCurrency(school.avgNetPrice)}
                              </div>
                            </div>
                            <div className="rounded-lg bg-muted/50 p-2">
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Award className="h-3 w-3" />
                                Grad Rate
                              </div>
                              <div className="mt-1 font-semibold">
                                {formatPercent(school.graduationRate4Year || school.graduationRate6Year)}
                              </div>
                            </div>
                            <div className="rounded-lg bg-muted/50 p-2">
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <GraduationCap className="h-3 w-3" />
                                10yr Earnings
                              </div>
                              <div className="mt-1 font-semibold">
                                {formatCurrency(school.medianEarnings10Year)}
                              </div>
                            </div>
                          </div>

                          {/* Data Completeness */}
                          <div className="mt-4">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-muted-foreground">Data completeness</span>
                              <span className="font-medium">{completeness}%</span>
                            </div>
                            <Progress value={completeness} className="mt-1 h-1.5" />
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-row items-center gap-2 border-t p-4 lg:flex-col lg:border-l lg:border-t-0 lg:p-4">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 lg:w-full"
                            onClick={() => handleEditSchool(school)}
                          >
                            <Edit className="mr-1.5 h-3 w-3" />
                            Edit
                          </Button>
                          <Button
                            variant={isInComparison ? "secondary" : "outline"}
                            size="sm"
                            className="flex-1 lg:w-full"
                            onClick={() => handleAddToComparison(school.id)}
                            disabled={isInComparison}
                          >
                            <Scale className="mr-1.5 h-3 w-3" />
                            {isInComparison ? 'Added' : 'Compare'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => handleRemoveSchool(school.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </section>

            {/* Quick Add */}
            <section className="mt-6">
              <Button 
                variant="outline" 
                className="w-full border-dashed"
                onClick={() => { setEditingSchool(undefined); setIsFormOpen(true); }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Another School
              </Button>
            </section>
          </>
        )}

        {/* Footer */}
        <footer className="mt-16 border-t border-border pt-8 text-center">
          <p className="text-sm text-muted-foreground">
            All data is self-curated from official sources. 
            Verify information at official college websites before making decisions.
          </p>
        </footer>
      </main>

      {/* School Form Dialog */}
      <SchoolForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        initialData={editingSchool}
        onSave={handleSaveSchool}
      />
    </div>
  );
}

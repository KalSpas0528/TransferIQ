'use client';

import type { School, PriorityWeights, UserProfile } from '@/lib/types';
import { formatCurrency, formatPercent, formatNumber, calculateScore, compareMetric, getScoreColor, getCategoryScores } from '@/lib/scoring';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, ExternalLink, Star, Check, Minus } from 'lucide-react';
import Link from 'next/link';

interface ComparisonTableProps {
  schools: School[];
  weights: PriorityWeights;
  profile: UserProfile;
  onRemove?: (schoolId: string) => void;
}

interface MetricRow {
  label: string;
  category?: string;
  getValue: (school: School) => number | string | boolean | null;
  format: (value: number | string | boolean | null) => string;
  higherIsBetter: boolean;
  isBoolean?: boolean;
}

const formatBoolean = (v: number | string | boolean | null) => {
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  return '—';
};

const formatRating = (v: number | string | boolean | null) => {
  if (typeof v === 'number') return '★'.repeat(v) + '☆'.repeat(5 - v);
  return '—';
};

const formatGrade = (v: number | string | boolean | null) => {
  if (typeof v === 'string') return v;
  return '—';
};

const metrics: MetricRow[] = [
  // Transfer Specific
  { category: 'Transfer Info', label: 'Transfer Acceptance Rate', getValue: (s) => s.transferAcceptanceRate, format: (v) => formatPercent(v as number | null), higherIsBetter: true },
  { label: 'Average Transfer GPA', getValue: (s) => s.avgTransferGPA, format: (v) => v ? (v as number).toFixed(2) : '—', higherIsBetter: false },
  { label: 'Credits Accepted', getValue: (s) => s.transferCreditsAccepted, format: (v) => v ? String(v).charAt(0).toUpperCase() + String(v).slice(1) : '—', higherIsBetter: true },
  { label: 'Articulation Agreements', getValue: (s) => s.hasArticulationAgreements, format: formatBoolean, higherIsBetter: true, isBoolean: true },
  { label: 'Housing for Transfers', getValue: (s) => s.housingGuaranteedForTransfers, format: formatBoolean, higherIsBetter: true, isBoolean: true },
  
  // Costs
  { category: 'Costs', label: 'In-State Tuition', getValue: (s) => s.tuitionInState, format: (v) => formatCurrency(v as number | null), higherIsBetter: false },
  { label: 'Out-of-State Tuition', getValue: (s) => s.tuitionOutOfState, format: (v) => formatCurrency(v as number | null), higherIsBetter: false },
  { label: 'Room & Board', getValue: (s) => s.roomAndBoard, format: (v) => formatCurrency(v as number | null), higherIsBetter: false },
  { label: 'Avg Net Price (after aid)', getValue: (s) => s.avgNetPrice, format: (v) => formatCurrency(v as number | null), higherIsBetter: false },
  { label: 'Merit Scholarships for Transfers', getValue: (s) => s.meritScholarshipsForTransfers, format: formatBoolean, higherIsBetter: true, isBoolean: true },
  
  // Outcomes
  { category: 'Outcomes', label: '4-Year Graduation Rate', getValue: (s) => s.graduationRate4Year, format: (v) => formatPercent(v as number | null), higherIsBetter: true },
  { label: '6-Year Graduation Rate', getValue: (s) => s.graduationRate6Year, format: (v) => formatPercent(v as number | null), higherIsBetter: true },
  { label: 'Retention Rate', getValue: (s) => s.retentionRate, format: (v) => formatPercent(v as number | null), higherIsBetter: true },
  { label: 'Median Earnings (10yr)', getValue: (s) => s.medianEarnings10Year, format: (v) => formatCurrency(v as number | null), higherIsBetter: true },
  { label: 'Employment Rate', getValue: (s) => s.employmentRate, format: (v) => formatPercent(v as number | null), higherIsBetter: true },
  
  // Rankings & Recognition
  { category: 'Rankings', label: 'US News Ranking', getValue: (s) => s.usnewsRanking, format: (v) => v ? `#${v}` : '—', higherIsBetter: false },
  { label: 'Your Major Ranking', getValue: (s) => s.majorRanking, format: (v) => v ? `#${v}` : '—', higherIsBetter: false },
  { label: 'R1 Research University', getValue: (s) => s.isR1Research, format: formatBoolean, higherIsBetter: true, isBoolean: true },
  { label: 'Niche Grade', getValue: (s) => s.nicheGrade, format: formatGrade, higherIsBetter: true },
  
  // Campus Life
  { category: 'Campus Life', label: 'Housing Rating', getValue: (s) => s.housingRating, format: formatRating, higherIsBetter: true },
  { label: 'Food Rating', getValue: (s) => s.foodRating, format: formatRating, higherIsBetter: true },
  { label: 'Campus Safety', getValue: (s) => s.campusSafetyRating, format: formatRating, higherIsBetter: true },
  { label: 'Social Life', getValue: (s) => s.socialLifeRating, format: formatRating, higherIsBetter: true },
  { label: 'Greek Life', getValue: (s) => s.greekLife, format: formatBoolean, higherIsBetter: true, isBoolean: true },
  
  // Academics
  { category: 'Academics', label: 'Student-Faculty Ratio', getValue: (s) => s.studentFacultyRatio, format: (v) => v ? String(v) : '—', higherIsBetter: false },
  { label: 'Avg Class Size', getValue: (s) => s.avgClassSize, format: (v) => v ? String(v) : '—', higherIsBetter: false },
  { label: 'Undergraduate Focus', getValue: (s) => s.undergraduateFocus, format: formatBoolean, higherIsBetter: true, isBoolean: true },
  
  // Location
  { category: 'Location', label: 'Setting', getValue: (s) => s.setting, format: (v) => v ? String(v).charAt(0).toUpperCase() + String(v).slice(1).replace('-', ' ') : '—', higherIsBetter: true },
  { label: 'Climate', getValue: (s) => s.climate, format: (v) => v ? String(v).charAt(0).toUpperCase() + String(v).slice(1) : '—', higherIsBetter: true },
  { label: 'Near Major City', getValue: (s) => s.nearMajorCity, format: formatBoolean, higherIsBetter: true, isBoolean: true },
  { label: 'Public Transit', getValue: (s) => s.publicTransit, format: formatBoolean, higherIsBetter: true, isBoolean: true },
  { label: 'Distance from Home', getValue: (s) => s.distanceFromHome, format: (v) => v ? `${formatNumber(v as number)} mi` : '—', higherIsBetter: false },
  
  // Size
  { category: 'School Size', label: 'Student Population', getValue: (s) => s.studentPopulation, format: (v) => formatNumber(v as number | null), higherIsBetter: true },
  { label: 'Size Category', getValue: (s) => s.size, format: (v) => v ? String(v).charAt(0).toUpperCase() + String(v).slice(1).replace('-', ' ') : '—', higherIsBetter: true },
];

export function ComparisonTable({ schools, weights, profile, onRemove }: ComparisonTableProps) {
  if (schools.length === 0) {
    return null;
  }

  // Calculate scores for each school
  const scores = schools.map((school) => ({
    id: school.id,
    score: calculateScore(school, weights, profile),
    categoryScores: getCategoryScores(school, profile),
  }));

  // Find best score
  const bestScore = Math.max(...scores.map((s) => s.score));

  let currentCategory = '';

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-muted/50">
            <th className="sticky left-0 z-10 bg-muted/50 p-3 text-left text-sm font-medium text-muted-foreground">
              Metric
            </th>
            {schools.map((school) => (
              <th key={school.id} className="min-w-[200px] p-3">
                <div className="flex flex-col items-center gap-2">
                  <div className="flex items-center gap-2">
                    <Link 
                      href={`/schools/${school.id}`}
                      className="text-sm font-semibold text-foreground hover:text-primary transition-colors"
                    >
                      {school.name}
                    </Link>
                    {onRemove && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => onRemove(school.id)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {school.city}, {school.state}
                  </span>
                  {school.isR1Research && (
                    <Badge variant="secondary" className="text-xs">R1 Research</Badge>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {/* Overall Score Row */}
          <tr className="border-t border-border bg-primary/5">
            <td className="sticky left-0 z-10 bg-primary/5 p-3 text-sm font-bold text-foreground">
              Overall Match Score
            </td>
            {schools.map((school) => {
              const scoreData = scores.find((s) => s.id === school.id);
              const score = scoreData?.score ?? 0;
              const isBest = score === bestScore && schools.length > 1;
              
              return (
                <td key={school.id} className="p-3 text-center">
                  <div
                    className={cn(
                      'mx-auto flex h-14 w-14 items-center justify-center rounded-full text-xl font-bold',
                      isBest ? 'bg-emerald-100 text-emerald-700 ring-2 ring-emerald-500 dark:bg-emerald-900/50 dark:text-emerald-400' : 'bg-secondary',
                      getScoreColor(score)
                    )}
                  >
                    {score}
                  </div>
                  {isBest && (
                    <Badge className="mt-2 bg-emerald-500">Best Match</Badge>
                  )}
                </td>
              );
            })}
          </tr>

          {/* Metric Rows */}
          {metrics.map((metric, index) => {
            const showCategory = metric.category && metric.category !== currentCategory;
            if (metric.category) currentCategory = metric.category;
            
            const ranking = !metric.isBoolean 
              ? compareMetric(schools, (s) => {
                  const val = metric.getValue(s);
                  return typeof val === 'number' ? val : null;
                }, metric.higherIsBetter)
              : null;
            
            return (
              <>
                {showCategory && (
                  <tr key={`cat-${metric.category}`} className="bg-muted/30">
                    <td colSpan={schools.length + 1} className="p-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {metric.category}
                    </td>
                  </tr>
                )}
                <tr key={`${metric.label}-${index}`} className="border-t border-border hover:bg-muted/20">
                  <td className="sticky left-0 z-10 bg-background p-3 text-sm font-medium text-foreground">
                    {metric.label}
                  </td>
                  {schools.map((school) => {
                    const value = metric.getValue(school);
                    const rank = ranking?.get(school.id);
                    const isBest = rank?.isBest ?? false;
                    const isWorst = rank?.isWorst ?? false;
                    
                    // For boolean values
                    if (metric.isBoolean) {
                      return (
                        <td
                          key={school.id}
                          className={cn(
                            'p-3 text-center text-sm',
                            value === true && 'text-emerald-600 dark:text-emerald-400',
                            value === false && 'text-muted-foreground'
                          )}
                        >
                          {value === true ? (
                            <Check className="mx-auto h-5 w-5" />
                          ) : value === false ? (
                            <Minus className="mx-auto h-4 w-4" />
                          ) : (
                            '—'
                          )}
                        </td>
                      );
                    }
                    
                    return (
                      <td
                        key={school.id}
                        className={cn(
                          'p-3 text-center text-sm',
                          isBest && 'bg-emerald-50 font-medium text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400',
                          isWorst && schools.length > 2 && 'bg-red-50/50 text-red-700 dark:bg-red-900/10 dark:text-red-400'
                        )}
                      >
                        {metric.format(value)}
                        {isBest && <Star className="ml-1 inline h-3 w-3" />}
                      </td>
                    );
                  })}
                </tr>
              </>
            );
          })}

          {/* Links Row */}
          <tr className="border-t-2 border-border">
            <td className="sticky left-0 z-10 bg-background p-3 text-sm font-medium text-foreground">
              Actions
            </td>
            {schools.map((school) => (
              <td key={school.id} className="p-3 text-center">
                <div className="flex justify-center gap-2">
                  <Link href={`/schools/${school.id}`}>
                    <Button variant="outline" size="sm">
                      Details
                    </Button>
                  </Link>
                  {school.website && (
                    <a
                      href={school.website.startsWith('http') ? school.website : `https://${school.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="ghost" size="sm">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </a>
                  )}
                </div>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

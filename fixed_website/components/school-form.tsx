"use client";

import { useState } from "react";
import { School, createBlankSchool, generateSchoolId } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  GraduationCap,
  DollarSign,
  Building2,
  MapPin,
  Star,
  Calendar,
  Info,
} from "lucide-react";

interface SchoolFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: School;
  onSave: (school: School) => void;
}

const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY", "DC"
];

export function SchoolForm({ open, onOpenChange, initialData, onSave }: SchoolFormProps) {
  const [school, setSchool] = useState<School>(initialData || createBlankSchool());
  const [activeTab, setActiveTab] = useState("basic");

  const handleSave = () => {
    if (!school.name.trim()) {
      alert("Please enter a school name");
      return;
    }
    
    const finalSchool = {
      ...school,
      id: initialData?.id || generateSchoolId(school.name),
      dataLastUpdated: new Date().toISOString().split('T')[0],
    };
    
    onSave(finalSchool);
    onOpenChange(false);
    setSchool(createBlankSchool());
  };

  const update = <K extends keyof School>(key: K, value: School[K]) => {
    setSchool(prev => ({ ...prev, [key]: value }));
  };

  const parseNumber = (value: string): number | null => {
    const num = parseFloat(value.replace(/[^0-9.-]/g, ''));
    return isNaN(num) ? null : num;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {initialData ? "Edit School" : "Add New School"}
          </DialogTitle>
          <DialogDescription>
            Fill in the data you&apos;ve researched from official sources. You can always come back to add more later.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
          <TabsList className="grid grid-cols-6 w-full">
            <TabsTrigger value="basic" className="text-xs">
              <Info className="h-3 w-3 mr-1" />
              Basic
            </TabsTrigger>
            <TabsTrigger value="admissions" className="text-xs">
              <GraduationCap className="h-3 w-3 mr-1" />
              Admissions
            </TabsTrigger>
            <TabsTrigger value="costs" className="text-xs">
              <DollarSign className="h-3 w-3 mr-1" />
              Costs
            </TabsTrigger>
            <TabsTrigger value="outcomes" className="text-xs">
              <Star className="h-3 w-3 mr-1" />
              Outcomes
            </TabsTrigger>
            <TabsTrigger value="campus" className="text-xs">
              <Building2 className="h-3 w-3 mr-1" />
              Campus
            </TabsTrigger>
            <TabsTrigger value="location" className="text-xs">
              <MapPin className="h-3 w-3 mr-1" />
              Location
            </TabsTrigger>
          </TabsList>

          {/* Basic Info */}
          <TabsContent value="basic" className="space-y-4 mt-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">School Information</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label htmlFor="name">School Name *</Label>
                    <Input
                      id="name"
                      value={school.name}
                      onChange={(e) => update("name", e.target.value)}
                      placeholder="e.g., University of California, Berkeley"
                    />
                  </div>
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={school.city}
                      onChange={(e) => update("city", e.target.value)}
                      placeholder="e.g., Berkeley"
                    />
                  </div>
                  <div>
                    <Label htmlFor="state">State</Label>
                    <Select value={school.state} onValueChange={(v) => update("state", v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent>
                        {US_STATES.map(state => (
                          <SelectItem key={state} value={state}>{state}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-2">
                    <Label htmlFor="website">Website URL</Label>
                    <Input
                      id="website"
                      value={school.website}
                      onChange={(e) => update("website", e.target.value)}
                      placeholder="https://www.berkeley.edu"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Classification</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Institution Type</Label>
                    <Select value={school.type} onValueChange={(v: School["type"]) => update("type", v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="public">Public</SelectItem>
                        <SelectItem value="private-nonprofit">Private Non-Profit</SelectItem>
                        <SelectItem value="private-for-profit">Private For-Profit</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Setting</Label>
                    <Select value={school.setting} onValueChange={(v: School["setting"]) => update("setting", v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="urban">Urban</SelectItem>
                        <SelectItem value="suburban">Suburban</SelectItem>
                        <SelectItem value="rural">Rural</SelectItem>
                        <SelectItem value="college-town">College Town</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Size</Label>
                    <Select value={school.size} onValueChange={(v: School["size"]) => update("size", v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="small">Small (&lt;5,000)</SelectItem>
                        <SelectItem value="medium">Medium (5,000-15,000)</SelectItem>
                        <SelectItem value="large">Large (15,000-30,000)</SelectItem>
                        <SelectItem value="very-large">Very Large (30,000+)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="studentPop">Student Population</Label>
                    <Input
                      id="studentPop"
                      type="number"
                      value={school.studentPopulation || ""}
                      onChange={(e) => update("studentPopulation", parseNumber(e.target.value))}
                      placeholder="e.g., 32000"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Rankings & Recognition</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Accreditation</Label>
                    <Select value={school.accreditation} onValueChange={(v: School["accreditation"]) => update("accreditation", v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="regional">Regional (Standard)</SelectItem>
                        <SelectItem value="national">National</SelectItem>
                        <SelectItem value="unaccredited">Unaccredited</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Ranking Category</Label>
                    <Select 
                      value={school.rankingCategory || "none"} 
                      onValueChange={(v) => update("rankingCategory", v === "none" ? null : v as School["rankingCategory"])}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Not Ranked</SelectItem>
                        <SelectItem value="national-university">National University</SelectItem>
                        <SelectItem value="national-lac">National Liberal Arts</SelectItem>
                        <SelectItem value="regional-university">Regional University</SelectItem>
                        <SelectItem value="regional-college">Regional College</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="ranking">US News Ranking #</Label>
                    <Input
                      id="ranking"
                      type="number"
                      value={school.usnewsRanking || ""}
                      onChange={(e) => update("usnewsRanking", parseNumber(e.target.value))}
                      placeholder="e.g., 22"
                    />
                  </div>
                  <div className="flex items-center gap-3 pt-6">
                    <Switch
                      checked={school.isR1Research}
                      onCheckedChange={(v) => update("isR1Research", v)}
                    />
                    <Label>R1 Research University</Label>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Admissions */}
          <TabsContent value="admissions" className="space-y-4 mt-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Acceptance Rates</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="overallRate">Overall Acceptance Rate (%)</Label>
                    <Input
                      id="overallRate"
                      type="number"
                      min="0"
                      max="100"
                      value={school.overallAcceptanceRate || ""}
                      onChange={(e) => update("overallAcceptanceRate", parseNumber(e.target.value))}
                      placeholder="e.g., 14"
                    />
                  </div>
                  <div>
                    <Label htmlFor="transferRate">Transfer Acceptance Rate (%)</Label>
                    <Input
                      id="transferRate"
                      type="number"
                      min="0"
                      max="100"
                      value={school.transferAcceptanceRate || ""}
                      onChange={(e) => update("transferAcceptanceRate", parseNumber(e.target.value))}
                      placeholder="e.g., 24"
                    />
                  </div>
                  <div>
                    <Label htmlFor="avgGPA">Average Transfer GPA</Label>
                    <Input
                      id="avgGPA"
                      type="number"
                      step="0.01"
                      min="0"
                      max="4"
                      value={school.avgTransferGPA || ""}
                      onChange={(e) => update("avgTransferGPA", parseNumber(e.target.value))}
                      placeholder="e.g., 3.5"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Credit Transfer Policy</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Credits Accepted</Label>
                    <Select 
                      value={school.transferCreditsAccepted || "none"} 
                      onValueChange={(v) => update("transferCreditsAccepted", v === "none" ? null : v as School["transferCreditsAccepted"])}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select policy" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Unknown</SelectItem>
                        <SelectItem value="generous">Generous (60+ credits)</SelectItem>
                        <SelectItem value="moderate">Moderate (30-60 credits)</SelectItem>
                        <SelectItem value="strict">Strict (&lt;30 credits)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center gap-3 pt-6">
                    <Switch
                      checked={school.hasArticulationAgreements}
                      onCheckedChange={(v) => update("hasArticulationAgreements", v)}
                    />
                    <Label>Has Articulation Agreements</Label>
                  </div>
                </div>
                <div>
                  <Label htmlFor="articulationNotes">Transfer/Articulation Notes</Label>
                  <Textarea
                    id="articulationNotes"
                    value={school.articulationNotes}
                    onChange={(e) => update("articulationNotes", e.target.value)}
                    placeholder="e.g., TAG program with California CCs, accepts IGETC..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Important Deadlines
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="fallDeadline">Fall Transfer Deadline</Label>
                    <Input
                      id="fallDeadline"
                      type="date"
                      value={school.transferDeadlineFall || ""}
                      onChange={(e) => update("transferDeadlineFall", e.target.value || null)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="springDeadline">Spring Transfer Deadline</Label>
                    <Input
                      id="springDeadline"
                      type="date"
                      value={school.transferDeadlineSpring || ""}
                      onChange={(e) => update("transferDeadlineSpring", e.target.value || null)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="priorityDeadline">Priority Deadline</Label>
                    <Input
                      id="priorityDeadline"
                      type="date"
                      value={school.priorityDeadline || ""}
                      onChange={(e) => update("priorityDeadline", e.target.value || null)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Costs */}
          <TabsContent value="costs" className="space-y-4 mt-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Tuition & Fees</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="tuitionIn">In-State Tuition ($/year)</Label>
                    <Input
                      id="tuitionIn"
                      type="number"
                      value={school.tuitionInState || ""}
                      onChange={(e) => update("tuitionInState", parseNumber(e.target.value))}
                      placeholder="e.g., 14312"
                    />
                  </div>
                  <div>
                    <Label htmlFor="tuitionOut">Out-of-State Tuition ($/year)</Label>
                    <Input
                      id="tuitionOut"
                      type="number"
                      value={school.tuitionOutOfState || ""}
                      onChange={(e) => update("tuitionOutOfState", parseNumber(e.target.value))}
                      placeholder="e.g., 44066"
                    />
                  </div>
                  <div>
                    <Label htmlFor="roomBoard">Room & Board ($/year)</Label>
                    <Input
                      id="roomBoard"
                      type="number"
                      value={school.roomAndBoard || ""}
                      onChange={(e) => update("roomAndBoard", parseNumber(e.target.value))}
                      placeholder="e.g., 18000"
                    />
                  </div>
                  <div>
                    <Label htmlFor="netPrice">Average Net Price After Aid ($/year)</Label>
                    <Input
                      id="netPrice"
                      type="number"
                      value={school.avgNetPrice || ""}
                      onChange={(e) => update("avgNetPrice", parseNumber(e.target.value))}
                      placeholder="e.g., 18500"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Financial Aid for Transfers</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="transferAid">Avg Aid for Transfers ($/year)</Label>
                    <Input
                      id="transferAid"
                      type="number"
                      value={school.avgTransferAid || ""}
                      onChange={(e) => update("avgTransferAid", parseNumber(e.target.value))}
                      placeholder="e.g., 12000"
                    />
                  </div>
                  <div className="flex items-center gap-3 pt-6">
                    <Switch
                      checked={school.meritScholarshipsForTransfers}
                      onCheckedChange={(v) => update("meritScholarshipsForTransfers", v)}
                    />
                    <Label>Merit Scholarships for Transfers</Label>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Outcomes */}
          <TabsContent value="outcomes" className="space-y-4 mt-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Graduation & Retention</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="grad4">4-Year Graduation Rate (%)</Label>
                    <Input
                      id="grad4"
                      type="number"
                      min="0"
                      max="100"
                      value={school.graduationRate4Year || ""}
                      onChange={(e) => update("graduationRate4Year", parseNumber(e.target.value))}
                      placeholder="e.g., 76"
                    />
                  </div>
                  <div>
                    <Label htmlFor="grad6">6-Year Graduation Rate (%)</Label>
                    <Input
                      id="grad6"
                      type="number"
                      min="0"
                      max="100"
                      value={school.graduationRate6Year || ""}
                      onChange={(e) => update("graduationRate6Year", parseNumber(e.target.value))}
                      placeholder="e.g., 93"
                    />
                  </div>
                  <div>
                    <Label htmlFor="retention">Retention Rate (%)</Label>
                    <Input
                      id="retention"
                      type="number"
                      min="0"
                      max="100"
                      value={school.retentionRate || ""}
                      onChange={(e) => update("retentionRate", parseNumber(e.target.value))}
                      placeholder="e.g., 97"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Post-Graduation Outcomes</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="earnings6">Median Earnings (6yr, $/year)</Label>
                    <Input
                      id="earnings6"
                      type="number"
                      value={school.medianEarnings6Year || ""}
                      onChange={(e) => update("medianEarnings6Year", parseNumber(e.target.value))}
                      placeholder="e.g., 55000"
                    />
                  </div>
                  <div>
                    <Label htmlFor="earnings10">Median Earnings (10yr, $/year)</Label>
                    <Input
                      id="earnings10"
                      type="number"
                      value={school.medianEarnings10Year || ""}
                      onChange={(e) => update("medianEarnings10Year", parseNumber(e.target.value))}
                      placeholder="e.g., 82000"
                    />
                  </div>
                  <div>
                    <Label htmlFor="employment">Employment Rate (%)</Label>
                    <Input
                      id="employment"
                      type="number"
                      min="0"
                      max="100"
                      value={school.employmentRate || ""}
                      onChange={(e) => update("employmentRate", parseNumber(e.target.value))}
                      placeholder="e.g., 94"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Reviews & Ratings</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>Niche Grade</Label>
                    <Select 
                      value={school.nicheGrade || "none"} 
                      onValueChange={(v) => update("nicheGrade", v === "none" ? null : v)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select grade" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Unknown</SelectItem>
                        <SelectItem value="A+">A+</SelectItem>
                        <SelectItem value="A">A</SelectItem>
                        <SelectItem value="A-">A-</SelectItem>
                        <SelectItem value="B+">B+</SelectItem>
                        <SelectItem value="B">B</SelectItem>
                        <SelectItem value="B-">B-</SelectItem>
                        <SelectItem value="C+">C+</SelectItem>
                        <SelectItem value="C">C</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="overallReview">Overall Review (1-5)</Label>
                    <Input
                      id="overallReview"
                      type="number"
                      min="1"
                      max="5"
                      step="0.1"
                      value={school.overallReviewScore || ""}
                      onChange={(e) => update("overallReviewScore", parseNumber(e.target.value))}
                      placeholder="e.g., 4.2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="valueReview">Value Rating (1-5)</Label>
                    <Input
                      id="valueReview"
                      type="number"
                      min="1"
                      max="5"
                      step="0.1"
                      value={school.valueReviewScore || ""}
                      onChange={(e) => update("valueReviewScore", parseNumber(e.target.value))}
                      placeholder="e.g., 3.8"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Campus Life */}
          <TabsContent value="campus" className="space-y-4 mt-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Housing & Dining</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Housing Rating (1-5 stars)</Label>
                    <Select 
                      value={school.housingRating?.toString() || "none"} 
                      onValueChange={(v) => update("housingRating", v === "none" ? null : parseInt(v) as 1|2|3|4|5)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select rating" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Not rated</SelectItem>
                        <SelectItem value="5">5 - Excellent</SelectItem>
                        <SelectItem value="4">4 - Good</SelectItem>
                        <SelectItem value="3">3 - Average</SelectItem>
                        <SelectItem value="2">2 - Below Average</SelectItem>
                        <SelectItem value="1">1 - Poor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center gap-3 pt-6">
                    <Switch
                      checked={school.housingGuaranteedForTransfers}
                      onCheckedChange={(v) => update("housingGuaranteedForTransfers", v)}
                    />
                    <Label>Housing Guaranteed for Transfers</Label>
                  </div>
                  <div>
                    <Label>Food Rating (1-5 stars)</Label>
                    <Select 
                      value={school.foodRating?.toString() || "none"} 
                      onValueChange={(v) => update("foodRating", v === "none" ? null : parseInt(v) as 1|2|3|4|5)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select rating" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Not rated</SelectItem>
                        <SelectItem value="5">5 - Excellent</SelectItem>
                        <SelectItem value="4">4 - Good</SelectItem>
                        <SelectItem value="3">3 - Average</SelectItem>
                        <SelectItem value="2">2 - Below Average</SelectItem>
                        <SelectItem value="1">1 - Poor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Campus Safety Rating (1-5 stars)</Label>
                    <Select 
                      value={school.campusSafetyRating?.toString() || "none"} 
                      onValueChange={(v) => update("campusSafetyRating", v === "none" ? null : parseInt(v) as 1|2|3|4|5)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select rating" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Not rated</SelectItem>
                        <SelectItem value="5">5 - Very Safe</SelectItem>
                        <SelectItem value="4">4 - Safe</SelectItem>
                        <SelectItem value="3">3 - Average</SelectItem>
                        <SelectItem value="2">2 - Concerning</SelectItem>
                        <SelectItem value="1">1 - Unsafe</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Social Life</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Social Life Rating (1-5 stars)</Label>
                    <Select 
                      value={school.socialLifeRating?.toString() || "none"} 
                      onValueChange={(v) => update("socialLifeRating", v === "none" ? null : parseInt(v) as 1|2|3|4|5)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select rating" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Not rated</SelectItem>
                        <SelectItem value="5">5 - Very Active</SelectItem>
                        <SelectItem value="4">4 - Active</SelectItem>
                        <SelectItem value="3">3 - Moderate</SelectItem>
                        <SelectItem value="2">2 - Quiet</SelectItem>
                        <SelectItem value="1">1 - Very Quiet</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center gap-3 pt-6">
                    <Switch
                      checked={school.greekLife}
                      onCheckedChange={(v) => update("greekLife", v)}
                    />
                    <Label>Has Greek Life</Label>
                  </div>
                  {school.greekLife && (
                    <div>
                      <Label htmlFor="greekPct">Greek Participation (%)</Label>
                      <Input
                        id="greekPct"
                        type="number"
                        min="0"
                        max="100"
                        value={school.greekParticipation || ""}
                        onChange={(e) => update("greekParticipation", parseNumber(e.target.value))}
                        placeholder="e.g., 15"
                      />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Academics</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="ratio">Student-Faculty Ratio</Label>
                    <Input
                      id="ratio"
                      value={school.studentFacultyRatio || ""}
                      onChange={(e) => update("studentFacultyRatio", e.target.value || null)}
                      placeholder="e.g., 16:1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="classSize">Average Class Size</Label>
                    <Input
                      id="classSize"
                      type="number"
                      value={school.avgClassSize || ""}
                      onChange={(e) => update("avgClassSize", parseNumber(e.target.value))}
                      placeholder="e.g., 28"
                    />
                  </div>
                  <div>
                    <Label htmlFor="majorRank">Your Major&apos;s Ranking #</Label>
                    <Input
                      id="majorRank"
                      type="number"
                      value={school.majorRanking || ""}
                      onChange={(e) => update("majorRanking", parseNumber(e.target.value))}
                      placeholder="e.g., 5"
                    />
                  </div>
                  <div className="flex items-center gap-3 pt-6">
                    <Switch
                      checked={school.undergraduateFocus}
                      onCheckedChange={(v) => update("undergraduateFocus", v)}
                    />
                    <Label>Undergraduate Focused</Label>
                  </div>
                </div>
                <div>
                  <Label htmlFor="majorNotes">Notes About Your Major</Label>
                  <Textarea
                    id="majorNotes"
                    value={school.majorNotes}
                    onChange={(e) => update("majorNotes", e.target.value)}
                    placeholder="e.g., Strong research opportunities, industry connections..."
                    rows={2}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Location */}
          <TabsContent value="location" className="space-y-4 mt-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Location Details</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="distance">Distance from Home (miles)</Label>
                    <Input
                      id="distance"
                      type="number"
                      value={school.distanceFromHome || ""}
                      onChange={(e) => update("distanceFromHome", parseNumber(e.target.value))}
                      placeholder="e.g., 350"
                    />
                  </div>
                  <div>
                    <Label>Climate</Label>
                    <Select value={school.climate} onValueChange={(v: School["climate"]) => update("climate", v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="warm">Warm Year-Round</SelectItem>
                        <SelectItem value="moderate">Moderate/Mild</SelectItem>
                        <SelectItem value="cold">Cold Winters</SelectItem>
                        <SelectItem value="varied">Four Seasons</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex flex-wrap gap-6">
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={school.nearMajorCity}
                      onCheckedChange={(v) => update("nearMajorCity", v)}
                    />
                    <Label>Near Major City</Label>
                  </div>
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={school.publicTransit}
                      onCheckedChange={(v) => update("publicTransit", v)}
                    />
                    <Label>Good Public Transit</Label>
                  </div>
                </div>
                <div>
                  <Label htmlFor="locationReview">Location Rating (1-5)</Label>
                  <Input
                    id="locationReview"
                    type="number"
                    min="1"
                    max="5"
                    step="0.1"
                    value={school.locationReviewScore || ""}
                    onChange={(e) => update("locationReviewScore", parseNumber(e.target.value))}
                    placeholder="e.g., 4.5"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Data Sources</CardTitle>
              </CardHeader>
              <CardContent>
                <div>
                  <Label htmlFor="sources">Where did you get this data?</Label>
                  <Textarea
                    id="sources"
                    value={school.sources}
                    onChange={(e) => update("sources", e.target.value)}
                    placeholder="e.g., Official website, Niche.com, US News, College Navigator..."
                    rows={2}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Keeping track of sources helps verify accuracy later
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            {initialData ? "Save Changes" : "Add School"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

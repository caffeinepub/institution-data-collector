import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { InstitutionRecord } from "@/types/institution";
import {
  Award,
  Building2,
  Calendar,
  ChevronDown,
  ChevronUp,
  Eye,
  FileSpreadsheet,
  MapPin,
  Search,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

interface Props {
  records: InstitutionRecord[];
}

const TYPE_COLORS: Record<string, string> = {
  Engineering: "bg-blue-100 text-blue-800 border-blue-200",
  Medical: "bg-red-100 text-red-800 border-red-200",
  Arts: "bg-purple-100 text-purple-800 border-purple-200",
  Science: "bg-green-100 text-green-800 border-green-200",
  Commerce: "bg-yellow-100 text-yellow-800 border-yellow-200",
  Polytechnic: "bg-orange-100 text-orange-800 border-orange-200",
  Other: "bg-gray-100 text-gray-800 border-gray-200",
};

function DetailRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="grid grid-cols-[160px_1fr] gap-2 py-1">
      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        {label}
      </span>
      <span className="text-sm text-foreground">{value}</span>
    </div>
  );
}

function RecordDetail({ record }: { record: InstitutionRecord }) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.25 }}
      className="overflow-hidden"
    >
      <div className="bg-muted/40 border-t border-border p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-1">
          {/* Contact */}
          <div>
            <p className="text-xs font-semibold text-accent uppercase tracking-wider mb-2">
              Contact
            </p>
            <DetailRow label="Phone" value={record.phone} />
            <DetailRow label="Email" value={record.email} />
            <DetailRow label="Website" value={record.website} />
            <DetailRow label="Principal" value={record.principalName} />
          </div>

          {/* Academic */}
          <div>
            <p className="text-xs font-semibold text-accent uppercase tracking-wider mb-2">
              Academic
            </p>
            <DetailRow
              label="Accreditation"
              value={record.accreditationStatus}
            />
            <DetailRow label="NAAC Grade" value={record.naacGrade} />
            <DetailRow
              label="Departments"
              value={record.departments.filter(Boolean).join(", ")}
            />
            <DetailRow
              label="Courses"
              value={record.coursesOffered.filter(Boolean).join(", ")}
            />
          </div>

          {/* Registration */}
          <div>
            <p className="text-xs font-semibold text-accent uppercase tracking-wider mb-2">
              Registration
            </p>
            <DetailRow label="Reg. Number" value={record.registrationNumber} />
            <DetailRow
              label="AICTE Number"
              value={record.aicteApprovalNumber}
            />
            <DetailRow
              label="AICTE Status"
              value={record.aicteApprovalStatus}
            />
            <DetailRow
              label="Affiliation"
              value={record.affiliatedUniversityName}
            />
            <DetailRow label="Affil. Type" value={record.affiliationType} />
          </div>
        </div>

        {/* Branch Intake */}
        {record.branchIntake.some((b) => b.branchName) && (
          <>
            <Separator className="my-3" />
            <p className="text-xs font-semibold text-accent uppercase tracking-wider mb-2">
              Branch-wise Intake
            </p>
            <div className="flex flex-wrap gap-2">
              {record.branchIntake
                .filter((b) => b.branchName)
                .map((b, i) => (
                  <div
                    key={`${b.branchName}-${i}`}
                    className="bg-card border border-border rounded-md px-3 py-1.5 text-sm"
                  >
                    <span className="font-medium">{b.branchName}</span>
                    {b.approvedIntake && (
                      <span className="text-muted-foreground ml-2">
                        ({b.approvedIntake} seats)
                      </span>
                    )}
                  </div>
                ))}
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}

export function RecordsPage({ records }: Props) {
  const [search, setSearch] = useState("");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const filtered = records.filter(
    (r) =>
      r.institutionName.toLowerCase().includes(search.toLowerCase()) ||
      r.city.toLowerCase().includes(search.toLowerCase()) ||
      r.state.toLowerCase().includes(search.toLowerCase()) ||
      r.institutionType.toLowerCase().includes(search.toLowerCase()),
  );

  const toggleRow = (id: string) =>
    setExpandedRow((prev) => (prev === id ? null : id));

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="max-w-6xl mx-auto py-8 px-4"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Submitted Records
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {records.length} institution{records.length !== 1 ? "s" : ""}{" "}
            registered
          </p>
        </div>

        <div className="relative max-w-xs w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, city, state..."
            className="pl-9"
            data-ocid="records.search_input"
          />
        </div>
      </div>

      {/* Stats cards */}
      {records.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatsCard
            icon={Building2}
            label="Total Institutions"
            value={records.length.toString()}
          />
          <StatsCard
            icon={MapPin}
            label="States Covered"
            value={new Set(
              records.map((r) => r.state).filter(Boolean),
            ).size.toString()}
          />
          <StatsCard
            icon={Award}
            label="NAAC Accredited"
            value={records
              .filter(
                (r) =>
                  r.accreditationStatus === "NAAC" ||
                  r.accreditationStatus === "Both",
              )
              .length.toString()}
          />
          <StatsCard
            icon={Users}
            label="Total Intake"
            value={records
              .reduce(
                (s, r) => s + (Number.parseInt(r.totalSanctionedIntake) || 0),
                0,
              )
              .toLocaleString()}
          />
        </div>
      )}

      {/* Table */}
      {filtered.length === 0 ? (
        <Card className="section-card" data-ocid="records.empty_state">
          <CardContent className="py-16 text-center">
            <FileSpreadsheet className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <p className="font-medium text-foreground mb-1">
              {records.length === 0 ? "No records yet" : "No matching records"}
            </p>
            <p className="text-sm text-muted-foreground">
              {records.length === 0
                ? "Submit the form to see institution records here."
                : "Try a different search term."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="section-card overflow-hidden">
          <div className="overflow-x-auto">
            <Table data-ocid="records.table">
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-[80px] font-semibold">ID</TableHead>
                  <TableHead className="font-semibold">
                    Institution Name
                  </TableHead>
                  <TableHead className="font-semibold">Type</TableHead>
                  <TableHead className="font-semibold">City</TableHead>
                  <TableHead className="font-semibold">State</TableHead>
                  <TableHead className="font-semibold">Submitted At</TableHead>
                  <TableHead className="w-[80px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((record, idx) => (
                  <>
                    <TableRow
                      key={record.id}
                      className="cursor-pointer hover:bg-muted/40 transition-colors"
                      onClick={() => toggleRow(record.id)}
                      data-ocid={`records.row.${idx + 1}`}
                    >
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {record.id.split("-")[1]?.slice(-6)}
                      </TableCell>
                      <TableCell className="font-medium max-w-[220px] truncate">
                        {record.institutionName}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${TYPE_COLORS[record.institutionType] || TYPE_COLORS.Other}`}
                        >
                          {record.institutionType || "—"}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm">
                        {record.city || "—"}
                      </TableCell>
                      <TableCell className="text-sm">
                        {record.state || "—"}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(record.submittedAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          data-ocid={`records.item.${idx + 1}.button`}
                        >
                          {expandedRow === record.id ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </Button>
                      </TableCell>
                    </TableRow>
                    <TableRow
                      key={`${record.id}-detail`}
                      className="hover:bg-transparent p-0"
                    >
                      <TableCell colSpan={7} className="p-0">
                        <AnimatePresence>
                          {expandedRow === record.id && (
                            <RecordDetail record={record} />
                          )}
                        </AnimatePresence>
                      </TableCell>
                    </TableRow>
                  </>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </motion.div>
  );
}

function StatsCard({
  icon: Icon,
  label,
  value,
}: { icon: React.ElementType; label: string; value: string }) {
  return (
    <Card className="section-card">
      <CardHeader className="pb-1 pt-4 px-4">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-accent" />
          <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            {label}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        <p className="font-display text-2xl font-bold text-foreground">
          {value}
        </p>
      </CardContent>
    </Card>
  );
}

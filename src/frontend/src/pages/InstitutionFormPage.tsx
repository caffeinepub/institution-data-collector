import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import type { InstitutionRecord } from "@/types/institution";
import { INDIAN_STATES } from "@/types/institution";
import {
  AlertCircle,
  Award,
  Building2,
  ChevronDown,
  ChevronUp,
  FileText,
  GraduationCap,
  Loader2,
  Phone,
  Plus,
  Trash2,
  University,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

type ValidationErrors = Partial<Record<string, string>>;

interface ListItem {
  id: string;
  value: string;
}

interface BranchRow {
  id: string;
  branchName: string;
  approvedIntake: string;
}

interface FormState {
  institutionName: string;
  institutionType: string;
  establishedYear: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  alternatePhone: string;
  email: string;
  website: string;
  principalName: string;
  principalPhone: string;
  principalEmail: string;
  accreditationStatus: string;
  naacGrade: string;
  departments: ListItem[];
  coursesOffered: ListItem[];
  registrationNumber: string;
  registrationDate: string;
  registeredBody: string;
  aicteApprovalNumber: string;
  aicteApprovalYear: string;
  aicteApprovalStatus: string;
  affiliatedUniversityName: string;
  affiliationNumber: string;
  affiliationType: string;
  affiliationValidUntil: string;
  totalSanctionedIntake: string;
  branchIntake: BranchRow[];
}

let idSeq = 0;
function uid() {
  idSeq += 1;
  return `id-${idSeq}`;
}

function emptyForm(): FormState {
  return {
    institutionName: "",
    institutionType: "",
    establishedYear: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    phone: "",
    alternatePhone: "",
    email: "",
    website: "",
    principalName: "",
    principalPhone: "",
    principalEmail: "",
    accreditationStatus: "",
    naacGrade: "",
    departments: [{ id: uid(), value: "" }],
    coursesOffered: [{ id: uid(), value: "" }],
    registrationNumber: "",
    registrationDate: "",
    registeredBody: "",
    aicteApprovalNumber: "",
    aicteApprovalYear: "",
    aicteApprovalStatus: "",
    affiliatedUniversityName: "",
    affiliationNumber: "",
    affiliationType: "",
    affiliationValidUntil: "",
    totalSanctionedIntake: "",
    branchIntake: [{ id: uid(), branchName: "", approvedIntake: "" }],
  };
}

const SECTION_ICONS = [
  { icon: Building2, label: "Basic Details" },
  { icon: Phone, label: "Contact Info" },
  { icon: GraduationCap, label: "Academic Details" },
  { icon: FileText, label: "Registration Details" },
  { icon: Award, label: "AICTE Registration" },
  { icon: University, label: "University Affiliation" },
  { icon: Users, label: "Intake Details" },
];

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="field-error" data-ocid="form.error_state">
      <AlertCircle className="w-3 h-3" />
      {message}
    </p>
  );
}

function SectionHeader({
  num,
  icon: Icon,
  label,
}: {
  num: number;
  icon: React.ElementType;
  label: string;
}) {
  return (
    <div className="section-header">
      <div className="section-number">{num}</div>
      <Icon className="w-5 h-5 text-accent" />
      <h2 className="font-display text-lg font-semibold text-foreground">
        {label}
      </h2>
    </div>
  );
}

interface CollapsibleSectionProps {
  id: string;
  num: number;
  icon: React.ElementType;
  label: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function CollapsibleSection({
  id,
  num,
  icon,
  label,
  expanded,
  onToggle,
  children,
}: CollapsibleSectionProps) {
  return (
    <Card className="section-card shadow-form" id={id}>
      <CardHeader
        className="cursor-pointer select-none pb-0"
        onClick={onToggle}
        data-ocid={`form.section.${num}.toggle`}
      >
        <div className="flex items-center justify-between">
          <CardTitle className="p-0">
            <SectionHeader num={num} icon={icon} label={label} />
          </CardTitle>
          <div className="flex-shrink-0 text-muted-foreground">
            {expanded ? (
              <ChevronUp className="w-5 h-5" />
            ) : (
              <ChevronDown className="w-5 h-5" />
            )}
          </div>
        </div>
      </CardHeader>
      {expanded && <CardContent className="pt-2 pb-6">{children}</CardContent>}
    </Card>
  );
}

interface Props {
  onSubmit: (record: InstitutionRecord) => void;
}

export function InstitutionFormPage({ onSubmit }: Props) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [expanded, setExpanded] = useState<Record<number, boolean>>(
    Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [n, true])),
  );

  const set = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const toggleSection = (n: number) =>
    setExpanded((prev) => ({ ...prev, [n]: !prev[n] }));

  // Dynamic list handlers
  const addListItem = (field: "departments" | "coursesOffered") => {
    setForm((prev) => ({
      ...prev,
      [field]: [...(prev[field] as ListItem[]), { id: uid(), value: "" }],
    }));
  };

  const updateListItem = (
    field: "departments" | "coursesOffered",
    id: string,
    val: string,
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: (prev[field] as ListItem[]).map((item) =>
        item.id === id ? { ...item, value: val } : item,
      ),
    }));
  };

  const removeListItem = (
    field: "departments" | "coursesOffered",
    id: string,
  ) => {
    setForm((prev) => {
      const arr = (prev[field] as ListItem[]).filter((item) => item.id !== id);
      return {
        ...prev,
        [field]: arr.length ? arr : [{ id: uid(), value: "" }],
      };
    });
  };

  // Branch intake handlers
  const addBranch = () => {
    setForm((prev) => ({
      ...prev,
      branchIntake: [
        ...prev.branchIntake,
        { id: uid(), branchName: "", approvedIntake: "" },
      ],
    }));
  };

  const updateBranch = (
    id: string,
    field: keyof Omit<BranchRow, "id">,
    val: string,
  ) => {
    setForm((prev) => ({
      ...prev,
      branchIntake: prev.branchIntake.map((b) =>
        b.id === id ? { ...b, [field]: val } : b,
      ),
    }));
  };

  const removeBranch = (id: string) => {
    setForm((prev) => ({
      ...prev,
      branchIntake:
        prev.branchIntake.length > 1
          ? prev.branchIntake.filter((b) => b.id !== id)
          : prev.branchIntake,
    }));
  };

  const validate = (): boolean => {
    const errs: ValidationErrors = {};
    if (!form.institutionName.trim())
      errs.institutionName = "Institution name is required";
    if (!form.institutionType)
      errs.institutionType = "Please select institution type";
    if (!form.city.trim()) errs.city = "City is required";
    if (!form.state) errs.state = "Please select state";
    if (form.pincode && !/^\d{6}$/.test(form.pincode))
      errs.pincode = "Enter valid 6-digit pincode";
    if (!form.email.trim()) errs.email = "Email is required";
    if (form.email && !/^[^@]+@[^@]+\.[^@]+$/.test(form.email))
      errs.email = "Enter valid email";
    if (!form.principalName.trim())
      errs.principalName = "Principal/Director name is required";
    if (!form.accreditationStatus)
      errs.accreditationStatus = "Please select accreditation status";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the errors before submitting");
      return;
    }
    setSubmitting(true);
    await new Promise((res) => setTimeout(res, 800));
    const record: InstitutionRecord = {
      institutionName: form.institutionName,
      institutionType: form.institutionType,
      establishedYear: form.establishedYear,
      address: form.address,
      city: form.city,
      state: form.state,
      pincode: form.pincode,
      phone: form.phone,
      alternatePhone: form.alternatePhone,
      email: form.email,
      website: form.website,
      principalName: form.principalName,
      principalPhone: form.principalPhone,
      principalEmail: form.principalEmail,
      accreditationStatus: form.accreditationStatus,
      naacGrade: form.naacGrade,
      departments: form.departments.map((d) => d.value),
      coursesOffered: form.coursesOffered.map((c) => c.value),
      registrationNumber: form.registrationNumber,
      registrationDate: form.registrationDate,
      registeredBody: form.registeredBody,
      aicteApprovalNumber: form.aicteApprovalNumber,
      aicteApprovalYear: form.aicteApprovalYear,
      aicteApprovalStatus: form.aicteApprovalStatus,
      affiliatedUniversityName: form.affiliatedUniversityName,
      affiliationNumber: form.affiliationNumber,
      affiliationType: form.affiliationType,
      affiliationValidUntil: form.affiliationValidUntil,
      totalSanctionedIntake: form.totalSanctionedIntake,
      branchIntake: form.branchIntake.map((b) => ({
        branchName: b.branchName,
        approvedIntake: b.approvedIntake,
      })),
      id: `INST-${Date.now()}`,
      submittedAt: new Date().toISOString(),
    };
    onSubmit(record);
    setForm(emptyForm());
    setErrors({});
    setSubmitting(false);
    toast.success("Institution data submitted successfully!", {
      description: `Record ID: ${record.id}`,
    });
  };

  const showNaac =
    form.accreditationStatus === "NAAC" || form.accreditationStatus === "Both";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="max-w-4xl mx-auto py-8 px-4"
    >
      {/* Page Header */}
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 bg-accent/10 text-accent border border-accent/20 rounded-full px-4 py-1.5 text-sm font-medium mb-4">
          <Building2 className="w-4 h-4" />
          Institution Data Collection Portal
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
          Educational Institution
          <span className="block text-accent">Registration Form</span>
        </h1>
        <p className="text-muted-foreground text-sm max-w-lg mx-auto">
          Please fill in all the required details accurately. Fields marked with
          <span className="text-destructive font-medium"> *</span> are
          mandatory.
        </p>
      </div>

      {/* Section Progress Strip */}
      <div className="hidden md:flex items-center justify-center gap-2 mb-8 flex-wrap">
        {SECTION_ICONS.map((s, i) => (
          <button
            type="button"
            key={s.label}
            onClick={() => {
              const el = document.getElementById(`section-${i + 1}`);
              el?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-border bg-card hover:bg-accent/10 hover:border-accent/40 transition-colors font-medium text-muted-foreground hover:text-accent cursor-pointer"
            data-ocid={`nav.section.${i + 1}.button`}
          >
            <s.icon className="w-3.5 h-3.5" />
            {s.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="space-y-6">
          {/* SECTION 1: Basic Details */}
          <CollapsibleSection
            id="section-1"
            num={1}
            icon={Building2}
            label="Basic Details"
            expanded={expanded[1]}
            onToggle={() => toggleSection(1)}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <Label htmlFor="institutionName">
                  Institution Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="institutionName"
                  value={form.institutionName}
                  onChange={(e) => set("institutionName", e.target.value)}
                  placeholder="e.g., Government College of Engineering, Mumbai"
                  className={errors.institutionName ? "border-destructive" : ""}
                  data-ocid="form.institution_name.input"
                />
                <FieldError message={errors.institutionName} />
              </div>

              <div>
                <Label htmlFor="institutionType">
                  Institution Type <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={form.institutionType}
                  onValueChange={(v) => set("institutionType", v)}
                >
                  <SelectTrigger
                    id="institutionType"
                    className={
                      errors.institutionType ? "border-destructive" : ""
                    }
                    data-ocid="form.institution_type.select"
                  >
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      "Engineering",
                      "Medical",
                      "Arts",
                      "Science",
                      "Commerce",
                      "Polytechnic",
                      "Other",
                    ].map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError message={errors.institutionType} />
              </div>

              <div>
                <Label htmlFor="establishedYear">Established Year</Label>
                <Input
                  id="establishedYear"
                  type="number"
                  value={form.establishedYear}
                  onChange={(e) => set("establishedYear", e.target.value)}
                  placeholder="e.g., 1985"
                  min="1800"
                  max={new Date().getFullYear()}
                  data-ocid="form.established_year.input"
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={form.address}
                  onChange={(e) => set("address", e.target.value)}
                  placeholder="Full street address"
                  rows={3}
                  data-ocid="form.address.textarea"
                />
              </div>

              <div>
                <Label htmlFor="city">
                  City <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="city"
                  value={form.city}
                  onChange={(e) => set("city", e.target.value)}
                  placeholder="e.g., Pune"
                  className={errors.city ? "border-destructive" : ""}
                  data-ocid="form.city.input"
                />
                <FieldError message={errors.city} />
              </div>

              <div>
                <Label htmlFor="state">
                  State <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={form.state}
                  onValueChange={(v) => set("state", v)}
                >
                  <SelectTrigger
                    id="state"
                    className={errors.state ? "border-destructive" : ""}
                    data-ocid="form.state.select"
                  >
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent className="max-h-64">
                    {INDIAN_STATES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError message={errors.state} />
              </div>

              <div>
                <Label htmlFor="pincode">Pincode</Label>
                <Input
                  id="pincode"
                  value={form.pincode}
                  onChange={(e) => set("pincode", e.target.value)}
                  placeholder="6-digit pincode"
                  maxLength={6}
                  className={errors.pincode ? "border-destructive" : ""}
                  data-ocid="form.pincode.input"
                />
                <FieldError message={errors.pincode} />
              </div>
            </div>
          </CollapsibleSection>

          {/* SECTION 2: Contact Information */}
          <CollapsibleSection
            id="section-2"
            num={2}
            icon={Phone}
            label="Contact Information"
            expanded={expanded[2]}
            onToggle={() => toggleSection(2)}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  placeholder="+91 XXXXX XXXXX"
                  data-ocid="form.phone.input"
                />
              </div>
              <div>
                <Label htmlFor="alternatePhone">Alternate Phone</Label>
                <Input
                  id="alternatePhone"
                  value={form.alternatePhone}
                  onChange={(e) => set("alternatePhone", e.target.value)}
                  placeholder="+91 XXXXX XXXXX"
                  data-ocid="form.alternate_phone.input"
                />
              </div>
              <div>
                <Label htmlFor="email">
                  Email <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  placeholder="principal@institution.edu.in"
                  className={errors.email ? "border-destructive" : ""}
                  data-ocid="form.email.input"
                />
                <FieldError message={errors.email} />
              </div>
              <div>
                <Label htmlFor="website">Website URL</Label>
                <Input
                  id="website"
                  type="url"
                  value={form.website}
                  onChange={(e) => set("website", e.target.value)}
                  placeholder="https://www.institution.ac.in"
                  data-ocid="form.website.input"
                />
              </div>

              <Separator className="md:col-span-2 my-1" />

              <div>
                <Label htmlFor="principalName">
                  Principal / Director Name{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="principalName"
                  value={form.principalName}
                  onChange={(e) => set("principalName", e.target.value)}
                  placeholder="Dr. Firstname Lastname"
                  className={errors.principalName ? "border-destructive" : ""}
                  data-ocid="form.principal_name.input"
                />
                <FieldError message={errors.principalName} />
              </div>
              <div>
                <Label htmlFor="principalPhone">Principal Phone</Label>
                <Input
                  id="principalPhone"
                  value={form.principalPhone}
                  onChange={(e) => set("principalPhone", e.target.value)}
                  placeholder="+91 XXXXX XXXXX"
                  data-ocid="form.principal_phone.input"
                />
              </div>
              <div>
                <Label htmlFor="principalEmail">Principal Email</Label>
                <Input
                  id="principalEmail"
                  type="email"
                  value={form.principalEmail}
                  onChange={(e) => set("principalEmail", e.target.value)}
                  placeholder="principal@institution.edu.in"
                  data-ocid="form.principal_email.input"
                />
              </div>
            </div>
          </CollapsibleSection>

          {/* SECTION 3: Academic Details */}
          <CollapsibleSection
            id="section-3"
            num={3}
            icon={GraduationCap}
            label="Academic Details"
            expanded={expanded[3]}
            onToggle={() => toggleSection(3)}
          >
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <Label htmlFor="accreditationStatus">
                    Accreditation Status{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={form.accreditationStatus}
                    onValueChange={(v) => set("accreditationStatus", v)}
                  >
                    <SelectTrigger
                      id="accreditationStatus"
                      className={
                        errors.accreditationStatus ? "border-destructive" : ""
                      }
                      data-ocid="form.accreditation.select"
                    >
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {["NAAC", "NBA", "Both", "None"].map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError message={errors.accreditationStatus} />
                </div>

                {showNaac && (
                  <div>
                    <Label htmlFor="naacGrade">NAAC Grade</Label>
                    <Input
                      id="naacGrade"
                      value={form.naacGrade}
                      onChange={(e) => set("naacGrade", e.target.value)}
                      placeholder="e.g., A++, A+, A, B++"
                      data-ocid="form.naac_grade.input"
                    />
                  </div>
                )}
              </div>

              {/* Departments */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Departments</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addListItem("departments")}
                    className="h-7 text-xs"
                    data-ocid="form.department.button"
                  >
                    <Plus className="w-3 h-3 mr-1" /> Add Department
                  </Button>
                </div>
                <div className="space-y-2">
                  {form.departments.map((d, idx) => (
                    <div
                      key={d.id}
                      className="flex gap-2"
                      data-ocid={`form.department.item.${idx + 1}`}
                    >
                      <Input
                        value={d.value}
                        onChange={(e) =>
                          updateListItem("departments", d.id, e.target.value)
                        }
                        placeholder={`Department ${idx + 1}`}
                        data-ocid={`form.department.input.${idx + 1}`}
                      />
                      {form.departments.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeListItem("departments", d.id)}
                          className="h-10 w-10 text-muted-foreground hover:text-destructive flex-shrink-0"
                          data-ocid={`form.department.delete_button.${idx + 1}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Courses */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Courses Offered</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addListItem("coursesOffered")}
                    className="h-7 text-xs"
                    data-ocid="form.course.button"
                  >
                    <Plus className="w-3 h-3 mr-1" /> Add Course
                  </Button>
                </div>
                <div className="space-y-2">
                  {form.coursesOffered.map((c, idx) => (
                    <div
                      key={c.id}
                      className="flex gap-2"
                      data-ocid={`form.course.item.${idx + 1}`}
                    >
                      <Input
                        value={c.value}
                        onChange={(e) =>
                          updateListItem("coursesOffered", c.id, e.target.value)
                        }
                        placeholder={`Course ${idx + 1}`}
                        data-ocid={`form.course.input.${idx + 1}`}
                      />
                      {form.coursesOffered.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeListItem("coursesOffered", c.id)}
                          className="h-10 w-10 text-muted-foreground hover:text-destructive flex-shrink-0"
                          data-ocid={`form.course.delete_button.${idx + 1}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CollapsibleSection>

          {/* SECTION 4: Registration Details */}
          <CollapsibleSection
            id="section-4"
            num={4}
            icon={FileText}
            label="Registration Details"
            expanded={expanded[4]}
            onToggle={() => toggleSection(4)}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <Label htmlFor="registrationNumber">Registration Number</Label>
                <Input
                  id="registrationNumber"
                  value={form.registrationNumber}
                  onChange={(e) => set("registrationNumber", e.target.value)}
                  placeholder="e.g., MH/EDU/2024/12345"
                  data-ocid="form.registration_number.input"
                />
              </div>
              <div>
                <Label htmlFor="registrationDate">Registration Date</Label>
                <Input
                  id="registrationDate"
                  type="date"
                  value={form.registrationDate}
                  onChange={(e) => set("registrationDate", e.target.value)}
                  data-ocid="form.registration_date.input"
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="registeredBody">
                  Registered Body / Authority
                </Label>
                <Input
                  id="registeredBody"
                  value={form.registeredBody}
                  onChange={(e) => set("registeredBody", e.target.value)}
                  placeholder="e.g., Department of Technical Education, Maharashtra"
                  data-ocid="form.registered_body.input"
                />
              </div>
            </div>
          </CollapsibleSection>

          {/* SECTION 5: AICTE Registration */}
          <CollapsibleSection
            id="section-5"
            num={5}
            icon={Award}
            label="AICTE Registration"
            expanded={expanded[5]}
            onToggle={() => toggleSection(5)}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <Label htmlFor="aicteApprovalNumber">
                  AICTE Approval Number
                </Label>
                <Input
                  id="aicteApprovalNumber"
                  value={form.aicteApprovalNumber}
                  onChange={(e) => set("aicteApprovalNumber", e.target.value)}
                  placeholder="e.g., 1-123456789"
                  data-ocid="form.aicte_number.input"
                />
              </div>
              <div>
                <Label htmlFor="aicteApprovalYear">AICTE Approval Year</Label>
                <Input
                  id="aicteApprovalYear"
                  type="number"
                  value={form.aicteApprovalYear}
                  onChange={(e) => set("aicteApprovalYear", e.target.value)}
                  placeholder="e.g., 2010"
                  data-ocid="form.aicte_year.input"
                />
              </div>
              <div>
                <Label htmlFor="aicteApprovalStatus">
                  AICTE Approval Status
                </Label>
                <Select
                  value={form.aicteApprovalStatus}
                  onValueChange={(v) => set("aicteApprovalStatus", v)}
                >
                  <SelectTrigger
                    id="aicteApprovalStatus"
                    data-ocid="form.aicte_status.select"
                  >
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {["Approved", "Pending", "Not Applicable"].map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CollapsibleSection>

          {/* SECTION 6: University Affiliation */}
          <CollapsibleSection
            id="section-6"
            num={6}
            icon={University}
            label="University Affiliation Details"
            expanded={expanded[6]}
            onToggle={() => toggleSection(6)}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <Label htmlFor="affiliatedUniversityName">
                  Affiliated University Name
                </Label>
                <Input
                  id="affiliatedUniversityName"
                  value={form.affiliatedUniversityName}
                  onChange={(e) =>
                    set("affiliatedUniversityName", e.target.value)
                  }
                  placeholder="e.g., Savitribai Phule Pune University"
                  data-ocid="form.university_name.input"
                />
              </div>
              <div>
                <Label htmlFor="affiliationNumber">Affiliation Number</Label>
                <Input
                  id="affiliationNumber"
                  value={form.affiliationNumber}
                  onChange={(e) => set("affiliationNumber", e.target.value)}
                  placeholder="e.g., PU/ENGG/2024/0001"
                  data-ocid="form.affiliation_number.input"
                />
              </div>
              <div>
                <Label htmlFor="affiliationType">Affiliation Type</Label>
                <Select
                  value={form.affiliationType}
                  onValueChange={(v) => set("affiliationType", v)}
                >
                  <SelectTrigger
                    id="affiliationType"
                    data-ocid="form.affiliation_type.select"
                  >
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {["Permanent", "Provisional", "Not Affiliated"].map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="affiliationValidUntil">
                  Affiliation Valid Until (Year)
                </Label>
                <Input
                  id="affiliationValidUntil"
                  type="number"
                  value={form.affiliationValidUntil}
                  onChange={(e) => set("affiliationValidUntil", e.target.value)}
                  placeholder="e.g., 2027"
                  data-ocid="form.affiliation_valid.input"
                />
              </div>
            </div>
          </CollapsibleSection>

          {/* SECTION 7: Intake Details */}
          <CollapsibleSection
            id="section-7"
            num={7}
            icon={Users}
            label="Intake Details"
            expanded={expanded[7]}
            onToggle={() => toggleSection(7)}
          >
            <div className="space-y-5">
              <div className="max-w-xs">
                <Label htmlFor="totalSanctionedIntake">
                  Total Sanctioned Intake
                </Label>
                <Input
                  id="totalSanctionedIntake"
                  type="number"
                  value={form.totalSanctionedIntake}
                  onChange={(e) => set("totalSanctionedIntake", e.target.value)}
                  placeholder="e.g., 480"
                  data-ocid="form.total_intake.input"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <Label>Branch-wise Intake</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addBranch}
                    className="h-7 text-xs"
                    data-ocid="form.branch.button"
                  >
                    <Plus className="w-3 h-3 mr-1" /> Add Branch
                  </Button>
                </div>

                <div className="hidden sm:grid grid-cols-[1fr_140px_40px] gap-2 mb-2 px-1">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Branch Name
                  </span>
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Approved Intake
                  </span>
                  <span />
                </div>

                <div className="space-y-2">
                  {form.branchIntake.map((b, idx) => (
                    <div
                      key={b.id}
                      className="grid grid-cols-1 sm:grid-cols-[1fr_140px_40px] gap-2"
                      data-ocid={`form.branch.item.${idx + 1}`}
                    >
                      <Input
                        value={b.branchName}
                        onChange={(e) =>
                          updateBranch(b.id, "branchName", e.target.value)
                        }
                        placeholder="e.g., Computer Engineering"
                        data-ocid={`form.branch.input.${idx + 1}`}
                      />
                      <Input
                        type="number"
                        value={b.approvedIntake}
                        onChange={(e) =>
                          updateBranch(b.id, "approvedIntake", e.target.value)
                        }
                        placeholder="Intake"
                        data-ocid={`form.branch_intake.input.${idx + 1}`}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeBranch(b.id)}
                        disabled={form.branchIntake.length === 1}
                        className="h-10 w-10 text-muted-foreground hover:text-destructive"
                        data-ocid={`form.branch.delete_button.${idx + 1}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CollapsibleSection>

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-2 pb-8">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setForm(emptyForm());
                setErrors({});
              }}
              disabled={submitting}
              data-ocid="form.cancel_button"
            >
              Reset Form
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="min-w-36 bg-primary hover:bg-primary/90"
              data-ocid="form.submit_button"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Institution Data"
              )}
            </Button>
          </div>
        </div>
      </form>
    </motion.div>
  );
}

export interface BranchIntake {
  branchName: string;
  approvedIntake: string;
}

export interface InstitutionFormData {
  // Basic Details
  institutionName: string;
  institutionType: string;
  establishedYear: string;
  address: string;
  city: string;
  state: string;
  pincode: string;

  // Contact Info
  phone: string;
  alternatePhone: string;
  email: string;
  website: string;
  principalName: string;
  principalPhone: string;
  principalEmail: string;

  // Academic Details
  accreditationStatus: string;
  naacGrade: string;
  departments: string[];
  coursesOffered: string[];

  // Registration Details
  registrationNumber: string;
  registrationDate: string;
  registeredBody: string;

  // AICTE Registration
  aicteApprovalNumber: string;
  aicteApprovalYear: string;
  aicteApprovalStatus: string;

  // University Affiliation
  affiliatedUniversityName: string;
  affiliationNumber: string;
  affiliationType: string;
  affiliationValidUntil: string;

  // Intake Details
  totalSanctionedIntake: string;
  branchIntake: BranchIntake[];
}

export interface InstitutionRecord extends InstitutionFormData {
  id: string;
  submittedAt: string;
}

export const EMPTY_FORM: InstitutionFormData = {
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
  departments: [""],
  coursesOffered: [""],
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
  branchIntake: [{ branchName: "", approvedIntake: "" }],
};

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

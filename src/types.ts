export type UserRole = 'guest' | 'parent' | 'tutor' | 'admin';
export type ActiveView = 'website' | 'parent' | 'tutor' | 'admin';
export type SupportedLanguage = 
  | 'en' // English
  | 'am' // Amharic
  | 'om' // Afaan Oromoo
  | 'ti' // Tigrinya
  | 'so' // Somali
  | 'ar' // Arabic (العربية)
  | 'fr' // French (Français)
  | 'es' // Spanish (Español)
  | 'de' // German (Deutsch)
  | 'zh' // Chinese (中文)
  | 'sw'; // Swahili (Kiswahili)

export type AdminDesignation = 
  | 'super_admin' 
  | 'academic_coordinator' 
  | 'finance_officer' 
  | 'operations_manager' 
  | 'counselor'
  | 'other';

export interface AdminPermissions {
  canVerifyPayments: boolean;
  canVerifyTutors: boolean;
  canPostJobs: boolean;
  canApproveReports: boolean;
  canManageApplications: boolean;
  canAssignRoles: boolean; // restricted strictly to super_admin
}

export interface SubAdminUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  telegramUsername?: string;
  avatarUrl?: string;
  password?: string;
  city?: string;
  subcity?: string;
  specificArea?: string;
  landmark?: string;
  designation: AdminDesignation;
  role?: AdminDesignation | string;
  roleTitle: string;
  customRoleTitle?: string;
  status: 'active' | 'suspended';
  addedAt: string;
  lastActive?: string;
  permissions: AdminPermissions;
}

export type TutorProfileStatus = 'PENDING_VERIFICATION' | 'PROFILE_APPROVED' | 'DECLINED';
export type TutorMembership500Status = 'UNPAID' | 'RECEIPT_SUBMITTED' | 'VERIFIED' | 'DECLINED';

export interface CurrentUser {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  isVerified?: boolean;
  status?: string;
  profileStatus?: TutorProfileStatus;
  membership500Status?: TutorMembership500Status;
  adminDesignation?: AdminDesignation;
  permissions?: AdminPermissions;
}

// 19 Requests for Parent / Student Registration (from official Google Form)
export interface ParentRegistration19 {
  id: string;
  submittedAt: string;
  // Step 1: Student & Parent Profile (1-5)
  studentFullName: string;
  parentFullName: string;
  email: string;
  password?: string;
  phoneNumber1: string;
  phoneNumber2: string;
  // Step 2: Location & Communication (6-11)
  telegramUsername: string;
  availableCommunicationTime: string[];
  communicationMethod: string[];
  city: string;
  subcity: string;
  specificArea: string;
  landmark?: string;
  deliveryMode?: string;
  // Step 3: Academic Requirements & Schedule (12-18)
  studentGradeLevel: string[];
  studentCurrentSchool: string;
  requestedSubjects: string;
  tutorProgramSubscription: string[];
  selectedServices?: string[];
  nationalCurriculumGrade?: string;
  intlCurriculumName?: string;
  intlCurriculumGradeText?: string;
  nationalExamGrade?: string;
  checkpointIntlName?: string;
  checkpointGradeText?: string;
  internationalCurriculum?: string;
  internationalGrades?: string;
  internationalExamGrade?: string;
  specialNeedsTypes?: string[];
  specialNeedsCustomText?: string;
  customUnlistedServiceText?: string;
  customLanguageText?: string;
  tutorDaysPerWeek: string[];
  tutorPreferredTimeBlock: string[];
  preferredDays?: string[];
  preferredTime?: string[];
  contactMethods?: string[];
  sms?: boolean;
  call?: boolean;
  startDate?: string;
  preferredStartDate?: string;
  hourlySubscriptionTier: string;
  // Step 4: Plan, Verification & Notes (19)
  yearlyPlanCommitment: string;
  additionalNotes?: string;
  transactionReference?: string;
  receiptScreenshotUrl?: string;
  profilePictureUrl?: string;
  avatarUrl?: string;
  paymentMethod?: string;
  registrationDate?: string;
  status: 'pending' | 'verified' | 'contacted' | 'rejected' | 'declined' | 'locked';
  createdAt?: number;
  updatedAt?: number;
}

// 21 Requests for Tutor Registration (from official Google Form)
export interface TutorRegistration21 {
  id: string;
  submittedAt: string;
  // Step 1: Personal & Contact (1-8)
  profilePictureUrl: string;
  fullName: string;
  gender: 'Male' | 'Female';
  phoneNumber: string;
  mobileNumber: string;
  city: string;
  specificArea: string;
  email: string;
  password?: string;
  telegramUsername: string;
  // Step 2: Religion & Qualifications (9-13)
  religion: 'Orthodox' | 'Muslim' | 'Protestant' | 'Catholic' | 'Other' | string;
  customReligion?: string;
  qualificationTier: 'PhD' | 'MSc/MA' | 'BSc/BA/LLB' | 'Student(University)' | 'Certificate';
  fieldOfStudy: string;
  studentAcademicYear?: string;
  tutorTeachingPreferences: string[];
  // Step 3: Teaching Preferences & Experience (14-19)
  jobSitePreference: string[];
  expNationalCurriculum: 'Yes' | 'No';
  yearsOfExperience: string;
  expInternationalCurriculum: 'Yes' | 'No' | 'Maybe';
  internationalCurriculums: string[];
  internationalUniversity?: string;
  leadershipExperience: 'Yes' | 'No' | 'Maybe';
  // Step 4: Locations, Documents & Agreement (20-21)
  preferredLocations: string[]; // >= 2 places
  nationalIdUrl: string;
  nationalIdBackUrl?: string;
  universityStudentIdUrl?: string;
  universityStudentIdBackUrl?: string;
  cvResumeUrl: string;
  highestTierDocUrl?: string;
  tempoUrl?: string;
  transcriptUrl?: string;
  entranceExamUrl?: string;
  languageProficiencyCertUrl?: string;
  languageProficiencyNote?: string;
  additionalCertificates?: TutorAdditionalCertificate[];
  coverLetterText?: string;
  documentMeta?: Record<string, { name: string; size?: number; type?: string; uploadedAt?: string; sha256Hash?: string }>;
  agreedTerms: boolean;
  serviceFeeModel?: '70_percent_single' | '25_percent_monthly' | '60_percent_first_month' | '23_percent_monthly';
  landmark?: string;
  customInternationalCurriculum?: string;
  registrationDate?: string;
  status: 'pending_review' | 'approved' | 'rejected' | 'declined' | 'locked';
  profileStatus?: TutorProfileStatus;
  membership500Status?: TutorMembership500Status;
  accreditationStatus?: 'pending' | 'approved' | 'declined';
  membershipStatus?: 'unpaid' | 'pending_verification' | 'verified' | 'declined';
  membershipMethod?: string;
  membershipReference?: string;
  membershipReceiptUrl?: string;
  payoutPhone?: string;
  abyssiniaAccount?: string;
  updatedAt?: number;
}

export interface TutorAdditionalCertificate {
  id: string;
  title: string;
  url: string;
  fileName?: string;
  mimeType?: string;
  size?: number;
  uploadedAt?: string;
}

export type QualificationDocReviewStatus =
  | 'pending_review'
  | 'approved'
  | 'reupload_requested';

export interface TutorAcademicQualificationDoc {
  id: string;
  tutorId: string;
  tutorName: string;
  tutorEmail: string;
  qualificationTier?: string;
  fieldOfStudy?: string;
  documentTitle: string;
  institutionName?: string;
  graduationYear?: string;
  fileUrl: string;
  fileName: string;
  mimeType?: string;
  size?: number;
  uploadedAt: string;
  status: QualificationDocReviewStatus;
  adminNote?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  replacedFromDocId?: string;
  hasAttachment?: boolean;
  attachmentDeferred?: boolean;
  updatedAt: number;
}

export interface EducationalLevelItem {
  id: string;
  title: string;
  grades: string;
  description: string;
  image: string;
  rating: number;
  highlight: string;
  subjects: string[];
  badge: string;
  imageAlt?: string;
  dataPrompt?: string;
}

export interface PaymentRecord {
  id: string;
  parentId: string;
  parentName: string;
  parentEmail: string;
  studentName: string;
  month: string;
  method: 'Commercial Bank of Ethiopia (CBE)' | 'Telebirr' | 'Bank of Abyssinia (BOA)' | string;
  reference: string;
  amount: number;
  screenshotUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
  adminNotes?: string;
  updatedAt?: number;
}

export interface TutorProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  profilePictureUrl?: string;
  profilePhotoUrl?: string;
  photoUrl?: string;
  photo?: string;
  avatar?: string;
  profileImage?: string;
  specialties: string[];
  education: string;
  profileStatus?: TutorProfileStatus;
  membership500Status?: TutorMembership500Status;
  accreditationStatus?: 'pending' | 'approved' | 'declined';
  membershipStatus: 'unpaid' | 'pending_verification' | 'verified' | 'declined';
  membershipMethod?: string;
  membershipReference?: string;
  membershipReceiptUrl?: string;
  membershipDate?: string;
  rating?: number;
  studentsCount?: number;
  totalHours?: number;
  hourlyRate?: number;
  bio?: string;
  verifiedBadges?: string[];
  subjects?: string[];
  highestTierDocUrl?: string;
  tempoUrl?: string;
  transcriptUrl?: string;
  entranceExamUrl?: string;
  cvResumeUrl?: string;
  nationalIdUrl?: string;
  nationalIdBackUrl?: string;
  universityStudentIdUrl?: string;
  universityStudentIdBackUrl?: string;
  religion?: string;
  customReligion?: string;
  languageProficiencyCertUrl?: string;
  languageProficiencyNote?: string;
  additionalCertificates?: TutorAdditionalCertificate[];
  coverLetterText?: string;
  documentMeta?: Record<string, { name: string; size?: number; type?: string; uploadedAt?: string; sha256Hash?: string }>;
  status?: string;
  updatedAt?: number;
}

export interface TutoringJob {
  id: string;
  title: string;
  grade: string;
  subject: string;
  curriculum?: string;
  deliveryMode?: string;
  location: string;
  rate: string;
  paymentModel?: string;
  monthlyEstimate: number; // in ETB
  schedule: string;
  description: string;
  status: 'open' | 'published' | 'active' | 'assigned' | 'closed';
  statusBadge?: string;
  postedDate: string;
  deadline?: string;
  requirements?: string;
  experience?: string;
  genderPreference?: '' | 'Male' | 'Female' | 'Both / No Preference' | string;
  capacity?: number;
  tutorsNeeded?: number;
  filledCount?: number;
  isClosed?: boolean;
  createdAt?: number;
  updatedAt?: number;
}

export interface SignedContractSnapshotSectionClause {
  id: string;
  number?: string;
  primary: string;
  secondary?: string;
}

export interface SignedContractSnapshot {
  snapshotVersion: number;
  language: SupportedLanguage;
  viewFormat: 'clean' | 'bilingual';
  choiceKey: '23_percent_monthly' | '60_percent_first_month';
  agreementNo: string;
  monthlySalary?: number;
  downpayment60Amount?: number;
  monthly23Amount?: number;
  signatureMode: 'draw' | 'type';
  typedSignature?: string;
  agreedCheck: boolean;
  signedTimestamp: number;
  fields: {
    fullName: string;
    agreementNo: string;
    email: string;
    phone: string;
    cbeAccountNo: string;
    cbeAccountHolderName: string;
    telebirrPhone: string;
    abyssiniaAccount: string;
    signedDate: string;
  };
  adorBankAccounts: Array<{
    label: string;
    value: string;
  }>;
  texts: Record<string, string>;
  sections: {
    section1: SignedContractSnapshotSectionClause[];
    section2: SignedContractSnapshotSectionClause[];
    section3: SignedContractSnapshotSectionClause[];
    section4: SignedContractSnapshotSectionClause[];
    section5: SignedContractSnapshotSectionClause[];
    section6: SignedContractSnapshotSectionClause[];
  };
}

export interface SignedContractRecord {
  id?: string;
  tutorId: string;
  jobId: string;
  applicationId?: string;
  jobTitle?: string;
  agreementNo: 'Agreement 1 (23% Monthly)' | 'Agreement 2 (60% Advance)' | string;
  choiceKey: '23_percent_monthly' | '60_percent_first_month';
  fullName: string;
  email: string;
  phone: string;
  cbeAccountNo?: string;
  cbeAccountHolderName?: string;
  telebirrPhone?: string;
  abyssiniaAccount?: string;
  signedDate: string;
  signatureDataUrl: string;
  signedTimestamp: number;
  monthlySalary?: number;
  viewFormat?: 'clean' | 'bilingual';
  signatureMode?: 'draw' | 'type';
  typedSignature?: string;
  signedContractSnapshot?: SignedContractSnapshot;
  signedContractHtml?: string;
  contractStatus?: 'pending_review' | 'approved' | 'rejected';
  reviewedAt?: number | string;
  reviewedBy?: string;
  contractPdfUrl?: string;
  contractPdfFileName?: string;
  language?: SupportedLanguage;
  updatedAt?: number | string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  tutorId: string;
  tutorName: string;
  tutorEmail: string;
  tutorPhone: string;
  coverNote: string;
  status: 'pending' | 'approved' | 'declined';
  serviceFeeChoice?: '60_percent_first_month' | '23_percent_monthly';
  serviceFeeStatus: 'unpaid' | 'pending_verification' | 'approved' | 'rejected';
  serviceFeeMethod?: string;
  serviceFeeReference?: string;
  serviceFeeReceiptUrl?: string;
  payoutPhone?: string;
  abyssiniaAccount?: string;
  signedAgreement?: SignedContractRecord;
  appliedDate: string;
  updatedAt?: number;
}

export interface MonthlyReport {
  id: string;
  tutorId: string;
  tutorName: string;
  tutorEmail?: string;
  studentName: string;
  parentEmail: string;
  parentId?: string;
  parentName?: string;
  targetParentId?: string;
  targetParentName?: string;
  targetParentEmail?: string;
  month: string;
  totalHours: number;
  overallScore: 'Excellent (Straight A / 90%+)' | 'Very Good (B+ to A / 80-89%)' | 'Good - Steady Improvement (70-79%)' | 'Needs More Attention / Practice (<70%)' | 'Exceeds Expectations (A)';
  strengths: string;
  improvements: string;
  reportPdfUrl?: string;
  reportPdfFileName?: string;
  reportPdfFileSizeMb?: string;
  reportPdfMimeType?: string;
  status: 'pending_admin' | 'approved_for_parent' | 'dispatched_to_parent' | 'rejected';
  adminNotes?: string;
  parentDecision: 'pending' | 'accepted' | 'declined';
  parentFeedback?: string;
  submittedDate: string;
  adminApprovedDate?: string;
  parentRespondedDate?: string;
  grade?: string;
  subject?: string;
  createdAt?: number;
  dispatchedAt?: number;
  updatedAt?: number;
}

export interface TutorMonthlyPayout {
  id: string;
  tutorId: string;
  tutorName: string;
  tutorEmail: string;
  tutorPhone?: string;
  studentName: string;
  month: string;
  teachingHours: number;
  amount: number;
  method: 'Commercial Bank of Ethiopia (CBE)' | 'Telebirr' | 'Bank of Abyssinia (BOA)' | string;
  reference: string;
  receiptScreenshotUrl: string;
  disbursedDate: string;
  notes?: string;
  status: 'sent' | 'received';
}

export interface DailyAttendanceRecord {
  id: string;
  tutorId?: string;
  tutorName: string;
  tutorEmail?: string;
  studentName: string;
  parentId?: string;
  parentEmail?: string;
  date: string;
  hours: string;
  subject: string;
  topicsCovered?: string;
  parentConfirmationStatus?: 'confirmed' | 'pending' | 'unconfirmed' | 'approved' | 'declined';
  parentDecisionNote?: string;
  parentRespondedAt?: string;
  adminNotes?: string;
  adminReviewedAt?: string;
  rejectionReason?: string;
  strengths: string;
  improvements: string;
  screenshotUrl: string;
  fileSizeMb: string;
  status: 'verified' | 'pending' | 'rejected';
  submittedAt?: string;
  updatedAt?: number;
  dispatchedParentId?: string;
  dispatchedParentEmail?: string;
  dispatchedParentName?: string;
  dispatchedAt?: number | string;
  dispatchStatus?: 'not_dispatched' | 'dispatched';
}

export interface InquiryResponseEntry {
  id: string;
  message: string;
  respondedAt: string;
  respondedBy: string;
}

export interface ParentMessageQuery {
  id: string;
  parentId?: string;
  parentName: string;
  studentName?: string;
  phone: string;
  parentPhone?: string;
  email?: string;
  parentEmail?: string;
  telegram?: string;
  subjectOrGrade: string;
  subject?: string;
  location?: string;
  message: string;
  date?: string;
  submittedAt: string;
  status: 'new' | 'contacted' | 'resolved';
  adminNotes?: string;
  adminReply?: string;
  respondedAt?: string;
  respondedBy?: string;
  responseHistory?: InquiryResponseEntry[];
  updatedAt?: number;
}

export interface EducationalBlogPost {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  authorName: string;
  imageUrl?: string;
  coverImageUrl?: string;
  published: boolean;
  publishedAt?: string;
  createdAt: number;
  updatedAt: number;
}


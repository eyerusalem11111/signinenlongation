import { SupportedLanguage } from '../types';
import { DedicatedGatewayRoute } from '../utils/seoAndRouting';

export interface LocalizedGatewayRouteContent {
  title: string;
  kicker: string;
  roleLabel: string;
  description: string;
  shareDescription: string;
  primaryCtaLabel: string;
  counterpartPrompt: string;
  counterpartLabel: string;
  alternateRolePrompt: string;
  alternateRoleLabel: string;
  sectionHeading: string;
  steps: Array<{ num: string; title: string; detail: string }>;
  destinationSummary: string;
}

export interface GatewayUITranslations {
  brandName: string;
  copyRegistrationLinkLabel: string;
  copyLinkLabel: string;
  copiedLabel: string;
  backToHome: string;
  modeRegistrationTab: string;
  modePortalTab: string;
  modeNewAccountShort: string;
  parentPortalSignInShort: string;
  tutorPortalSignInShort: string;
  roleParent: string;
  roleTutor: string;
  roleAdmin: string;
  newParentAccountCardTitle: string;
  newTutorAccountCardTitle: string;
  registrationOnlyBadge: string;
  parentWorkspaceBadge: string;
  tutorWorkspaceBadge: string;
  existingAccountsBadge: string;
  newAccountFlowBadge: string;
  registeredMemberAccessBadge: string;
  chooseDestinationTitle: string;
  chooseDestinationSubtitle: string;
  groupRegistrationHeading: string;
  groupPortalsHeading: string;
  currentPageBadge: string;
  openActionLabel: string;
  signedInAsPrefix: string;
  signedInToEnterPrefix: string;
  signedInSignOutSuffix: string;
  openMyDashboardLabel: string;
  openMyPortalLabel: string;
  signOutSwitchBtn: string;
  roleSelectSignInTitle: string;
  roleSelectRegDesc: string;
  roleSelectPortalDesc: string;
  roleSelectNeedNewAccount: string;
  roleSelectSwitchToReg: string;
  signInAdminTitle: string;
  signInAdminSubtitle: string;
  signInDefaultTitle: string;
  signInDefaultSubtitle: string;
  signInPasswordPlaceholder: string;
  signInInvalidParentError: string;
  signInInvalidTutorError: string;
  signInInvalidAdminError: string;
  signInLegacyAccountError: string;
  routes: Record<DedicatedGatewayRoute, LocalizedGatewayRouteContent>;
}

export const GATEWAY_TRANSLATIONS: Record<SupportedLanguage, GatewayUITranslations> = {
  en: {
    brandName: 'Ador Tutorial Center',
    copyRegistrationLinkLabel: 'Copy Registration Link',
    copyLinkLabel: 'Copy Link',
    copiedLabel: 'Copied!',
    backToHome: 'Back to Home',
    modeRegistrationTab: 'Registration (New Account)',
    modePortalTab: 'Portal (Sign In)',
    modeNewAccountShort: 'New Account',
    parentPortalSignInShort: 'Parent Portal Sign-In',
    tutorPortalSignInShort: 'Tutor Portal Sign-In',
    roleParent: 'Parent',
    roleTutor: 'Tutor',
    roleAdmin: 'Admin',
    newParentAccountCardTitle: 'New Parent Account',
    newTutorAccountCardTitle: 'New Tutor Account',
    registrationOnlyBadge: 'Registration Only',
    parentWorkspaceBadge: 'Parent Workspace',
    tutorWorkspaceBadge: 'Tutor Workspace',
    existingAccountsBadge: 'Existing Accounts',
    newAccountFlowBadge: 'New Account Flow',
    registeredMemberAccessBadge: 'Registered Member Access',
    chooseDestinationTitle: 'Choose the Right Destination',
    chooseDestinationSubtitle:
      'Registration is for creating a new account. Portals are for signing in to an existing account.',
    groupRegistrationHeading: 'Registration · New Accounts',
    groupPortalsHeading: 'Portals · Existing Account Sign-In',
    currentPageBadge: 'Current Page',
    openActionLabel: 'Open →',
    signedInAsPrefix: 'You are currently signed in as',
    signedInToEnterPrefix: 'To enter the',
    signedInSignOutSuffix: 'sign out first or return to your active dashboard.',
    openMyDashboardLabel: 'Open My Dashboard',
    openMyPortalLabel: 'Open My Portal',
    signOutSwitchBtn: 'Sign Out & Switch Account',
    roleSelectSignInTitle: 'Sign In to Your Portal',
    roleSelectRegDesc:
      'Select whether you are registering as a Parent or Tutor to create a new account.',
    roleSelectPortalDesc:
      'Select whether you are signing in to the Parent Portal or Tutor Portal.',
    roleSelectNeedNewAccount: 'Need a new account instead?',
    roleSelectSwitchToReg: 'Switch to Registration',
    signInAdminTitle: 'Administrator Sign In',
    signInAdminSubtitle: 'Authorized staff & executive administrator login.',
    signInDefaultTitle: 'Sign In',
    signInDefaultSubtitle: 'Enter your registered email and password to access your portal.',
    signInPasswordPlaceholder: 'Enter your password',
    signInInvalidParentError:
      'Invalid or unregistered parent credentials. Please verify your email and password and try again.',
    signInInvalidTutorError:
      'Invalid or unregistered tutor credentials. Please verify your email and password and try again.',
    signInInvalidAdminError:
      'Access Denied: This email is not registered in the Authorized Administrator & Sub-Admin Roster.',
    signInLegacyAccountError:
      'This legacy test account has been permanently deactivated. Please sign in with your own registered email and password.',
    routes: {
      'parent-registration': {
        title: 'Parent Registration',
        kicker: 'New Account · Registration',
        roleLabel: 'For Parents',
        description: 'Create a family account to request screened, qualified 1-on-1 home or online tutors.',
        shareDescription:
          'Welcome to Ador Tutorial Center! Please register to create your account and access our services, including hiring qualified, carefully screened, and experienced tutors.',
        primaryCtaLabel: 'Start Parent Registration',
        counterpartPrompt: 'Already have a parent account?',
        counterpartLabel: 'Sign In to Parent Portal',
        alternateRolePrompt: 'Are you an educator applying to teach?',
        alternateRoleLabel: 'Switch to Tutor Registration',
        sectionHeading: 'Parent Account & Tutor Matching Steps',
        destinationSummary: 'For families creating an account to hire a tutor',
        steps: [
          {
            num: '01.',
            title: 'Register Your Family Account',
            detail:
              "Share your child's grade level, curriculum, preferred subjects, schedule, and location for home or online lessons.",
          },
          {
            num: '02.',
            title: 'Account Activation & Tutor Matching',
            detail:
              'Our coordinators verify your intake and match your child with qualified, carefully screened, and experienced tutors.',
          },
          {
            num: '03.',
            title: 'Track Progress in Your Parent Portal',
            detail:
              'Sign in through the Parent Portal to review monthly progress reports, submit tuition receipts, and request tutors anytime.',
          },
        ],
      },
      'tutor-registration': {
        title: 'Tutor Registration',
        kicker: 'New Account · Registration',
        roleLabel: 'For Tutors',
        description: 'Apply to join the verified Ador educator network and access active tutoring placements.',
        shareDescription:
          'Welcome to Ador Tutorial Center! Please register to access available tutoring opportunities, complete the onboarding process, and become a member of our tutor network.',
        primaryCtaLabel: 'Start Tutor Registration',
        counterpartPrompt: 'Already registered as a tutor?',
        counterpartLabel: 'Sign In to Tutor Portal',
        alternateRolePrompt: 'Looking to hire a tutor for your child instead?',
        alternateRoleLabel: 'Switch to Parent Registration',
        sectionHeading: 'Tutor Onboarding Steps',
        destinationSummary: 'For educators applying to join the Ador tutor network',
        steps: [
          {
            num: '01.',
            title: 'Complete Your Educator Profile',
            detail:
              'Submit your academic qualifications, grade levels, subject specialties, availability, and verification documents.',
          },
          {
            num: '02.',
            title: 'Academic Review & Accreditation',
            detail:
              'Our academic team reviews your credentials and approves your profile to join the verified Ador tutor network.',
          },
          {
            num: '03.',
            title: 'Access Tutoring Opportunities',
            detail:
              'Sign in through the Tutor Portal to browse open placements, apply for jobs, and submit session reports.',
          },
        ],
      },
      'parent-portal': {
        title: 'Parent Portal',
        kicker: 'Existing Account · Portal Sign-In',
        roleLabel: 'Parent Workspace',
        description: 'Sign in to hire tutors, track student progress, review reports, and manage tuition receipts.',
        shareDescription:
          "Welcome to Ador Tutorial Center! Please sign in to your account to hire tutors, monitor your child's learning progress, review tutoring reports, and access other available services.",
        primaryCtaLabel: 'Sign In to Parent Portal',
        counterpartPrompt: 'Do not have a parent account yet?',
        counterpartLabel: 'Register as a New Parent',
        alternateRolePrompt: 'Are you a tutor signing in to teach?',
        alternateRoleLabel: 'Switch to Tutor Portal',
        sectionHeading: 'Inside Your Parent Workspace',
        destinationSummary:
          "Sign in to hire tutors, track your child's progress, and review reports",
        steps: [
          {
            num: '01.',
            title: 'Request & Hire Screened Tutors',
            detail:
              'Submit custom tutor requests specifying subject, schedule, location, and preferences for immediate academic matching.',
          },
          {
            num: '02.',
            title: 'Monitor Learning Progress & Reports',
            detail:
              "Review your child's verified monthly tutoring reports, attendance logs, and academic feedback from your assigned tutor.",
          },
          {
            num: '03.',
            title: 'Manage Tuition Payment Receipts',
            detail:
              'Upload monthly tuition receipts, keep your full payment history organized, and reach academic support directly.',
          },
        ],
      },
      'tutor-portal': {
        title: 'Tutor Portal',
        kicker: 'Existing Account · Portal Sign-In',
        roleLabel: 'Tutor Workspace',
        description: 'Sign in to manage your profile, apply for tutoring jobs, and submit session reports.',
        shareDescription:
          'Welcome to Ador Tutorial Center! Please sign in to your account to access your tutor dashboard, manage your profile, view available job opportunities, and access other relevant services.',
        primaryCtaLabel: 'Sign In to Tutor Portal',
        counterpartPrompt: 'New to Ador Tutorial Center?',
        counterpartLabel: 'Register as a New Tutor',
        alternateRolePrompt: 'Are you a parent checking student progress?',
        alternateRoleLabel: 'Switch to Parent Portal',
        sectionHeading: 'Inside Your Tutor Workspace',
        destinationSummary: 'Sign in to manage your tutor profile, jobs, and reports',
        steps: [
          {
            num: '01.',
            title: 'Browse & Apply for Tutoring Jobs',
            detail:
              'Inspect open home-to-home and online tutoring placements matching your subjects, grade levels, and location.',
          },
          {
            num: '02.',
            title: 'Manage Your Profile & Onboarding',
            detail:
              'Update your tutor photo, password, membership verification, and placement agreements from one workspace.',
          },
          {
            num: '03.',
            title: 'Submit Attendance & Monthly Reports',
            detail:
              'Log daily teaching sessions, submit monthly student academic evaluations, and view verified payout receipts.',
          },
        ],
      },
    },
  },

  am: {
    brandName: 'አዶር ቱቶሪያል ሴንተር',
    copyRegistrationLinkLabel: 'የምዝገባ ሊንክ ቅዳ',
    copyLinkLabel: 'ሊንክ ቅዳ',
    copiedLabel: 'ተቀድቷል!',
    backToHome: 'ወደ መነሻ ገጽ ተመለስ',
    modeRegistrationTab: 'ምዝገባ (አዲስ መለያ)',
    modePortalTab: 'ፖርታል (መግቢያ)',
    modeNewAccountShort: 'አዲስ መለያ',
    parentPortalSignInShort: 'የወላጅ ፖርታል መግቢያ',
    tutorPortalSignInShort: 'የመምህር ፖርታል መግቢያ',
    roleParent: 'ወላጅ',
    roleTutor: 'መምህር',
    roleAdmin: 'አስተዳዳሪ',
    newParentAccountCardTitle: 'አዲስ የወላጅ መለያ',
    newTutorAccountCardTitle: 'አዲስ የመምህር መለያ',
    registrationOnlyBadge: 'ለምዝገባ ብቻ',
    parentWorkspaceBadge: 'የወላጅ የሥራ ቦታ',
    tutorWorkspaceBadge: 'የመምህር የሥራ ቦታ',
    existingAccountsBadge: 'ለተመዘገቡ መለያዎች',
    newAccountFlowBadge: 'የአዲስ መለያ ሂደት',
    registeredMemberAccessBadge: 'የተመዘገቡ አባላት መዳረሻ',
    chooseDestinationTitle: 'ትክክለኛውን መድረሻ ይምረጡ',
    chooseDestinationSubtitle:
      'ምዝገባ አዲስ መለያ ለመፍጠር ነው። ፖርታሎች ወደ ነባር መለያዎ ለመግባት ናቸው።',
    groupRegistrationHeading: 'ምዝገባ · አዲስ መለያዎች',
    groupPortalsHeading: 'ፖርታሎች · የነባር መለያ መግቢያ',
    currentPageBadge: 'ያሉበት ገጽ',
    openActionLabel: 'ክፈት →',
    signedInAsPrefix: 'በአሁኑ ጊዜ የገቡት እንደ',
    signedInToEnterPrefix: 'ወደ',
    signedInSignOutSuffix: 'ለመግባት መጀመሪያ ይውጡ ወይም ወደ ዳሽቦርድዎ ይመለሱ።',
    openMyDashboardLabel: 'ዳሽቦርዴን ክፈት',
    openMyPortalLabel: 'ፖርታሌን ክፈት',
    signOutSwitchBtn: 'ውጣ እና መለያ ቀይር',
    roleSelectSignInTitle: 'ወደ ፖርታልዎ ይግቡ',
    roleSelectRegDesc:
      'አዲስ መለያ ለመፍጠር እንደ ወላጅ ወይም እንደ መምህር እየተመዘገቡ እንደሆነ ይምረጡ።',
    roleSelectPortalDesc:
      'ወደ ወላጅ ፖርታል ወይም ወደ መምህር ፖርታል እየገቡ እንደሆነ ይምረጡ።',
    roleSelectNeedNewAccount: 'አዲስ መለያ ያስፈልግዎታል?',
    roleSelectSwitchToReg: 'ወደ ምዝገባ ቀይር',
    signInAdminTitle: 'የአስተዳዳሪ መግቢያ',
    signInAdminSubtitle: 'የተፈቀደላቸው ሠራተኞች እና የአስተዳደር ኃላፊዎች መግቢያ።',
    signInDefaultTitle: 'መግቢያ',
    signInDefaultSubtitle: 'ወደ ፖርታልዎ ለመግባት የተመዘገበ ኢሜይልዎን እና የይለፍ ቃልዎን ያስገቡ።',
    signInPasswordPlaceholder: 'የይለፍ ቃልዎን ያስገቡ',
    signInInvalidParentError:
      'ይህ የወላጅ ኢሜይል ወይም የይለፍ ቃል አልተመዘገበም። እባክዎ መረጃዎን አረጋግጠው እንደገና ይሞክሩ።',
    signInInvalidTutorError:
      'ይህ የመምህር ኢሜይል ወይም የይለፍ ቃል አልተመዘገበም። እባክዎ መረጃዎን አረጋግጠው እንደገና ይሞክሩ።',
    signInInvalidAdminError:
      'መዳረሻ ተከልክሏል፡ ይህ ኢሜይል በተፈቀደላቸው የአስተዳዳሪዎች ዝርዝር ውስጥ አልተመዘገበም።',
    signInLegacyAccountError:
      'ይህ የሙከራ መለያ ተሰርዟል። እባክዎ በራስዎ የተመዘገበ ኢሜይል እና የይለፍ ቃል ይግቡ።',
    routes: {
      'parent-registration': {
        title: 'የወላጅ ምዝገባ',
        kicker: 'አዲስ መለያ · ምዝገባ',
        roleLabel: 'ለወላጆች',
        description: 'መምህር ለመቅጠር መለያ ለሚፈጥሩ ቤተሰቦች',
        shareDescription:
          'ወደ አዶር ቱቶሪያል ሴንተር እንኳን በደህና መጡ! መለያዎን ለመፍጠር እና ብቁ፣ በጥንቃቄ የተጣሩ እና ልምድ ያላቸው መምህራንን መቅጠርን ጨምሮ አገልግሎቶቻችንን ለማግኘት እባክዎ ይመዝገቡ።',
        primaryCtaLabel: 'የወላጅ ምዝገባ ጀምር',
        counterpartPrompt: 'ቀድሞውኑ የወላጅ መለያ አለዎት?',
        counterpartLabel: 'ወደ ወላጅ ፖርታል ይግቡ',
        alternateRolePrompt: 'ለማስተማር የሚያመለክቱ መምህር ነዎት?',
        alternateRoleLabel: 'ወደ መምህር ምዝገባ ቀይር',
        sectionHeading: 'የወላጅ መለያ እና የመምህር ምደባ ደረጃዎች',
        destinationSummary: 'መምህር ለመቅጠር መለያ ለሚፈጥሩ ቤተሰቦች',
        steps: [
          {
            num: '01.',
            title: 'የቤተሰብ መለያዎን ይመዝግቡ',
            detail:
              'ለቤት ወይም ለኦንላይን ትምህርት የልጅዎን የክፍል ደረጃ፣ ሥርዓተ ትምህርት፣ ተመራጭ የትምህርት ዓይነቶች፣ መርሐ ግብር እና አድራሻ ያስገቡ።',
          },
          {
            num: '02.',
            title: 'የመለያ ማረጋገጫ እና የመምህር ምደባ',
            detail:
              'አስተባባሪዎቻችን መረጃዎን አረጋግጠው ልጅዎን ብቁ፣ በጥንቃቄ ከተጣሩ እና ልምድ ካላቸው መምህራን ጋር ያገናኛሉ።',
          },
          {
            num: '03.',
            title: 'በወላጅ ፖርታልዎ እድገትን ይከታተሉ',
            detail:
              'ወርሃዊ የትምህርት ሪፖርቶችን ለመመልከት፣ የክፍያ ደረሰኞችን ለማስገባት እና በማንኛውም ጊዜ መምህር ለመጠየቅ ወደ ወላጅ ፖርታል ይግቡ።',
          },
        ],
      },
      'tutor-registration': {
        title: 'የመምህር ምዝገባ',
        kicker: 'አዲስ መለያ · ምዝገባ',
        roleLabel: 'ለመምህራን',
        description: 'የአዶር መምህራን መረብን ለመቀላቀል ለሚያመለክቱ መምህራን',
        shareDescription:
          'ወደ አዶር ቱቶሪያል ሴንተር እንኳን በደህና መጡ! ያሉትን የማስተማር ዕድሎች ለማግኘት፣ የምዝገባ ሂደቱን ለማጠናቀቅ እና የመምህራን መረባችን አባል ለመሆን እባክዎ ይመዝገቡ።',
        primaryCtaLabel: 'የመምህር ምዝገባ ጀምር',
        counterpartPrompt: 'ቀድሞውኑ እንደ መምህር ተመዝግበዋል?',
        counterpartLabel: 'ወደ መምህር ፖርታል ይግቡ',
        alternateRolePrompt: 'ለልጅዎ መምህር መቅጠር ይፈልጋሉ?',
        alternateRoleLabel: 'ወደ ወላጅ ምዝገባ ቀይር',
        sectionHeading: 'የመምህር ምዝገባ እና ቅበላ ደረጃዎች',
        destinationSummary: 'የአዶር መምህራን መረብን ለመቀላቀል ለሚያመለክቱ መምህራን',
        steps: [
          {
            num: '01.',
            title: 'የመምህርነት መገለጫዎን ይሙሉ',
            detail:
              'የትምህርት ማስረጃዎን፣ የሚያስተምሯቸውን የክፍል ደረጃዎች፣ የትምህርት ዓይነቶች፣ የጊዜ ሰሌዳ እና የማረጋገጫ ሰነዶችን ያስገቡ።',
          },
          {
            num: '02.',
            title: 'የአካዳሚክ ግምገማ እና ማረጋገጫ',
            detail:
              'የአካዳሚክ ቡድናችን ሰነዶችዎን ገምግሞ የተረጋገጠውን የአዶር መምህራን መረብ እንዲቀላቀሉ መገለጫዎን ያጸድቃል።',
          },
          {
            num: '03.',
            title: 'የማስተማር ዕድሎችን ያግኙ',
            detail:
              'ክፍት የማስተማር ሥራዎችን ለመመልከት፣ ለሥራ ለማመልከት እና የትምህርት ሪፖርቶችን ለማስገባት ወደ መምህር ፖርታል ይግቡ።',
          },
        ],
      },
      'parent-portal': {
        title: 'የወላጅ ፖርታል',
        kicker: 'ነባር መለያ · የፖርታል መግቢያ',
        roleLabel: 'የወላጅ የሥራ ቦታ',
        description: 'መምህራንን ለመቅጠር፣ የልጅዎን እድገት ለመከታተል እና ሪፖርቶችን ለመመልከት ይግቡ',
        shareDescription:
          'ወደ አዶር ቱቶሪያል ሴንተር እንኳን በደህና መጡ! መምህራንን ለመቅጠር፣ የልጅዎን የትምህርት እድገት ለመከታተል፣ የቱቶሪያል ሪፖርቶችን ለመገምገም እና ሌሎች አገልግሎቶችን ለማግኘት እባክዎ ወደ መለያዎ ይግቡ።',
        primaryCtaLabel: 'ወደ ወላጅ ፖርታል ይግቡ',
        counterpartPrompt: 'እስካሁን የወላጅ መለያ የለዎትም?',
        counterpartLabel: 'እንደ አዲስ ወላጅ ይመዝገቡ',
        alternateRolePrompt: 'ለማስተማር የሚገቡ መምህር ነዎት?',
        alternateRoleLabel: 'ወደ መምህር ፖርታል ቀይር',
        sectionHeading: 'በወላጅ የሥራ ቦታዎ ውስጥ',
        destinationSummary: 'መምህራንን ለመቅጠር፣ የልጅዎን እድገት ለመከታተል እና ሪፖርቶችን ለመመልከት ይግቡ',
        steps: [
          {
            num: '01.',
            title: 'የተጣሩ መምህራንን ይጠይቁ እና ይቅጠሩ',
            detail:
              'ለፈጣን የአካዳሚክ ምደባ የትምህርት ዓይነት፣ መርሐ ግብር፣ አድራሻ እና ምርጫዎችዎን በመግለጽ የመምህር ጥያቄ ያቅርቡ።',
          },
          {
            num: '02.',
            title: 'የትምህርት እድገትን እና ሪፖርቶችን ይከታተሉ',
            detail:
              'የልጅዎን የተረጋገጡ ወርሃዊ የትምህርት ሪፖርቶች፣ የመገኘት መዝገቦች እና ከተመደበው መምህር የሚሰጡ የአካዳሚክ አስተያየቶችን ይመልከቱ።',
          },
          {
            num: '03.',
            title: 'የትምህርት ክፍያ ደረሰኞችን ያስተዳድሩ',
            detail:
              'ወርሃዊ የክፍያ ደረሰኞችን ይላኩ፣ ሙሉ የክፍያ ታሪክዎን በሥርዓት ይያዙ እና የአካዳሚክ ድጋፍን በቀጥታ ያግኙ።',
          },
        ],
      },
      'tutor-portal': {
        title: 'የመምህር ፖርታል',
        kicker: 'ነባር መለያ · የፖርታል መግቢያ',
        roleLabel: 'የመምህር የሥራ ቦታ',
        description: 'የመምህር መገለጫዎን፣ ሥራዎችን እና ሪፖርቶችን ለማስተዳደር ይግቡ',
        shareDescription:
          'ወደ አዶር ቱቶሪያል ሴንተር እንኳን በደህና መጡ! የመምህር ዳሽቦርድዎን ለማግኘት፣ መገለጫዎን ለማስተዳደር፣ ክፍት የሥራ ዕድሎችን ለመመልከት እና ሌሎች ተዛማጅ አገልግሎቶችን ለማግኘት እባክዎ ወደ መለያዎ ይግቡ።',
        primaryCtaLabel: 'ወደ መምህር ፖርታል ይግቡ',
        counterpartPrompt: 'ለአዶር ቱቶሪያል ሴንተር አዲስ ነዎት?',
        counterpartLabel: 'እንደ አዲስ መምህር ይመዝገቡ',
        alternateRolePrompt: 'የተማሪ እድገትን የሚከታተሉ ወላጅ ነዎት?',
        alternateRoleLabel: 'ወደ ወላጅ ፖርታል ቀይር',
        sectionHeading: 'በመምህር የሥራ ቦታዎ ውስጥ',
        destinationSummary: 'የመምህር መገለጫዎን፣ ሥራዎችን እና ሪፖርቶችን ለማስተዳደር ይግቡ',
        steps: [
          {
            num: '01.',
            title: 'የማስተማር ሥራዎችን ይፈልጉ እና ያመልክቱ',
            detail:
              'ከትምህርት ዓይነቶችዎ፣ ከክፍል ደረጃዎችዎ እና ከአካባቢዎ ጋር የሚስማሙ ክፍት የቤት-ለቤት እና የኦንላይን ሥራዎችን ይመልከቱ።',
          },
          {
            num: '02.',
            title: 'መገለጫዎን እና የአባልነት ሂደትዎን ያስተዳድሩ',
            detail:
              'የመምህር ፎቶዎን፣ የይለፍ ቃልዎን፣ የአባልነት ማረጋገጫዎን እና የምደባ ስምምነቶችን ከአንድ የሥራ ቦታ ያዘምኑ።',
          },
          {
            num: '03.',
            title: 'የመገኘት እና ወርሃዊ ሪፖርቶችን ያስገቡ',
            detail:
              'ዕለታዊ የማስተማር ክፍለ ጊዜዎችን ይመዝግቡ፣ ወርሃዊ የተማሪ ግምገማዎችን ያቅርቡ እና የተረጋገጡ የክፍያ ደረሰኞችን ይመልከቱ።',
          },
        ],
      },
    },
  },

  om: {
    brandName: 'Ador Tutorial Center',
    copyRegistrationLinkLabel: 'Liinkii Galmee Garagalchi',
    copyLinkLabel: 'Liinkii Garagalchi',
    copiedLabel: 'Garagalchameera!',
    backToHome: 'Gara Fuula Jalqabaatti Deebiʼi',
    modeRegistrationTab: 'Galmee (Herrega Haaraa)',
    modePortalTab: 'Poortaalii (Seensa)',
    modeNewAccountShort: 'Herrega Haaraa',
    parentPortalSignInShort: 'Seensa Poortaalii Maatii',
    tutorPortalSignInShort: 'Seensa Poortaalii Barsiisaa',
    roleParent: 'Maatii',
    roleTutor: 'Barsiisaa',
    roleAdmin: 'Bulchaa',
    newParentAccountCardTitle: 'Herrega Maatii Haaraa',
    newTutorAccountCardTitle: 'Herrega Barsiisaa Haaraa',
    registrationOnlyBadge: 'Galmeef Qofa',
    parentWorkspaceBadge: 'Iddoo Hojii Maatii',
    tutorWorkspaceBadge: 'Iddoo Hojii Barsiisaa',
    existingAccountsBadge: 'Herregoota Jiruu',
    newAccountFlowBadge: 'Adeemsa Herrega Haaraa',
    registeredMemberAccessBadge: 'Seensa Miseensota Galmaaʼanii',
    chooseDestinationTitle: 'Bakka Sirrii Filadhu',
    chooseDestinationSubtitle:
      'Galmeen herrega haaraa uumuuf gargaara. Poortaaliin herrega qabdanitti seenuuf gargaara.',
    groupRegistrationHeading: 'Galmee · Herregoota Haaraa',
    groupPortalsHeading: 'Poortaalota · Seensa Herrega Jiruu',
    currentPageBadge: 'Fuula Ammaa',
    openActionLabel: 'Bani →',
    signedInAsPrefix: 'Yeroo ammaa kanatti kan seentan akka',
    signedInToEnterPrefix: 'Gara',
    signedInSignOutSuffix: 'seenuuf jalqaba bahi yookaan gara daashboordii keetti deebiʼi.',
    openMyDashboardLabel: 'Daashboordii Koo Bani',
    openMyPortalLabel: 'Poortaalii Koo Bani',
    signOutSwitchBtn: 'Bahiitii Herrega Jijjiiri',
    roleSelectSignInTitle: 'Gara Poortaalii Keetti Seeni',
    roleSelectRegDesc:
      'Herrega haaraa uumuuf akka Maatiitti yookaan akka Barsiisaatti galmaaʼuu kee filadhu.',
    roleSelectPortalDesc:
      'Gara Poortaalii Maatiitti yookaan Poortaalii Barsiisaatti seenuu kee filadhu.',
    roleSelectNeedNewAccount: 'Herrega haaraa barbaaddaa?',
    roleSelectSwitchToReg: 'Gara Galmeetti Jijjiiri',
    signInAdminTitle: 'Seensa Bulchaa',
    signInAdminSubtitle: 'Seensa hojjettoota hayyamamanii fi bulchitoota olaanoo.',
    signInDefaultTitle: 'Seensa',
    signInDefaultSubtitle: 'Poortaalii kee banuuf imeelii fi jecha icciitii galmaaʼe galchi.',
    signInPasswordPlaceholder: 'Jecha icciitii kee galchi',
    signInInvalidParentError:
      'Imeeliin yookaan jechi icciitii maatii sirrii miti yookaan hin galmoofne. Maaloo irra deebiʼii yaali.',
    signInInvalidTutorError:
      'Imeeliin yookaan jechi icciitii barsiisaa sirrii miti yookaan hin galmoofne. Maaloo irra deebiʼii yaali.',
    signInInvalidAdminError:
      'Hayyamni dhoorkameera: Imeeliin kun tarree bulchitootaa hayyamaman keessa hin jiru.',
    signInLegacyAccountError:
      'Herregni yaalii duraanii kun dhaabbataan haqameera. Maaloo imeelii fi jecha icciitii keetiin seeni.',
    routes: {
      'parent-registration': {
        title: 'Galmee Maatii',
        kicker: 'Herrega Haaraa · Galmee',
        roleLabel: 'Maatiif',
        description: 'Maatiiwwan barsiisaa qacaruuf herrega uumaniif',
        shareDescription:
          'Baga gara Ador Tutorial Center nagaan dhuftan! Herrega keessan uumuuf akkasumas barsiisota gahumsa qaban, of eeggannoon filatamanii fi muuxannoo qaban qacaruu dabalatee tajaajila keenya argachuuf maaloo galmaaʼaa.',
        primaryCtaLabel: 'Galmee Maatii Jalqabi',
        counterpartPrompt: 'Duraan herrega maatii qabduu?',
        counterpartLabel: 'Gara Poortaalii Maatiitti Seeni',
        alternateRolePrompt: 'Barsiisuuf kan iyyattan barsiisaa dhaa?',
        alternateRoleLabel: 'Gara Galmee Barsiisaatti Jijjiiri',
        sectionHeading: 'Tarkaanfiiwwan Herrega Maatii fi Walitti Qabsiisuu Barsiisaa',
        destinationSummary: 'Maatiiwwan barsiisaa qacaruuf herrega uumaniif',
        steps: [
          {
            num: '01.',
            title: 'Herrega Maatii Keessan Galmeessaa',
            detail:
              'Barnoota manaa yookaan onlaayiniif sadarkaa kutaa mucaa keessanii, sirna barnootaa, gosoota barnootaa, sagantaa fi bakka jireenyaa galchaa.',
          },
          {
            num: '02.',
            title: 'Mirkaneessa Herregaa fi Ramaddii Barsiisaa',
            detail:
              'Qindeessitoonni keenya odeeffannoo keessan mirkaneessanii mucaa keessan barsiisota gahumsaa fi muuxannoo qaban waliin wal qunnamsiisu.',
          },
          {
            num: '03.',
            title: 'Poortaalii Maatii Keessatti Fooyyaʼiinsa Hordofaa',
            detail:
              'Gabaasa jiʼaa ilaaluuf, nagahee kaffaltii erguuf fi yeroo barbaaddanitti barsiisaa gaafachuuf gara Poortaalii Maatiitti seenaa.',
          },
        ],
      },
      'tutor-registration': {
        title: 'Galmee Barsiisaa',
        kicker: 'Herrega Haaraa · Galmee',
        roleLabel: 'Barsiisotaaf',
        description: 'Barsiisota neetworkii barsiisota Adoritti makamuuf iyyataniif',
        shareDescription:
          'Baga gara Ador Tutorial Center nagaan dhuftan! Carraa barsiisuu jiru argachuuf, adeemsa galmee xumuruuf fi miseensa neetworkii barsiisota keenyaa taʼuuf maaloo galmaaʼaa.',
        primaryCtaLabel: 'Galmee Barsiisaa Jalqabi',
        counterpartPrompt: 'Duraan akka barsiisaatti galmooftanii?',
        counterpartLabel: 'Gara Poortaalii Barsiisaatti Seeni',
        alternateRolePrompt: 'Mucaa keessaniif barsiisaa qacaruu barbaadduu?',
        alternateRoleLabel: 'Gara Galmee Maatiitti Jijjiiri',
        sectionHeading: 'Tarkaanfiiwwan Galmee Barsiisaa',
        destinationSummary: 'Barsiisota neetworkii barsiisota Adoritti makamuuf iyyataniif',
        steps: [
          {
            num: '01.',
            title: 'Piroofaayilii Barsiisummaa Keessan Guutaa',
            detail:
              'Ragaa barnootaa, sadarkaa kutaa, gosoota barnootaa, yeroo mijataa fi sanadoota mirkaneessaa dhiyeessaa.',
          },
          {
            num: '02.',
            title: 'Gamaaggama Barnootaa fi Mirkaneessa',
            detail:
              'Gareen barnootaa keenya ragaa keessan sakattaʼee neetworkii barsiisota Ador mirkanaaʼetti akka makamtan hayyama.',
          },
          {
            num: '03.',
            title: 'Carraa Hojii Barsiisuu Argadhaa',
            detail:
              'Carraa hojii banaa ilaaluuf, hojii irratti iyyachuuf fi gabaasa barnootaa erguuf gara Poortaalii Barsiisaatti seenaa.',
          },
        ],
      },
      'parent-portal': {
        title: 'Poortaalii Maatii',
        kicker: 'Herrega Jiruu · Seensa Poortaalii',
        roleLabel: 'Iddoo Hojii Maatii',
        description: 'Barsiisota qacaruuf, fooyyaʼiinsa mucaa keessanii hordofuuf fi gabaasa ilaaluuf seenaa',
        shareDescription:
          'Baga gara Ador Tutorial Center nagaan dhuftan! Barsiisota qacaruuf, fooyyaʼiinsa barnootaa mucaa keessanii hordofuuf, gabaasa barnootaa ilaaluuf fi tajaajiloota biroo argachuuf maaloo gara herrega keessaniitti seenaa.',
        primaryCtaLabel: 'Gara Poortaalii Maatiitti Seeni',
        counterpartPrompt: 'Ammaaf herrega maatii hin qabdanii?',
        counterpartLabel: 'Akka Maatii Haaraatti Galmaaʼaa',
        alternateRolePrompt: 'Barsiisuuf kan seentan barsiisaa dhaa?',
        alternateRoleLabel: 'Gara Poortaalii Barsiisaatti Jijjiiri',
        sectionHeading: 'Keessa Iddoo Hojii Maatii Keessanii',
        destinationSummary:
          'Barsiisota qacaruuf, fooyyaʼiinsa mucaa keessanii hordofuuf fi gabaasa ilaaluuf seenaa',
        steps: [
          {
            num: '01.',
            title: 'Barsiisota Filataman Gaafadhaa fi Qacaraa',
            detail:
              'Ramaddii ariifataaf gosa barnootaa, sagantaa, bakka fi filannoo keessan ibsuun gaaffii barsiisaa ergaa.',
          },
          {
            num: '02.',
            title: 'Fooyyaʼiinsa Barnootaa fi Gabaasa Hordofaa',
            detail:
              'Gabaasa jiʼaa mirkanaaʼe, galmee hirmaannaa fi yaada barnootaa barsiisaa mucaa keessanii ilaalaa.',
          },
          {
            num: '03.',
            title: 'Nagahee Kaffaltii Barnootaa Bulchaa',
            detail:
              'Nagahee kaffaltii jiʼaa ol kaaʼaa, seenaa kaffaltii keessan qindeessaa fi deeggarsa barnootaa kallattiin qunnamaa.',
          },
        ],
      },
      'tutor-portal': {
        title: 'Poortaalii Barsiisaa',
        kicker: 'Herrega Jiruu · Seensa Poortaalii',
        roleLabel: 'Iddoo Hojii Barsiisaa',
        description: 'Piroofaayilii barsiisaa, hojiiwwan fi gabaasa bulchuuf seenaa',
        shareDescription:
          'Baga gara Ador Tutorial Center nagaan dhuftan! Daashboordii barsiisaa keessan banuuf, piroofaayilii keessan bulchuuf, carraa hojii banaa ilaaluuf fi tajaajiloota biroo argachuuf maaloo gara herrega keessaniitti seenaa.',
        primaryCtaLabel: 'Gara Poortaalii Barsiisaatti Seeni',
        counterpartPrompt: 'Ador Tutorial Center keessatti haaraa dhaa?',
        counterpartLabel: 'Akka Barsiisaa Haaraatti Galmaaʼaa',
        alternateRolePrompt: 'Fooyyaʼiinsa barataa kan hordoftan maatii dhaa?',
        alternateRoleLabel: 'Gara Poortaalii Maatiitti Jijjiiri',
        sectionHeading: 'Keessa Iddoo Hojii Barsiisaa Keessanii',
        destinationSummary: 'Piroofaayilii barsiisaa, hojiiwwan fi gabaasa bulchuuf seenaa',
        steps: [
          {
            num: '01.',
            title: 'Hojiiwwan Barsiisuu Sakattaʼaa fi Iyyadhaa',
            detail:
              'Carraa hojii manaa fi onlaayinii gosa barnootaa, kutaa fi naannoo keessaniif mijatu ilaalaa.',
          },
          {
            num: '02.',
            title: 'Piroofaayilii fi Galmee Keessan Bulchaa',
            detail:
              'Suuraa barsiisaa, jecha icciitii, mirkaneessa miseensummaa fi waliigaltee hojii bakka tokkotti haaromsaa.',
          },
          {
            num: '03.',
            title: 'Hirmaannaa Guyyaa fi Gabaasa Jiʼaa Ergaa',
            detail:
              'Turtii barsiisuu guyyaa galmeessaa, madaallii barataa jiʼaa dhiyeessaa fi nagahee kaffaltii mirkanaaʼe ilaalaa.',
          },
        ],
      },
    },
  },

  ti: {
    brandName: 'ኣዶር ቱቶሪያል ሴንተር',
    copyRegistrationLinkLabel: 'ናይ ምዝገባ ሊንክ ቅዳሕ',
    copyLinkLabel: 'ሊንክ ቅዳሕ',
    copiedLabel: 'ተቐዲሑ!',
    backToHome: 'ናብ መበገሲ ገጽ ተመለስ',
    modeRegistrationTab: 'ምዝገባ (ሓድሽ ኣካውንት)',
    modePortalTab: 'ፖርታል (መእተዊ)',
    modeNewAccountShort: 'ሓድሽ ኣካውንት',
    parentPortalSignInShort: 'መእተዊ ፖርታል ወላዲ',
    tutorPortalSignInShort: 'መእተዊ ፖርታል መምህር',
    roleParent: 'ወላዲ',
    roleTutor: 'መምህር',
    roleAdmin: 'ኣመሓዳሪ',
    newParentAccountCardTitle: 'ሓድሽ ኣካውንት ወላዲ',
    newTutorAccountCardTitle: 'ሓድሽ ኣካውንት መምህር',
    registrationOnlyBadge: 'ንምዝገባ ጥራይ',
    parentWorkspaceBadge: 'ቦታ ስራሕ ወላዲ',
    tutorWorkspaceBadge: 'ቦታ ስራሕ መምህር',
    existingAccountsBadge: 'ንዝተመዝገቡ ኣካውንታት',
    newAccountFlowBadge: 'መስርሕ ሓድሽ ኣካውንት',
    registeredMemberAccessBadge: 'መእተዊ ዝተመዝገቡ ኣባላት',
    chooseDestinationTitle: 'ትኽክለኛ መድረሻ ምረጹ',
    chooseDestinationSubtitle:
      'ምዝገባ ሓድሽ ኣካውንት ንምፍጣር እዩ። ፖርታላት ናብ ዘለኩም ኣካውንት ንምእታው እዮም።',
    groupRegistrationHeading: 'ምዝገባ · ሓደስቲ ኣካውንታት',
    groupPortalsHeading: 'ፖርታላት · መእተዊ ነባር ኣካውንት',
    currentPageBadge: 'ዘለኹምዎ ገጽ',
    openActionLabel: 'ክፈት →',
    signedInAsPrefix: 'ኣብዚ እዋን ኣቲኹም ዘለኹም ከም',
    signedInToEnterPrefix: 'ናብ',
    signedInSignOutSuffix: 'ንምእታው ቅድም ውጹ ወይ ናብ ዳሽቦርድኩም ተመለሱ።',
    openMyDashboardLabel: 'ዳሽቦርደይ ክፈት',
    openMyPortalLabel: 'ፖርታለይ ክፈት',
    signOutSwitchBtn: 'ውጻእ እሞ ኣካውንት ቀይር',
    roleSelectSignInTitle: 'ናብ ፖርታልኩም እተዉ',
    roleSelectRegDesc:
      'ሓድሽ ኣካውንት ንምፍጣር ከም ወላዲ ወይ ከም መምህር ትምዝገቡ ከም ዘለኹም ምረጹ።',
    roleSelectPortalDesc:
      'ናብ ፖርታል ወላዲ ወይ ናብ ፖርታል መምህር ትኣትዉ ከም ዘለኹም ምረጹ።',
    roleSelectNeedNewAccount: 'ሓድሽ ኣካውንት የድልየኩም ድዩ?',
    roleSelectSwitchToReg: 'ናብ ምዝገባ ቀይር',
    signInAdminTitle: 'ናይ ኣመሓዳሪ መእተዊ',
    signInAdminSubtitle: 'ናይ ፍቑዳት ሰራሕተኛታትን ኣመሓደርትን መእተዊ።',
    signInDefaultTitle: 'መእተዊ',
    signInDefaultSubtitle: 'ናብ ፖርታልኩም ንምእታው ዝተመዝገበ ኢመይልኩምን መሕለፊ ቃልኩምን ኣእትዉ።',
    signInPasswordPlaceholder: 'መሕለፊ ቃልኩም ኣእትዉ',
    signInInvalidParentError:
      'ዘይትኽክል ወይ ዘይተመዝገበ ሓበሬታ ወላዲ። በጃኹም ኢመይልኩምን መሕለፊ ቃልኩምን ኣረጋጊጽኩም እንደገና ፈትኑ።',
    signInInvalidTutorError:
      'ዘይትኽክል ወይ ዘይተመዝገበ ሓበሬታ መምህር። በጃኹም ኢመይልኩምን መሕለፊ ቃልኩምን ኣረጋጊጽኩም እንደገና ፈትኑ።',
    signInInvalidAdminError:
      'መእተዊ ተኸልኪሉ፡ እዚ ኢመይል ኣብ ዝርዝር ፍቑዳት ኣመሓደርቲ ኣይተመዝገበን።',
    signInLegacyAccountError:
      'እዚ ናይ ፈተነ ኣካውንት ንሓዋሩ ተዓጽዩ እዩ። በጃኹም ብናይ ባዕልኹም ዝተመዝገበ ኢመይልን መሕለፊ ቃልን እተዉ።',
    routes: {
      'parent-registration': {
        title: 'ምዝገባ ወላዲ',
        kicker: 'ሓድሽ ኣካውንት · ምዝገባ',
        roleLabel: 'ንወለዲ',
        description: 'መምህር ንምቑጻር ኣካውንት ንዝፈጥሩ ስድራቤታት',
        shareDescription:
          'ናብ ኣዶር ቱቶሪያል ሴንተር ብደሓን መጻእኩም! ኣካውንትኩም ንምፍጣርን ብቑዓት፣ ብጥንቃቐ ዝተመርመሩን ልምዲ ዘለዎምን መምህራን ምቑጻር ሓዊሱ ኣገልግሎታትና ንምርካብን በጃኹም ተመዝገቡ።',
        primaryCtaLabel: 'ምዝገባ ወላዲ ጀምር',
        counterpartPrompt: 'ቅድሚ ሕጂ ኣካውንት ወላዲ ኣለኩም ድዩ?',
        counterpartLabel: 'ናብ ፖርታል ወላዲ እተዉ',
        alternateRolePrompt: 'ንምምሃር እተመልክቱ መምህር ዲኹም?',
        alternateRoleLabel: 'ናብ ምዝገባ መምህር ቀይር',
        sectionHeading: 'ደረጃታት ኣካውንት ወላዲን ምምዳብ መምህርን',
        destinationSummary: 'መምህር ንምቑጻር ኣካውንት ንዝፈጥሩ ስድራቤታት',
        steps: [
          {
            num: '01.',
            title: 'ኣካውንት ስድራቤትኩም መዝግቡ',
            detail:
              'ንትምህርቲ ገዛ ወይ ኦንላይን ደረጃ ክፍሊ ውላድኩም፣ ሥርዓተ ትምህርቲ፣ ተመረጽቲ ዓይነታት ትምህርቲ፣ ሰሌዳ ግዜን ኣድራሻን ኣእትዉ።',
          },
          {
            num: '02.',
            title: 'ምርግጋጽ ኣካውንትን ምምዳብ መምህርን',
            detail:
              'ኣወሃሃድትና ሓበሬታኹም ኣረጋጊጾም ንውላድኩም ምስ ብቑዓት፣ ብጥንቃቐ ዝተመርመሩን ልምዲ ዘለዎምን መምህራን የራኽብዎ።',
          },
          {
            num: '03.',
            title: 'ኣብ ፖርታል ወላዲኹም ምዕባለ ተኸታተሉ',
            detail:
              'ወርሓዊ ጸብጻባት ትምህርቲ ንምርኣይ፣ ቅብሊት ክፍሊት ንምልኣኽን ኣብ ዝደለኹምዎ ግዜ መምህር ንምሕታትን ናብ ፖርታል ወላዲ እተዉ።',
          },
        ],
      },
      'tutor-registration': {
        title: 'ምዝገባ መምህር',
        kicker: 'ሓድሽ ኣካውንት · ምዝገባ',
        roleLabel: 'ንመምህራን',
        description: 'ናብ መርበብ መምህራን ኣዶር ንምጽንባር ንዘመልክቱ መምህራን',
        shareDescription:
          'ናብ ኣዶር ቱቶሪያል ሴንተር ብደሓን መጻእኩም! ዘለዉ ዕድላት ምምሃር ንምርካብ፣ መስርሕ ምዝገባ ንምዝዛምን ኣባል መርበብ መምህራንና ንምዃንን በጃኹም ተመዝገቡ።',
        primaryCtaLabel: 'ምዝገባ መምህር ጀምር',
        counterpartPrompt: 'ቅድሚ ሕጂ ከም መምህር ተመዝጊብኩም ዲኹም?',
        counterpartLabel: 'ናብ ፖርታል መምህር እተዉ',
        alternateRolePrompt: 'ንውላድኩም መምህር ክትቆጽሩ ትደልዩ ዲኹም?',
        alternateRoleLabel: 'ናብ ምዝገባ ወላዲ ቀይር',
        sectionHeading: 'ደረጃታት ምዝገባን ምቕባልን መምህር',
        destinationSummary: 'ናብ መርበብ መምህራን ኣዶር ንምጽንባር ንዘመልክቱ መምህራን',
        steps: [
          {
            num: '01.',
            title: 'መግለጺ መምህርነትኩም ምልኡ',
            detail:
              'መረጋገጺ ትምህርትኹም፣ ደረጃታት ክፍሊ፣ ዓይነታት ትምህርቲ፣ ዝምችእ ሰዓትን ሰነዳት ምርግጋጽን ኣቕርቡ።',
          },
          {
            num: '02.',
            title: 'ኣካዳሚያዊ ግምገማን ምርግጋጽን',
            detail:
              'ኣካዳሚያዊ ጉጅለና ሰነዳትኩም መርሚሩ ናብ ዝተረጋገጸ መርበብ መምህራን ኣዶር ክትጽንበሩ የጽድቕ።',
          },
          {
            num: '03.',
            title: 'ዕድላት ስራሕ ምምሃር ርኸቡ',
            detail:
              'ክፉታት ስራሓት ምምሃር ንምርኣይ፣ ንስራሕ ንምምልካትን ጸብጻብ ክፍለ ግዜ ንምልኣኽን ናብ ፖርታል መምህር እተዉ።',
          },
        ],
      },
      'parent-portal': {
        title: 'ፖርታል ወላዲ',
        kicker: 'ነባር ኣካውንት · መእተዊ ፖርታል',
        roleLabel: 'ቦታ ስራሕ ወላዲ',
        description: 'መምህራን ንምቑጻር፣ ምዕባለ ውላድኩም ንምክትታልን ጸብጻባት ንምርኣይን እተዉ',
        shareDescription:
          'ናብ ኣዶር ቱቶሪያል ሴንተር ብደሓን መጻእኩም! መምህራን ንምቑጻር፣ ምዕባለ ትምህርቲ ውላድኩም ንምክትታል፣ ጸብጻባት ቱቶሪያል ንምግምጋምን ካልኦት ኣገልግሎታት ንምርካብን በጃኹም ናብ ኣካውንትኩም እተዉ።',
        primaryCtaLabel: 'ናብ ፖርታል ወላዲ እተዉ',
        counterpartPrompt: 'ክሳብ ሕጂ ኣካውንት ወላዲ የብልኩምን ድዩ?',
        counterpartLabel: 'ከም ሓድሽ ወላዲ ተመዝገቡ',
        alternateRolePrompt: 'ንምምሃር ትኣትዉ መምህር ዲኹም?',
        alternateRoleLabel: 'ናብ ፖርታል መምህር ቀይር',
        sectionHeading: 'ኣብ ውሽጢ ቦታ ስራሕ ወላዲኹም',
        destinationSummary: 'መምህራን ንምቑጻር፣ ምዕባለ ውላድኩም ንምክትታልን ጸብጻባት ንምርኣይን እተዉ',
        steps: [
          {
            num: '01.',
            title: 'ዝተመርመሩ መምህራን ሕተቱን ቁጸሩን',
            detail:
              'ንቕልጡፍ ምምዳብ ዓይነት ትምህርቲ፣ ሰሌዳ ግዜ፣ ኣድራሻን ምርጫታትኩምን ብምግላጽ ሕቶ መምህር ኣቕርቡ።',
          },
          {
            num: '02.',
            title: 'ምዕባለ ትምህርትን ጸብጻባትን ተኸታተሉ',
            detail:
              'ዝተረጋገጹ ወርሓዊ ጸብጻባት ትምህርቲ ውላድኩም፣ መዝገብ ምርካብን ኣካዳሚያዊ ርኢቶ መምህርን ተመልከቱ።',
          },
          {
            num: '03.',
            title: 'ቅብሊታት ክፍሊት ትምህርቲ ኣመሓድሩ',
            detail:
              'ወርሓዊ ቅብሊታት ክፍሊት ስደዱ፣ ምሉእ ታሪኽ ክፍሊትኩም ብስርዓት ሓዙን ኣካዳሚያዊ ደገፍ ብቐጥታ ርኸቡን።',
          },
        ],
      },
      'tutor-portal': {
        title: 'ፖርታል መምህር',
        kicker: 'ነባር ኣካውንት · መእተዊ ፖርታል',
        roleLabel: 'ቦታ ስራሕ መምህር',
        description: 'መግለጺ መምህርኩም፣ ስራሓትን ጸብጻባትን ንምምሕዳር እተዉ',
        shareDescription:
          'ናብ ኣዶር ቱቶሪያል ሴንተር ብደሓን መጻእኩም! ናብ ዳሽቦርድ መምህርኩም ንምእታው፣ መግለጺኹም ንምምሕዳር፣ ክፉታት ዕድላት ስራሕ ንምርኣይን ካልኦት ኣገልግሎታት ንምርካብን በጃኹም ናብ ኣካውንትኩም እተዉ።',
        primaryCtaLabel: 'ናብ ፖርታል መምህር እተዉ',
        counterpartPrompt: 'ንኣዶር ቱቶሪያል ሴንተር ሓድሽ ዲኹም?',
        counterpartLabel: 'ከም ሓድሽ መምህር ተመዝገቡ',
        alternateRolePrompt: 'ምዕባለ ተማሃራይ ትከታተሉ ወላዲ ዲኹም?',
        alternateRoleLabel: 'ናብ ፖርታል ወላዲ ቀይር',
        sectionHeading: 'ኣብ ውሽጢ ቦታ ስራሕ መምህርኩም',
        destinationSummary: 'መግለጺ መምህርኩም፣ ስራሓትን ጸብጻባትን ንምምሕዳር እተዉ',
        steps: [
          {
            num: '01.',
            title: 'ስራሓት ምምሃር ድለዩን ኣመልክቱን',
            detail:
              'ምስ ዓይነታት ትምህርትኹም፣ ደረጃታት ክፍልኹምን ከባቢኹምን ዝሰማምዑ ክፉታት ናይ ገዛን ኦንላይንን ስራሓት ርኣዩ።',
          },
          {
            num: '02.',
            title: 'መግለጺኹምን ምዝገባኹምን ኣመሓድሩ',
            detail:
              'ስእሊ መምህርኩም፣ መሕለፊ ቃልኩም፣ ምርግጋጽ ኣባልነትን ስምምዓት ስራሕን ካብ ሓደ ቦታ ኣሐድሱ።',
          },
          {
            num: '03.',
            title: 'መዝገብ መዓልታዊን ወርሓዊ ጸብጻብን ኣቕርቡ',
            detail:
              'መዓልታዊ ክፍለ ግዜታት ምምሃር መዝግቡ፣ ወርሓዊ ግምገማ ተማሃራይ ኣቕርቡን ዝተረጋገጹ ቅብሊታት ክፍሊት ርኣዩን።',
          },
        ],
      },
    },
  },

  so: {
    brandName: 'Ador Tutorial Center',
    copyRegistrationLinkLabel: 'Nuqul Xiriirka Diiwaangelinta',
    copyLinkLabel: 'Nuqul Xiriirka',
    copiedLabel: 'Waa la nuqulay!',
    backToHome: 'Ku Noqo Bogga Hore',
    modeRegistrationTab: 'Isdiiwaangelin (Akoon Cusub)',
    modePortalTab: 'Barta Gelitaanka (Gal)',
    modeNewAccountShort: 'Akoon Cusub',
    parentPortalSignInShort: 'Gelitaanka Barta Waalidka',
    tutorPortalSignInShort: 'Gelitaanka Barta Macallinka',
    roleParent: 'Waalid',
    roleTutor: 'Macallin',
    roleAdmin: 'Maamul',
    newParentAccountCardTitle: 'Akoon Waalid Cusub',
    newTutorAccountCardTitle: 'Akoon Macallin Cusub',
    registrationOnlyBadge: 'Isdiiwaangelin Kaliya',
    parentWorkspaceBadge: 'Goobta Shaqada Waalidka',
    tutorWorkspaceBadge: 'Goobta Shaqada Macallinka',
    existingAccountsBadge: 'Akoonnada Jira',
    newAccountFlowBadge: 'Habka Akoonka Cusub',
    registeredMemberAccessBadge: 'Gelitaanka Xubnaha Diiwaangashan',
    chooseDestinationTitle: 'Dooro Meesha Saxda Ah',
    chooseDestinationSubtitle:
      'Isdiiwaangelintu waa abuurista akoon cusub. Baraha gelitaanku waa galitaanka akoon hore u jiray.',
    groupRegistrationHeading: 'Isdiiwaangelin · Akoonno Cusub',
    groupPortalsHeading: 'Baraha · Gelitaanka Akoonka Jira',
    currentPageBadge: 'Bogga Hadda',
    openActionLabel: 'Fur →',
    signedInAsPrefix: 'Waxaad hadda ku gashay sidii',
    signedInToEnterPrefix: 'Si aad u gasho',
    signedInSignOutSuffix: 'marka hore ka bax ama ku noqo dashboard-kaaga firfircoon.',
    openMyDashboardLabel: 'Fur Dashboard-kayga',
    openMyPortalLabel: 'Fur Bartayda',
    signOutSwitchBtn: 'Ka Bax oo Beddel Akoonka',
    roleSelectSignInTitle: 'Gal Bartaada',
    roleSelectRegDesc:
      'Dooro haddii aad isu diiwaangelinayso sidii Waalid ama Macallin si aad u abuurto akoon cusub.',
    roleSelectPortalDesc:
      'Dooro haddii aad gelayso Barta Waalidka ama Barta Macallinka.',
    roleSelectNeedNewAccount: 'Ma u baahan tahay akoon cusub?',
    roleSelectSwitchToReg: 'U Beddel Isdiiwaangelinta',
    signInAdminTitle: 'Gelitaanka Maamulka',
    signInAdminSubtitle: 'Gelitaanka shaqaalaha iyo maamulka la oggol yahay.',
    signInDefaultTitle: 'Gal',
    signInDefaultSubtitle: 'Geli iimaylkaaga iyo eraygaaga sirta ah ee diiwaangashan si aad u gasho bartaada.',
    signInPasswordPlaceholder: 'Geli eraygaaga sirta ah',
    signInInvalidParentError:
      'Xogta waalidku waa khalad ama lama diiwaangelin. Fadlan hubi iimaylkaaga iyo eraygaaga sirta ah oo mar kale isku day.',
    signInInvalidTutorError:
      'Xogta macallinku waa khalad ama lama diiwaangelin. Fadlan hubi iimaylkaaga iyo eraygaaga sirta ah oo mar kale isku day.',
    signInInvalidAdminError:
      'Gelitaanka waa la diiday: Iimaylkan kama diiwaangashana liiska maamulka la oggol yahay.',
    signInLegacyAccountError:
      'Akoonkan tijaabada ahaa si joogto ah ayaa loo xiray. Fadlan ku gal iimaylkaaga iyo eraygaaga sirta ah ee diiwaangashan.',
    routes: {
      'parent-registration': {
        title: 'Isdiiwaangelinta Waalidka',
        kicker: 'Akoon Cusub · Isdiiwaangelin',
        roleLabel: 'Waalidiinta',
        description: 'Qoysaska abuuraya akoon si ay u shaqaaleysiyaan macallin',
        shareDescription:
          'Ku soo dhawoow Ador Tutorial Center! Fadlan isdiiwaangeli si aad u abuurto akoonkaaga oo aad u hesho adeegyadeenna, oo ay ku jirto shaqaaleysiinta macallimiin aqoon leh, si taxaddar leh loo hubiyay, isla markaana khibrad leh.',
        primaryCtaLabel: 'Bilow Isdiiwaangelinta Waalidka',
        counterpartPrompt: 'Hore ma u lahayd akoon waalid?',
        counterpartLabel: 'Gal Barta Waalidka',
        alternateRolePrompt: 'Ma tahay macallin doonaya inuu wax baro?',
        alternateRoleLabel: 'U Beddel Isdiiwaangelinta Macallinka',
        sectionHeading: 'Tallaabooyinka Akoonka Waalidka & Isku-beegga Macallinka',
        destinationSummary: 'Qoysaska abuuraya akoon si ay u shaqaaleysiyaan macallin',
        steps: [
          {
            num: '01.',
            title: 'Diiwaangeli Akoonka Qoyskaaga',
            detail:
              'La wadaag fasalka ilmahaaga, manhajka, maaddooyinka la doorbido, jadwalka, iyo goobta casharrada guriga ama onlaynka.',
          },
          {
            num: '02.',
            title: 'Hawl-gelinta Akoonka & Isku-beegga Macallinka',
            detail:
              'Iskuduwahaayagu waxay hubiyaan xogtaada waxayna ilmahaaga ku xiraan macallimiin aqoon leh, la hubiyay oo khibrad leh.',
          },
          {
            num: '03.',
            title: 'Kala Soco Horumarka Barta Waalidka',
            detail:
              'Gal Barta Waalidka si aad u eegto warbixinnada billaha ah, u gudbiso rasiidyada lacag-bixinta, una codsato macallimiin wakhti kasta.',
          },
        ],
      },
      'tutor-registration': {
        title: 'Isdiiwaangelinta Macallinka',
        kicker: 'Akoon Cusub · Isdiiwaangelin',
        roleLabel: 'Macallimiinta',
        description: 'Macallimiinta codsanaya inay ku biiraan shabakadda macallimiinta Ador',
        shareDescription:
          'Ku soo dhawoow Ador Tutorial Center! Fadlan isdiiwaangeli si aad u hesho fursadaha waxbaridda ee bannaan, u dhammaystirto habka soo-dhaweynta, ugana mid noqoto shabakadda macallimiinteena.',
        primaryCtaLabel: 'Bilow Isdiiwaangelinta Macallinka',
        counterpartPrompt: 'Hore ma isugu diiwaangelisay macallin?',
        counterpartLabel: 'Gal Barta Macallinka',
        alternateRolePrompt: 'Ma rabtaa inaad ilmahaaga u shaqaaleysiiso macallin?',
        alternateRoleLabel: 'U Beddel Isdiiwaangelinta Waalidka',
        sectionHeading: 'Tallaabooyinka Soo-dhaweynta Macallinka',
        destinationSummary: 'Macallimiinta codsanaya inay ku biiraan shabakadda macallimiinta Ador',
        steps: [
          {
            num: '01.',
            title: 'Buuxi Xogtaada Macallinnimo',
            detail:
              'Gudbi shahaadooyinkaaga tacliinta, heerarka fasallada, maaddooyinka takhasuskaaga, wakhtigaaga firaaqada, iyo dukumentiyada hubinta.',
          },
          {
            num: '02.',
            title: 'Dib-u-eegista Tacliinta & Ansixinta',
            detail:
              'Kooxdeenna tacliinta ayaa dib u eegta shahaadooyinkaaga waxayna ansixisaa boggaaga si aad ugu biirto shabakadda la hubiyay ee Ador.',
          },
          {
            num: '03.',
            title: 'Hel Fursado Waxbarid',
            detail:
              'Gal Barta Macallinka si aad u baadho shaqooyinka bannaan, u codsato, una gudbiso warbixinnada casharrada.',
          },
        ],
      },
      'parent-portal': {
        title: 'Barta Waalidka',
        kicker: 'Akoon Jira · Gelitaanka Barta',
        roleLabel: 'Goobta Shaqada Waalidka',
        description: 'Gal si aad u shaqaaleysiiso macallimiin, ula socoto horumarka ilmahaaga, una eegto warbixinnada',
        shareDescription:
          'Ku soo dhawoow Ador Tutorial Center! Fadlan gal akoonkaaga si aad u shaqaaleysiiso macallimiin, ula socoto horumarka waxbarasho ee ilmahaaga, u eegto warbixinnada waxbaridda, ugana faaʼiidaysato adeegyada kale ee jira.',
        primaryCtaLabel: 'Gal Barta Waalidka',
        counterpartPrompt: 'Weli ma lihid akoon waalid?',
        counterpartLabel: 'Isu Diiwaangeli sidii Waalid Cusub',
        alternateRolePrompt: 'Ma tahay macallin u gelaya inuu wax baro?',
        alternateRoleLabel: 'U Beddel Barta Macallinka',
        sectionHeading: 'Gudaha Goobta Shaqada Waalidka',
        destinationSummary:
          'Gal si aad u shaqaaleysiiso macallimiin, ula socoto horumarka ilmahaaga, una eegto warbixinnada',
        steps: [
          {
            num: '01.',
            title: 'Codso & Shaqaaleysii Macallimiin La Hubiyay',
            detail:
              'Gudbi codsiyo gaar ah oo sheegaya maaddada, jadwalka, goobta, iyo dookhaaga si degdeg ah loogu heli karo macallin.',
          },
          {
            num: '02.',
            title: 'La Soco Horumarka Waxbarasho & Warbixinnada',
            detail:
              'Eeg warbixinnada billaha ah ee la hubiyay ee ilmahaaga, diiwaanka imaanshaha, iyo jawaab-celinta macallinka loo xilsaaray.',
          },
          {
            num: '03.',
            title: 'Maamul Rasiidyada Lacag-bixinta',
            detail:
              'Soo geli rasiidyada bisha, si nidaamsan u hayso taariikhda lacag-bixintaada, si toos ahna ula xiriir taageerada tacliinta.',
          },
        ],
      },
      'tutor-portal': {
        title: 'Barta Macallinka',
        kicker: 'Akoon Jira · Gelitaanka Barta',
        roleLabel: 'Goobta Shaqada Macallinka',
        description: 'Gal si aad u maamusho xogtaada macallin, shaqooyinka, iyo warbixinnada',
        shareDescription:
          'Ku soo dhawoow Ador Tutorial Center! Fadlan gal akoonkaaga si aad u hesho dashboard-ka macallinka, u maamusho xogtaada, u aragto fursadaha shaqo ee bannaan, ugana faaʼiidaysato adeegyada kale ee khuseeya.',
        primaryCtaLabel: 'Gal Barta Macallinka',
        counterpartPrompt: 'Ma ku cusub tahay Ador Tutorial Center?',
        counterpartLabel: 'Isu Diiwaangeli sidii Macallin Cusub',
        alternateRolePrompt: 'Ma tahay waalid eegaya horumarka ardayga?',
        alternateRoleLabel: 'U Beddel Barta Waalidka',
        sectionHeading: 'Gudaha Goobta Shaqada Macallinka',
        destinationSummary: 'Gal si aad u maamusho xogtaada macallin, shaqooyinka, iyo warbixinnada',
        steps: [
          {
            num: '01.',
            title: 'Baadh & Codso Shaqooyinka Waxbaridda',
            detail:
              'Eeg fursadaha waxbaridda guriga iyo onlaynka ee ku habboon maaddooyinkaaga, heerarka fasallada, iyo goobtaada.',
          },
          {
            num: '02.',
            title: 'Maamul Xogtaada & Soo-dhaweynta',
            detail:
              'Ka cusbooneysii sawirkaaga, erayga sirta ah, hubinta xubinnimada, iyo heshiisyada shaqada hal goob.',
          },
          {
            num: '03.',
            title: 'Gudbi Imaanshaha & Warbixinnada Billaha ah',
            detail:
              'Diiwaangeli casharrada maalinlaha ah, gudbi qiimeynta billaha ah ee ardayga, oo arag rasiidyada mushaharka la hubiyay.',
          },
        ],
      },
    },
  },

  ar: {
    brandName: 'مركز أدور التعليمي',
    copyRegistrationLinkLabel: 'نسخ رابط التسجيل',
    copyLinkLabel: 'نسخ الرابط',
    copiedLabel: 'تم النسخ!',
    backToHome: 'العودة إلى الصفحة الرئيسية',
    modeRegistrationTab: 'التسجيل (حساب جديد)',
    modePortalTab: 'البوابة (تسجيل الدخول)',
    modeNewAccountShort: 'حساب جديد',
    parentPortalSignInShort: 'دخول بوابة ولي الأمر',
    tutorPortalSignInShort: 'دخول بوابة المعلم',
    roleParent: 'ولي الأمر',
    roleTutor: 'معلم',
    roleAdmin: 'مسؤول',
    newParentAccountCardTitle: 'حساب ولي أمر جديد',
    newTutorAccountCardTitle: 'حساب معلم جديد',
    registrationOnlyBadge: 'للتسجيل فقط',
    parentWorkspaceBadge: 'مساحة عمل ولي الأمر',
    tutorWorkspaceBadge: 'مساحة عمل المعلم',
    existingAccountsBadge: 'للحسابات المسجلة',
    newAccountFlowBadge: 'مسار إنشاء حساب جديد',
    registeredMemberAccessBadge: 'دخول الأعضاء المسجلين',
    chooseDestinationTitle: 'اختر الوجهة الصحيحة',
    chooseDestinationSubtitle:
      'التسجيل مخصص لإنشاء حساب جديد. البوابات مخصصة لتسجيل الدخول إلى حساب حالي.',
    groupRegistrationHeading: 'التسجيل · حسابات جديدة',
    groupPortalsHeading: 'البوابات · تسجيل دخول الحسابات الحالية',
    currentPageBadge: 'الصفحة الحالية',
    openActionLabel: 'فتح →',
    signedInAsPrefix: 'أنت مسجل الدخول حاليًا باسم',
    signedInToEnterPrefix: 'للدخول إلى',
    signedInSignOutSuffix: 'يرجى تسجيل الخروج أولاً أو العودة إلى لوحة التحكم النشطة.',
    openMyDashboardLabel: 'فتح لوحة التحكم',
    openMyPortalLabel: 'فتح بوابتـي',
    signOutSwitchBtn: 'تسجيل الخروج وتبديل الحساب',
    roleSelectSignInTitle: 'تسجيل الدخول إلى بوابتك',
    roleSelectRegDesc: 'اختر ما إذا كنت تسجل كولي أمر أو كمعلم لإنشاء حساب جديد.',
    roleSelectPortalDesc: 'اختر ما إذا كنت تسجل الدخول إلى بوابة ولي الأمر أو بوابة المعلم.',
    roleSelectNeedNewAccount: 'هل تحتاج إلى حساب جديد بدلاً من ذلك؟',
    roleSelectSwitchToReg: 'التبديل إلى التسجيل',
    signInAdminTitle: 'تسجيل دخول الإدارة',
    signInAdminSubtitle: 'تسجيل دخول الموظفين والإداريين المعتمدين.',
    signInDefaultTitle: 'تسجيل الدخول',
    signInDefaultSubtitle: 'أدخل بريدك الإلكتروني المسجل وكلمة المرور للوصول إلى بوابتك.',
    signInPasswordPlaceholder: 'أدخل كلمة المرور',
    signInInvalidParentError:
      'بيانات ولي الأمر غير صحيحة أو غير مسجلة. يرجى التحقق من البريد الإلكتروني وكلمة المرور والمحاولة مرة أخرى.',
    signInInvalidTutorError:
      'بيانات المعلم غير صحيحة أو غير مسجلة. يرجى التحقق من البريد الإلكتروني وكلمة المرور والمحاولة مرة أخرى.',
    signInInvalidAdminError:
      'تم رفض الوصول: هذا البريد الإلكتروني غير مسجل في قائمة المسؤولين المعتمدين.',
    signInLegacyAccountError:
      'تم تعطيل هذا الحساب التجريبي نهائيًا. يرجى تسجيل الدخول ببريدك الإلكتروني وكلمة المرور المسجلين.',
    routes: {
      'parent-registration': {
        title: 'تسجيل ولي الأمر',
        kicker: 'حساب جديد · التسجيل',
        roleLabel: 'لأولياء الأمور',
        description: 'للعائلات التي تنشئ حسابًا لتوظيف معلم',
        shareDescription:
          'مرحبًا بكم في مركز أدور التعليمي! يرجى التسجيل لإنشاء حسابكم والاستفادة من خدماتنا، بما في ذلك توظيف معلمين مؤهلين، تم فحصهم بعناية، وذوي خبرة.',
        primaryCtaLabel: 'بدء تسجيل ولي الأمر',
        counterpartPrompt: 'هل لديك حساب ولي أمر بالفعل؟',
        counterpartLabel: 'تسجيل الدخول إلى بوابة ولي الأمر',
        alternateRolePrompt: 'هل أنت معلم تتقدم للتدريس؟',
        alternateRoleLabel: 'التبديل إلى تسجيل المعلم',
        sectionHeading: 'خطوات حساب ولي الأمر ومطابقة المعلم',
        destinationSummary: 'للعائلات التي تنشئ حسابًا لتوظيف معلم',
        steps: [
          {
            num: '01.',
            title: 'سجّل حساب عائلتك',
            detail:
              'شارك الصف الدراسي لطفلك والمنهج والمواد المفضلة والجدول الزمني والموقع للدروس المنزلية أو عبر الإنترنت.',
          },
          {
            num: '02.',
            title: 'تفعيل الحساب ومطابقة المعلم',
            detail:
              'يتحقق منسقونا من بياناتك ويربطون طفلك بمعلمين مؤهلين تم فحصهم بعناية وذوي خبرة.',
          },
          {
            num: '03.',
            title: 'تابع التقدم في بوابة ولي الأمر',
            detail:
              'سجّل الدخول عبر بوابة ولي الأمر لمراجعة التقارير الشهرية ورفع إيصالات الرسوم وطلب المعلمين في أي وقت.',
          },
        ],
      },
      'tutor-registration': {
        title: 'تسجيل المعلم',
        kicker: 'حساب جديد · التسجيل',
        roleLabel: 'للمعلمين',
        description: 'للمعلمين المتقدمين للانضمام إلى شبكة معلمي أدور',
        shareDescription:
          'مرحبًا بكم في مركز أدور التعليمي! يرجى التسجيل للوصول إلى فرص التدريس المتاحة وإكمال إجراءات الانضمام لتصبح عضوًا في شبكة معلمينا.',
        primaryCtaLabel: 'بدء تسجيل المعلم',
        counterpartPrompt: 'هل أنت مسجل بالفعل كمعلم؟',
        counterpartLabel: 'تسجيل الدخول إلى بوابة المعلم',
        alternateRolePrompt: 'هل تبحث عن توظيف معلم لطفلك بدلاً من ذلك؟',
        alternateRoleLabel: 'التبديل إلى تسجيل ولي الأمر',
        sectionHeading: 'خطوات انضمام المعلم',
        destinationSummary: 'للمعلمين المتقدمين للانضمام إلى شبكة معلمي أدور',
        steps: [
          {
            num: '01.',
            title: 'أكمل ملفك التعليمي',
            detail:
              'قدّم مؤهلاتك الأكاديمية والصفوف والمواد التخصصية وأوقات التفرغ ووثائق التحقق.',
          },
          {
            num: '02.',
            title: 'المراجعة الأكاديمية والاعتماد',
            detail:
              'يراجع فريقنا الأكاديمي مؤهلاتك ويعتمد ملفك للانضمام إلى شبكة معلمي أدور المعتمدين.',
          },
          {
            num: '03.',
            title: 'الوصول إلى فرص التدريس',
            detail:
              'سجّل الدخول عبر بوابة المعلم لتصفح الفرص المتاحة والتقديم على الوظائف ورفع تقارير الحصص.',
          },
        ],
      },
      'parent-portal': {
        title: 'بوابة ولي الأمر',
        kicker: 'حساب حالي · تسجيل دخول البوابة',
        roleLabel: 'مساحة عمل ولي الأمر',
        description: 'سجّل الدخول لتوظيف المعلمين ومتابعة تقدم طفلك ومراجعة التقارير',
        shareDescription:
          'مرحبًا بكم في مركز أدور التعليمي! يرجى تسجيل الدخول إلى حسابكم لتوظيف المعلمين ومتابعة تقدم طفلكم الدراسي ومراجعة تقارير التدريس والاستفادة من الخدمات الأخرى المتاحة.',
        primaryCtaLabel: 'تسجيل الدخول إلى بوابة ولي الأمر',
        counterpartPrompt: 'ليس لديك حساب ولي أمر بعد؟',
        counterpartLabel: 'التسجيل كولي أمر جديد',
        alternateRolePrompt: 'هل أنت معلم تسجل الدخول للتدريس؟',
        alternateRoleLabel: 'التبديل إلى بوابة المعلم',
        sectionHeading: 'داخل مساحة عمل ولي الأمر',
        destinationSummary: 'سجّل الدخول لتوظيف المعلمين ومتابعة تقدم طفلك ومراجعة التقارير',
        steps: [
          {
            num: '01.',
            title: 'طلب وتوظيف معلمين معتمدين',
            detail:
              'أرسل طلبات مخصصة تحدد المادة والجدول والموقع والتفضيلات للحصول على مطابقة أكاديمية فورية.',
          },
          {
            num: '02.',
            title: 'متابعة التقدم الدراسي والتقارير',
            detail:
              'راجع تقارير التدريس الشهرية المعتمدة لطفلك وسجلات الحضور وملاحظات المعلم المكلف.',
          },
          {
            num: '03.',
            title: 'إدارة إيصالات رسوم الدراسة',
            detail:
              'ارفع إيصالات الرسوم الشهرية واحتفظ بسجل مدفوعاتك منظمًا وتواصل مع الدعم الأكاديمي مباشرة.',
          },
        ],
      },
      'tutor-portal': {
        title: 'بوابة المعلم',
        kicker: 'حساب حالي · تسجيل دخول البوابة',
        roleLabel: 'مساحة عمل المعلم',
        description: 'سجّل الدخول لإدارة ملف المعلم والوظائف والتقارير',
        shareDescription:
          'مرحبًا بكم في مركز أدور التعليمي! يرجى تسجيل الدخول إلى حسابك للوصول إلى لوحة تحكم المعلم وإدارة ملفك الشخصي والاطلاع على فرص العمل المتاحة والخدمات الأخرى ذات الصلة.',
        primaryCtaLabel: 'تسجيل الدخول إلى بوابة المعلم',
        counterpartPrompt: 'جديد في مركز أدور التعليمي؟',
        counterpartLabel: 'التسجيل كمعلم جديد',
        alternateRolePrompt: 'هل أنت ولي أمر تتابع تقدم الطالب؟',
        alternateRoleLabel: 'التبديل إلى بوابة ولي الأمر',
        sectionHeading: 'داخل مساحة عمل المعلم',
        destinationSummary: 'سجّل الدخول لإدارة ملف المعلم والوظائف والتقارير',
        steps: [
          {
            num: '01.',
            title: 'تصفح وظائف التدريس والتقديم عليها',
            detail:
              'اطّلع على فرص التدريس المنزلي وعبر الإنترنت التي تناسب موادك وصفوفك وموقعك.',
          },
          {
            num: '02.',
            title: 'إدارة ملفك الشخصي وإجراءات الانضمام',
            detail:
              'حدّث صورتك وكلمة المرور وتوثيق العضوية واتفاقيات التعيين من مساحة عمل واحدة.',
          },
          {
            num: '03.',
            title: 'تقديم الحضور والتقارير الشهرية',
            detail:
              'سجّل جلسات التدريس اليومية وقدّم التقييمات الشهرية للطلاب واطّلع على إيصالات الدفع المعتمدة.',
          },
        ],
      },
    },
  },

  fr: {
    brandName: 'Ador Tutorial Center',
    copyRegistrationLinkLabel: "Copier le lien d'inscription",
    copyLinkLabel: 'Copier le lien',
    copiedLabel: 'Copié !',
    backToHome: "Retour à l'accueil",
    modeRegistrationTab: 'Inscription (Nouveau compte)',
    modePortalTab: 'Portail (Connexion)',
    modeNewAccountShort: 'Nouveau compte',
    parentPortalSignInShort: 'Connexion Portail Parent',
    tutorPortalSignInShort: 'Connexion Portail Tuteur',
    roleParent: 'Parent',
    roleTutor: 'Tuteur',
    roleAdmin: 'Admin',
    newParentAccountCardTitle: 'Nouveau compte Parent',
    newTutorAccountCardTitle: 'Nouveau compte Tuteur',
    registrationOnlyBadge: 'Inscription uniquement',
    parentWorkspaceBadge: 'Espace Parent',
    tutorWorkspaceBadge: 'Espace Tuteur',
    existingAccountsBadge: 'Comptes existants',
    newAccountFlowBadge: 'Création de compte',
    registeredMemberAccessBadge: 'Accès membre inscrit',
    chooseDestinationTitle: 'Choisissez la bonne destination',
    chooseDestinationSubtitle:
      "L'inscription sert à créer un nouveau compte. Les portails servent à se connecter à un compte existant.",
    groupRegistrationHeading: 'Inscription · Nouveaux comptes',
    groupPortalsHeading: 'Portails · Connexion aux comptes existants',
    currentPageBadge: 'Page actuelle',
    openActionLabel: 'Ouvrir →',
    signedInAsPrefix: 'Vous êtes actuellement connecté en tant que',
    signedInToEnterPrefix: 'Pour accéder au',
    signedInSignOutSuffix: 'déconnectez-vous d’abord ou retournez sur votre tableau de bord.',
    openMyDashboardLabel: 'Ouvrir mon tableau de bord',
    openMyPortalLabel: 'Ouvrir mon portail',
    signOutSwitchBtn: 'Se déconnecter et changer de compte',
    roleSelectSignInTitle: 'Connectez-vous à votre portail',
    roleSelectRegDesc:
      'Choisissez si vous vous inscrivez en tant que Parent ou Tuteur pour créer un nouveau compte.',
    roleSelectPortalDesc:
      'Choisissez si vous vous connectez au Portail Parent ou au Portail Tuteur.',
    roleSelectNeedNewAccount: "Besoin d'un nouveau compte ?",
    roleSelectSwitchToReg: "Passer à l'inscription",
    signInAdminTitle: 'Connexion Administrateur',
    signInAdminSubtitle: 'Connexion réservée au personnel et aux administrateurs autorisés.',
    signInDefaultTitle: 'Connexion',
    signInDefaultSubtitle: 'Saisissez votre e-mail inscrit et votre mot de passe pour accéder à votre portail.',
    signInPasswordPlaceholder: 'Saisissez votre mot de passe',
    signInInvalidParentError:
      'Identifiants parent invalides ou non enregistrés. Veuillez vérifier votre e-mail et votre mot de passe.',
    signInInvalidTutorError:
      'Identifiants tuteur invalides ou non enregistrés. Veuillez vérifier votre e-mail et votre mot de passe.',
    signInInvalidAdminError:
      'Accès refusé : cet e-mail ne figure pas dans la liste des administrateurs autorisés.',
    signInLegacyAccountError:
      'Ce compte de test a été désactivé définitivement. Veuillez vous connecter avec votre propre compte inscrit.',
    routes: {
      'parent-registration': {
        title: 'Inscription Parent',
        kicker: 'Nouveau compte · Inscription',
        roleLabel: 'Pour les parents',
        description: 'Pour les familles créant un compte afin de recruter un tuteur',
        shareDescription:
          "Bienvenue à Ador Tutorial Center ! Veuillez vous inscrire pour créer votre compte et accéder à nos services, notamment le recrutement de tuteurs qualifiés, soigneusement sélectionnés et expérimentés.",
        primaryCtaLabel: "Commencer l'inscription Parent",
        counterpartPrompt: 'Vous avez déjà un compte parent ?',
        counterpartLabel: 'Se connecter au Portail Parent',
        alternateRolePrompt: 'Vous êtes enseignant et souhaitez postuler ?',
        alternateRoleLabel: "Passer à l'inscription Tuteur",
        sectionHeading: 'Étapes du compte Parent et sélection de tuteur',
        destinationSummary: 'Pour les familles créant un compte afin de recruter un tuteur',
        steps: [
          {
            num: '01.',
            title: 'Créez votre compte familial',
            detail:
              'Indiquez la classe de votre enfant, le programme, les matières souhaitées, les horaires et le lieu pour des cours à domicile ou en ligne.',
          },
          {
            num: '02.',
            title: 'Activation du compte et mise en relation',
            detail:
              'Nos coordinateurs vérifient votre dossier et associent votre enfant à des tuteurs qualifiés, rigoureusement vérifiés et expérimentés.',
          },
          {
            num: '03.',
            title: 'Suivez les progrès dans votre Portail Parent',
            detail:
              'Connectez-vous au Portail Parent pour consulter les bilans mensuels, envoyer vos reçus de paiement et demander un tuteur à tout moment.',
          },
        ],
      },
      'tutor-registration': {
        title: 'Inscription Tuteur',
        kicker: 'Nouveau compte · Inscription',
        roleLabel: 'Pour les tuteurs',
        description: 'Pour les enseignants souhaitant rejoindre le réseau Ador',
        shareDescription:
          "Bienvenue à Ador Tutorial Center ! Veuillez vous inscrire pour accéder aux opportunités de tutorat disponibles, finaliser votre intégration et rejoindre notre réseau de tuteurs.",
        primaryCtaLabel: "Commencer l'inscription Tuteur",
        counterpartPrompt: 'Déjà inscrit en tant que tuteur ?',
        counterpartLabel: 'Se connecter au Portail Tuteur',
        alternateRolePrompt: 'Vous cherchez plutôt un tuteur pour votre enfant ?',
        alternateRoleLabel: "Passer à l'inscription Parent",
        sectionHeading: "Étapes d'intégration Tuteur",
        destinationSummary: 'Pour les enseignants souhaitant rejoindre le réseau Ador',
        steps: [
          {
            num: '01.',
            title: 'Complétez votre profil enseignant',
            detail:
              'Soumettez vos diplômes, niveaux enseignés, matières de spécialité, disponibilités et justificatifs.',
          },
          {
            num: '02.',
            title: 'Évaluation académique et accréditation',
            detail:
              'Notre équipe académique vérifie vos diplômes et approuve votre profil pour intégrer le réseau vérifié Ador.',
          },
          {
            num: '03.',
            title: 'Accédez aux missions de tutorat',
            detail:
              'Connectez-vous au Portail Tuteur pour consulter les offres disponibles, postuler et soumettre vos rapports de séance.',
          },
        ],
      },
      'parent-portal': {
        title: 'Portail Parent',
        kicker: 'Compte existant · Connexion Portail',
        roleLabel: 'Espace Parent',
        description: 'Connectez-vous pour recruter des tuteurs, suivre les progrès et lire les rapports',
        shareDescription:
          "Bienvenue à Ador Tutorial Center ! Veuillez vous connecter à votre compte pour recruter des tuteurs, suivre les progrès scolaires de votre enfant, consulter les rapports de tutorat et accéder aux autres services disponibles.",
        primaryCtaLabel: 'Se connecter au Portail Parent',
        counterpartPrompt: "Vous n'avez pas encore de compte parent ?",
        counterpartLabel: "S'inscrire comme nouveau Parent",
        alternateRolePrompt: 'Vous êtes un tuteur qui se connecte pour enseigner ?',
        alternateRoleLabel: 'Passer au Portail Tuteur',
        sectionHeading: 'Dans votre espace Parent',
        destinationSummary:
          'Connectez-vous pour recruter des tuteurs, suivre les progrès et lire les rapports',
        steps: [
          {
            num: '01.',
            title: 'Demandez et recrutez des tuteurs vérifiés',
            detail:
              'Soumettez des demandes personnalisées précisant matière, horaire, lieu et préférences pour un jumelage rapide.',
          },
          {
            num: '02.',
            title: 'Suivez les progrès et les rapports',
            detail:
              'Consultez les bilans mensuels vérifiés, les relevés de présence et les retours pédagogiques de votre tuteur.',
          },
          {
            num: '03.',
            title: 'Gérez vos reçus de frais de scolarité',
            detail:
              "Téléversez vos reçus mensuels, gardez l'historique complet de vos paiements et contactez directement le support académique.",
          },
        ],
      },
      'tutor-portal': {
        title: 'Portail Tuteur',
        kicker: 'Compte existant · Connexion Portail',
        roleLabel: 'Espace Tuteur',
        description: 'Connectez-vous pour gérer votre profil, vos missions et vos rapports',
        shareDescription:
          "Bienvenue à Ador Tutorial Center ! Veuillez vous connecter à votre compte pour accéder à votre tableau de bord tuteur, gérer votre profil, consulter les offres disponibles et accéder aux autres services associés.",
        primaryCtaLabel: 'Se connecter au Portail Tuteur',
        counterpartPrompt: 'Nouveau sur Ador Tutorial Center ?',
        counterpartLabel: "S'inscrire comme nouveau Tuteur",
        alternateRolePrompt: 'Vous êtes un parent consultant les progrès de votre enfant ?',
        alternateRoleLabel: 'Passer au Portail Parent',
        sectionHeading: 'Dans votre espace Tuteur',
        destinationSummary: 'Connectez-vous pour gérer votre profil, vos missions et vos rapports',
        steps: [
          {
            num: '01.',
            title: 'Parcourez et postulez aux offres',
            detail:
              'Consultez les missions de tutorat à domicile et en ligne correspondant à vos matières, niveaux et secteur.',
          },
          {
            num: '02.',
            title: 'Gérez votre profil et votre intégration',
            detail:
              'Mettez à jour votre photo, mot de passe, vérification d’adhésion et contrats depuis un seul espace.',
          },
          {
            num: '03.',
            title: 'Soumettez les présences et bilans mensuels',
            detail:
              'Enregistrez vos séances quotidiennes, envoyez les évaluations mensuelles et consultez vos reçus de paiement vérifiés.',
          },
        ],
      },
    },
  },

  es: {
    brandName: 'Ador Tutorial Center',
    copyRegistrationLinkLabel: 'Copiar enlace de registro',
    copyLinkLabel: 'Copiar enlace',
    copiedLabel: '¡Copiado!',
    backToHome: 'Volver al inicio',
    modeRegistrationTab: 'Registro (Cuenta nueva)',
    modePortalTab: 'Portal (Iniciar sesión)',
    modeNewAccountShort: 'Cuenta nueva',
    parentPortalSignInShort: 'Acceso Portal de Padres',
    tutorPortalSignInShort: 'Acceso Portal de Tutores',
    roleParent: 'Padre / Madre',
    roleTutor: 'Tutor',
    roleAdmin: 'Admin',
    newParentAccountCardTitle: 'Nueva cuenta de Padre',
    newTutorAccountCardTitle: 'Nueva cuenta de Tutor',
    registrationOnlyBadge: 'Solo registro',
    parentWorkspaceBadge: 'Espacio de Padres',
    tutorWorkspaceBadge: 'Espacio de Tutores',
    existingAccountsBadge: 'Cuentas existentes',
    newAccountFlowBadge: 'Flujo de cuenta nueva',
    registeredMemberAccessBadge: 'Acceso para miembros registrados',
    chooseDestinationTitle: 'Elija el destino correcto',
    chooseDestinationSubtitle:
      'El registro es para crear una cuenta nueva. Los portales son para iniciar sesión en una cuenta existente.',
    groupRegistrationHeading: 'Registro · Cuentas nuevas',
    groupPortalsHeading: 'Portales · Inicio de sesión en cuenta existente',
    currentPageBadge: 'Página actual',
    openActionLabel: 'Abrir →',
    signedInAsPrefix: 'Actualmente ha iniciado sesión como',
    signedInToEnterPrefix: 'Para entrar en',
    signedInSignOutSuffix: 'cierre sesión primero o regrese a su panel activo.',
    openMyDashboardLabel: 'Abrir mi panel',
    openMyPortalLabel: 'Abrir mi portal',
    signOutSwitchBtn: 'Cerrar sesión y cambiar de cuenta',
    roleSelectSignInTitle: 'Inicie sesión en su portal',
    roleSelectRegDesc:
      'Seleccione si se registra como Padre o Tutor para crear una cuenta nueva.',
    roleSelectPortalDesc:
      'Seleccione si inicia sesión en el Portal de Padres o en el Portal de Tutores.',
    roleSelectNeedNewAccount: '¿Necesita una cuenta nueva?',
    roleSelectSwitchToReg: 'Cambiar a Registro',
    signInAdminTitle: 'Inicio de sesión de Administrador',
    signInAdminSubtitle: 'Acceso exclusivo para personal y administradores autorizados.',
    signInDefaultTitle: 'Iniciar sesión',
    signInDefaultSubtitle: 'Ingrese su correo registrado y contraseña para acceder a su portal.',
    signInPasswordPlaceholder: 'Ingrese su contraseña',
    signInInvalidParentError:
      'Credenciales de padre no válidas o no registradas. Verifique su correo y contraseña e inténtelo de nuevo.',
    signInInvalidTutorError:
      'Credenciales de tutor no válidas o no registradas. Verifique su correo y contraseña e inténtelo de nuevo.',
    signInInvalidAdminError:
      'Acceso denegado: este correo no está registrado en la lista de administradores autorizados.',
    signInLegacyAccountError:
      'Esta cuenta de prueba fue desactivada permanentemente. Inicie sesión con su propia cuenta registrada.',
    routes: {
      'parent-registration': {
        title: 'Registro de Padres',
        kicker: 'Cuenta nueva · Registro',
        roleLabel: 'Para Padres',
        description: 'Para familias que crean una cuenta para contratar un tutor',
        shareDescription:
          '¡Bienvenido a Ador Tutorial Center! Regístrese para crear su cuenta y acceder a nuestros servicios, incluida la contratación de tutores calificados, cuidadosamente evaluados y con experiencia.',
        primaryCtaLabel: 'Iniciar Registro de Padres',
        counterpartPrompt: '¿Ya tiene una cuenta de padre?',
        counterpartLabel: 'Iniciar sesión en el Portal de Padres',
        alternateRolePrompt: '¿Es un educador que solicita enseñar?',
        alternateRoleLabel: 'Cambiar a Registro de Tutores',
        sectionHeading: 'Pasos de cuenta de Padres y asignación de tutor',
        destinationSummary: 'Para familias que crean una cuenta para contratar un tutor',
        steps: [
          {
            num: '01.',
            title: 'Registre su cuenta familiar',
            detail:
              'Comparta el grado de su hijo, el currículo, las materias preferidas, el horario y la ubicación para clases a domicilio o en línea.',
          },
          {
            num: '02.',
            title: 'Activación de cuenta y asignación de tutor',
            detail:
              'Nuestros coordinadores verifican su solicitud y asignan a su hijo tutores calificados, evaluados y con experiencia.',
          },
          {
            num: '03.',
            title: 'Siga el progreso en su Portal de Padres',
            detail:
              'Inicie sesión en el Portal de Padres para revisar informes mensuales, subir recibos de pago y solicitar tutores en cualquier momento.',
          },
        ],
      },
      'tutor-registration': {
        title: 'Registro de Tutores',
        kicker: 'Cuenta nueva · Registro',
        roleLabel: 'Para Tutores',
        description: 'Para educadores que solicitan unirse a la red de tutores de Ador',
        shareDescription:
          '¡Bienvenido a Ador Tutorial Center! Regístrese para acceder a las oportunidades de tutoría disponibles, completar el proceso de incorporación y formar parte de nuestra red de tutores.',
        primaryCtaLabel: 'Iniciar Registro de Tutores',
        counterpartPrompt: '¿Ya está registrado como tutor?',
        counterpartLabel: 'Iniciar sesión en el Portal de Tutores',
        alternateRolePrompt: '¿Busca contratar un tutor para su hijo?',
        alternateRoleLabel: 'Cambiar a Registro de Padres',
        sectionHeading: 'Pasos de incorporación de Tutores',
        destinationSummary: 'Para educadores que solicitan unirse a la red de tutores de Ador',
        steps: [
          {
            num: '01.',
            title: 'Complete su perfil docente',
            detail:
              'Envíe sus títulos académicos, niveles escolares, materias de especialidad, disponibilidad y documentos de verificación.',
          },
          {
            num: '02.',
            title: 'Revisión académica y acreditación',
            detail:
              'Nuestro equipo académico revisa sus credenciales y aprueba su perfil para unirse a la red verificada de Ador.',
          },
          {
            num: '03.',
            title: 'Acceda a oportunidades de tutoría',
            detail:
              'Inicie sesión en el Portal de Tutores para explorar vacantes, postularse y enviar informes de sesiones.',
          },
        ],
      },
      'parent-portal': {
        title: 'Portal de Padres',
        kicker: 'Cuenta existente · Acceso al Portal',
        roleLabel: 'Espacio de Padres',
        description: 'Inicie sesión para contratar tutores, seguir el progreso y revisar informes',
        shareDescription:
          '¡Bienvenido a Ador Tutorial Center! Inicie sesión en su cuenta para contratar tutores, supervisar el progreso académico de su hijo, revisar informes de tutoría y acceder a otros servicios disponibles.',
        primaryCtaLabel: 'Iniciar sesión en el Portal de Padres',
        counterpartPrompt: '¿Aún no tiene una cuenta de padre?',
        counterpartLabel: 'Registrarse como nuevo Padre',
        alternateRolePrompt: '¿Es un tutor que inicia sesión para enseñar?',
        alternateRoleLabel: 'Cambiar al Portal de Tutores',
        sectionHeading: 'Dentro de su espacio de Padres',
        destinationSummary:
          'Inicie sesión para contratar tutores, seguir el progreso y revisar informes',
        steps: [
          {
            num: '01.',
            title: 'Solicite y contrate tutores verificados',
            detail:
              'Envíe solicitudes especificando materia, horario, ubicación y preferencias para una asignación inmediata.',
          },
          {
            num: '02.',
            title: 'Supervise el progreso y los informes',
            detail:
              'Revise informes mensuales verificados, registros de asistencia y comentarios académicos del tutor asignado.',
          },
          {
            num: '03.',
            title: 'Gestione recibos de pago de matrícula',
            detail:
              'Suba recibos mensuales, mantenga organizado su historial de pagos y contacte directamente con el soporte académico.',
          },
        ],
      },
      'tutor-portal': {
        title: 'Portal de Tutores',
        kicker: 'Cuenta existente · Acceso al Portal',
        roleLabel: 'Espacio de Tutores',
        description: 'Inicie sesión para gestionar su perfil, empleos e informes',
        shareDescription:
          '¡Bienvenido a Ador Tutorial Center! Inicie sesión en su cuenta para acceder a su panel de tutor, gestionar su perfil, ver oportunidades laborales disponibles y acceder a otros servicios relevantes.',
        primaryCtaLabel: 'Iniciar sesión en el Portal de Tutores',
        counterpartPrompt: '¿Nuevo en Ador Tutorial Center?',
        counterpartLabel: 'Registrarse como nuevo Tutor',
        alternateRolePrompt: '¿Es un padre revisando el progreso del estudiante?',
        alternateRoleLabel: 'Cambiar al Portal de Padres',
        sectionHeading: 'Dentro de su espacio de Tutores',
        destinationSummary: 'Inicie sesión para gestionar su perfil, empleos e informes',
        steps: [
          {
            num: '01.',
            title: 'Explore y postúlese a empleos de tutoría',
            detail:
              'Consulte vacantes presenciales y en línea acordes a sus materias, niveles y ubicación.',
          },
          {
            num: '02.',
            title: 'Gestione su perfil e incorporación',
            detail:
              'Actualice su foto, contraseña, verificación de membresía y acuerdos desde un solo espacio.',
          },
          {
            num: '03.',
            title: 'Envíe asistencia e informes mensuales',
            detail:
              'Registre sesiones diarias, envíe evaluaciones académicas mensuales y consulte recibos de pago verificados.',
          },
        ],
      },
    },
  },

  de: {
    brandName: 'Ador Tutorial Center',
    copyRegistrationLinkLabel: 'Registrierungslink kopieren',
    copyLinkLabel: 'Link kopieren',
    copiedLabel: 'Kopiert!',
    backToHome: 'Zurück zur Startseite',
    modeRegistrationTab: 'Registrierung (Neues Konto)',
    modePortalTab: 'Portal (Anmelden)',
    modeNewAccountShort: 'Neues Konto',
    parentPortalSignInShort: 'Elternportal-Anmeldung',
    tutorPortalSignInShort: 'Tutorenportal-Anmeldung',
    roleParent: 'Eltern',
    roleTutor: 'Tutor',
    roleAdmin: 'Admin',
    newParentAccountCardTitle: 'Neues Elternkonto',
    newTutorAccountCardTitle: 'Neues Tutorenkonto',
    registrationOnlyBadge: 'Nur Registrierung',
    parentWorkspaceBadge: 'Elternbereich',
    tutorWorkspaceBadge: 'Tutorenbereich',
    existingAccountsBadge: 'Bestehende Konten',
    newAccountFlowBadge: 'Neues Konto erstellen',
    registeredMemberAccessBadge: 'Zugang für registrierte Mitglieder',
    chooseDestinationTitle: 'Wählen Sie das richtige Ziel',
    chooseDestinationSubtitle:
      'Die Registrierung dient zum Erstellen eines neuen Kontos. Portale dienen zur Anmeldung bei einem bestehenden Konto.',
    groupRegistrationHeading: 'Registrierung · Neue Konten',
    groupPortalsHeading: 'Portale · Anmeldung für bestehende Konten',
    currentPageBadge: 'Aktuelle Seite',
    openActionLabel: 'Öffnen →',
    signedInAsPrefix: 'Sie sind derzeit angemeldet als',
    signedInToEnterPrefix: 'Um das',
    signedInSignOutSuffix: 'zu öffnen, melden Sie sich bitte zuerst ab oder kehren Sie zu Ihrem Dashboard zurück.',
    openMyDashboardLabel: 'Mein Dashboard öffnen',
    openMyPortalLabel: 'Mein Portal öffnen',
    signOutSwitchBtn: 'Abmelden & Konto wechseln',
    roleSelectSignInTitle: 'Bei Ihrem Portal anmelden',
    roleSelectRegDesc:
      'Wählen Sie aus, ob Sie sich als Eltern oder Tutor registrieren möchten, um ein neues Konto zu erstellen.',
    roleSelectPortalDesc:
      'Wählen Sie aus, ob Sie sich im Elternportal oder im Tutorenportal anmelden möchten.',
    roleSelectNeedNewAccount: 'Benötigen Sie stattdessen ein neues Konto?',
    roleSelectSwitchToReg: 'Zur Registrierung wechseln',
    signInAdminTitle: 'Administrator-Anmeldung',
    signInAdminSubtitle: 'Anmeldung für autorisierte Mitarbeiter und Administratoren.',
    signInDefaultTitle: 'Anmelden',
    signInDefaultSubtitle: 'Geben Sie Ihre registrierte E-Mail-Adresse und Ihr Passwort ein.',
    signInPasswordPlaceholder: 'Passwort eingeben',
    signInInvalidParentError:
      'Ungültige oder nicht registrierte Eltern-Zugangsdaten. Bitte überprüfen Sie E-Mail und Passwort.',
    signInInvalidTutorError:
      'Ungültige oder nicht registrierte Tutoren-Zugangsdaten. Bitte überprüfen Sie E-Mail und Passwort.',
    signInInvalidAdminError:
      'Zugriff verweigert: Diese E-Mail ist nicht in der Liste der autorisierten Administratoren registriert.',
    signInLegacyAccountError:
      'Dieses Testkonto wurde dauerhaft deaktiviert. Bitte melden Sie sich mit Ihrem eigenen registrierten Konto an.',
    routes: {
      'parent-registration': {
        title: 'Elternregistrierung',
        kicker: 'Neues Konto · Registrierung',
        roleLabel: 'Für Eltern',
        description: 'Für Familien, die ein Konto zur Tutorensuche erstellen',
        shareDescription:
          'Willkommen im Ador Tutorial Center! Bitte registrieren Sie sich, um Ihr Konto zu erstellen und unsere Dienste zu nutzen – einschließlich der Vermittlung qualifizierter, sorgfältig geprüfter und erfahrener Tutoren.',
        primaryCtaLabel: 'Elternregistrierung starten',
        counterpartPrompt: 'Sie haben bereits ein Elternkonto?',
        counterpartLabel: 'Im Elternportal anmelden',
        alternateRolePrompt: 'Sind Sie Lehrkraft und möchten unterrichten?',
        alternateRoleLabel: 'Zur Tutorenregistrierung wechseln',
        sectionHeading: 'Schritte für Elternkonto & Tutorenvermittlung',
        destinationSummary: 'Für Familien, die ein Konto zur Tutorensuche erstellen',
        steps: [
          {
            num: '01.',
            title: 'Familienkonto registrieren',
            detail:
              'Geben Sie Klassenstufe, Lehrplan, gewünschte Fächer, Zeitplan und Ort für Heim- oder Online-Nachhilfe an.',
          },
          {
            num: '02.',
            title: 'Kontoaktivierung & Tutorenvermittlung',
            detail:
              'Unsere Koordinatoren prüfen Ihre Angaben und vermitteln Ihrem Kind qualifizierte, geprüfte und erfahrene Tutoren.',
          },
          {
            num: '03.',
            title: 'Fortschritte im Elternportal verfolgen',
            detail:
              'Melden Sie sich im Elternportal an, um Monatsberichte zu lesen, Zahlungsbelege einzureichen und jederzeit Tutoren anzufragen.',
          },
        ],
      },
      'tutor-registration': {
        title: 'Tutorenregistrierung',
        kicker: 'Neues Konto · Registrierung',
        roleLabel: 'Für Tutoren',
        description: 'Für Lehrkräfte, die dem Ador-Tutorennetzwerk beitreten möchten',
        shareDescription:
          'Willkommen im Ador Tutorial Center! Bitte registrieren Sie sich, um Zugang zu verfügbaren Nachhilfeangeboten zu erhalten, das Onboarding abzuschließen und Mitglied unseres Tutorennetzwerks zu werden.',
        primaryCtaLabel: 'Tutorenregistrierung starten',
        counterpartPrompt: 'Bereits als Tutor registriert?',
        counterpartLabel: 'Im Tutorenportal anmelden',
        alternateRolePrompt: 'Möchten Sie stattdessen einen Tutor für Ihr Kind finden?',
        alternateRoleLabel: 'Zur Elternregistrierung wechseln',
        sectionHeading: 'Schritte für das Tutoren-Onboarding',
        destinationSummary: 'Für Lehrkräfte, die dem Ador-Tutorennetzwerk beitreten möchten',
        steps: [
          {
            num: '01.',
            title: 'Lehrprofil vervollständigen',
            detail:
              'Reichen Sie akademische Abschlüsse, Klassenstufen, Fächer, Verfügbarkeit und Nachweise ein.',
          },
          {
            num: '02.',
            title: 'Akademische Prüfung & Akkreditierung',
            detail:
              'Unser akademisches Team prüft Ihre Unterlagen und schaltet Ihr Profil für das geprüfte Ador-Netzwerk frei.',
          },
          {
            num: '03.',
            title: 'Zugang zu Nachhilfe-Aufträgen',
            detail:
              'Melden Sie sich im Tutorenportal an, um offene Stellen einzusehen, sich zu bewerben und Unterrichtsberichte einzureichen.',
          },
        ],
      },
      'parent-portal': {
        title: 'Elternportal',
        kicker: 'Bestehendes Konto · Portalanmeldung',
        roleLabel: 'Elternbereich',
        description: 'Anmelden, um Tutoren zu buchen, Lernfortschritte zu verfolgen und Berichte zu prüfen',
        shareDescription:
          'Willkommen im Ador Tutorial Center! Bitte melden Sie sich an, um Tutoren zu engagieren, den Lernfortschritt Ihres Kindes zu verfolgen, Nachhilfeberichte zu prüfen und weitere Dienste zu nutzen.',
        primaryCtaLabel: 'Im Elternportal anmelden',
        counterpartPrompt: 'Noch kein Elternkonto?',
        counterpartLabel: 'Als neue Eltern registrieren',
        alternateRolePrompt: 'Sind Sie ein Tutor, der sich zum Unterrichten anmeldet?',
        alternateRoleLabel: 'Zum Tutorenportal wechseln',
        sectionHeading: 'In Ihrem Elternbereich',
        destinationSummary:
          'Anmelden, um Tutoren zu buchen, Lernfortschritte zu verfolgen und Berichte zu prüfen',
        steps: [
          {
            num: '01.',
            title: 'Geprüfte Tutoren anfragen & buchen',
            detail:
              'Senden Sie individuelle Anfragen mit Fach, Zeitplan, Ort und Präferenzen für eine schnelle Vermittlung.',
          },
          {
            num: '02.',
            title: 'Lernfortschritt & Berichte verfolgen',
            detail:
              'Prüfen Sie verifizierte Monatsberichte, Anwesenheitsprotokolle und akademisches Feedback Ihres Tutors.',
          },
          {
            num: '03.',
            title: 'Zahlungsbelege verwalten',
            detail:
              'Laden Sie monatliche Zahlungsbelege hoch, behalten Sie den Überblick über Ihre Zahlungen und kontaktieren Sie den Support direkt.',
          },
        ],
      },
      'tutor-portal': {
        title: 'Tutorenportal',
        kicker: 'Bestehendes Konto · Portalanmeldung',
        roleLabel: 'Tutorenbereich',
        description: 'Anmelden, um Tutorenprofil, Stellen und Berichte zu verwalten',
        shareDescription:
          'Willkommen im Ador Tutorial Center! Bitte melden Sie sich an, um auf Ihr Tutoren-Dashboard zuzugreifen, Ihr Profil zu verwalten, offene Stellen einzusehen und weitere Dienste zu nutzen.',
        primaryCtaLabel: 'Im Tutorenportal anmelden',
        counterpartPrompt: 'Neu im Ador Tutorial Center?',
        counterpartLabel: 'Als neuer Tutor registrieren',
        alternateRolePrompt: 'Sind Sie ein Elternteil und möchten den Lernfortschritt prüfen?',
        alternateRoleLabel: 'Zum Elternportal wechseln',
        sectionHeading: 'In Ihrem Tutorenbereich',
        destinationSummary: 'Anmelden, um Tutorenprofil, Stellen und Berichte zu verwalten',
        steps: [
          {
            num: '01.',
            title: 'Nachhilfe-Stellen durchsuchen & bewerben',
            detail:
              'Entdecken Sie offene Heim- und Online-Stellen passend zu Ihren Fächern, Klassenstufen und Ihrem Standort.',
          },
          {
            num: '02.',
            title: 'Profil & Onboarding verwalten',
            detail:
              'Aktualisieren Sie Foto, Passwort, Mitgliedschaftsprüfung und Vermittlungsvereinbarungen an einem Ort.',
          },
          {
            num: '03.',
            title: 'Anwesenheit & Monatsberichte einreichen',
            detail:
              'Erfassen Sie tägliche Unterrichtsstunden, reichen Sie monatliche Bewertungen ein und sehen Sie geprüfte Auszahlungsbelege ein.',
          },
        ],
      },
    },
  },

  zh: {
    brandName: 'Ador 辅导中心',
    copyRegistrationLinkLabel: '复制注册链接',
    copyLinkLabel: '复制链接',
    copiedLabel: '已复制！',
    backToHome: '返回首页',
    modeRegistrationTab: '注册（新账户）',
    modePortalTab: '门户（登录）',
    modeNewAccountShort: '新账户',
    parentPortalSignInShort: '家长门户登录',
    tutorPortalSignInShort: '导师门户登录',
    roleParent: '家长',
    roleTutor: '导师',
    roleAdmin: '管理员',
    newParentAccountCardTitle: '新家长账户',
    newTutorAccountCardTitle: '新导师账户',
    registrationOnlyBadge: '仅限注册',
    parentWorkspaceBadge: '家长工作区',
    tutorWorkspaceBadge: '导师工作区',
    existingAccountsBadge: '现有账户',
    newAccountFlowBadge: '新账户注册流程',
    registeredMemberAccessBadge: '已注册会员入口',
    chooseDestinationTitle: '选择正确的入口',
    chooseDestinationSubtitle: '注册用于创建新账户，门户用于登录现有账户。',
    groupRegistrationHeading: '注册 · 新账户',
    groupPortalsHeading: '门户 · 现有账户登录',
    currentPageBadge: '当前页面',
    openActionLabel: '打开 →',
    signedInAsPrefix: '您当前登录的身份为',
    signedInToEnterPrefix: '要进入',
    signedInSignOutSuffix: '请先退出登录或返回您的当前控制台。',
    openMyDashboardLabel: '打开我的控制台',
    openMyPortalLabel: '打开我的门户',
    signOutSwitchBtn: '退出并切换账户',
    roleSelectSignInTitle: '登录您的门户',
    roleSelectRegDesc: '请选择您是作为家长还是导师注册新账户。',
    roleSelectPortalDesc: '请选择您要登录家长门户还是导师门户。',
    roleSelectNeedNewAccount: '需要创建新账户吗？',
    roleSelectSwitchToReg: '切换到注册',
    signInAdminTitle: '管理员登录',
    signInAdminSubtitle: '仅限授权工作人员与管理人员登录。',
    signInDefaultTitle: '登录',
    signInDefaultSubtitle: '请输入您已注册的电子邮箱和密码以进入门户。',
    signInPasswordPlaceholder: '请输入密码',
    signInInvalidParentError: '家长账户信息无效或未注册，请检查邮箱和密码后重试。',
    signInInvalidTutorError: '导师账户信息无效或未注册，请检查邮箱和密码后重试。',
    signInInvalidAdminError: '访问被拒绝：该邮箱未在授权管理员名单中注册。',
    signInLegacyAccountError: '此旧版测试账户已永久停用，请使用您自己注册的邮箱和密码登录。',
    routes: {
      'parent-registration': {
        title: '家长注册',
        kicker: '新账户 · 注册',
        roleLabel: '家长专用',
        description: '面向创建账户以聘请导师的家庭',
        shareDescription:
          '欢迎来到 Ador 辅导中心！请注册创建您的账户以使用我们的服务，包括聘请资质优良、经过严格筛选且经验丰富的导师。',
        primaryCtaLabel: '开始家长注册',
        counterpartPrompt: '已有家长账户？',
        counterpartLabel: '登录家长门户',
        alternateRolePrompt: '您是申请授课的导师吗？',
        alternateRoleLabel: '切换到导师注册',
        sectionHeading: '家长账户与导师匹配步骤',
        destinationSummary: '面向创建账户以聘请导师的家庭',
        steps: [
          {
            num: '01.',
            title: '注册您的家庭账户',
            detail: '填写孩子的年级、课程体系、所需科目、时间安排以及上门或线上授课地点。',
          },
          {
            num: '02.',
            title: '账户激活与导师匹配',
            detail: '我们的协调员将核验您的信息，并为孩子匹配资质优良、严格筛选且经验丰富的导师。',
          },
          {
            num: '03.',
            title: '在家长门户追踪学习进展',
            detail: '登录家长门户查看月度学习报告、提交学费凭证并随时预约导师。',
          },
        ],
      },
      'tutor-registration': {
        title: '导师注册',
        kicker: '新账户 · 注册',
        roleLabel: '导师专用',
        description: '面向申请加入 Ador 导师网络的教育工作者',
        shareDescription:
          '欢迎来到 Ador 辅导中心！请注册以获取可用辅导机会，完成入驻流程，并成为我们导师网络的一员。',
        primaryCtaLabel: '开始导师注册',
        counterpartPrompt: '已注册为导师？',
        counterpartLabel: '登录导师门户',
        alternateRolePrompt: '您是想为孩子聘请导师吗？',
        alternateRoleLabel: '切换到家长注册',
        sectionHeading: '导师入驻步骤',
        destinationSummary: '面向申请加入 Ador 导师网络的教育工作者',
        steps: [
          {
            num: '01.',
            title: '完善您的导师资料',
            detail: '提交您的学历资质、可授年级、专长科目、可授课时间及核验文件。',
          },
          {
            num: '02.',
            title: '学术审核与认证',
            detail: '我们的学术团队将审核您的资质并批准您的资料，正式加入 Ador 认证导师网络。',
          },
          {
            num: '03.',
            title: '获取辅导授课机会',
            detail: '登录导师门户浏览开放职位、申请授课岗位并提交课程报告。',
          },
        ],
      },
      'parent-portal': {
        title: '家长门户',
        kicker: '现有账户 · 门户登录',
        roleLabel: '家长工作区',
        description: '登录以聘请导师、跟踪孩子进展并查看报告',
        shareDescription:
          '欢迎来到 Ador 辅导中心！请登录您的账户以聘请导师、跟踪孩子的学习进展、查看辅导报告并获取其他可用服务。',
        primaryCtaLabel: '登录家长门户',
        counterpartPrompt: '还没有家长账户？',
        counterpartLabel: '注册新家长账户',
        alternateRolePrompt: '您是登录授课的导师吗？',
        alternateRoleLabel: '切换到导师门户',
        sectionHeading: '家长工作区功能',
        destinationSummary: '登录以聘请导师、跟踪孩子进展并查看报告',
        steps: [
          {
            num: '01.',
            title: '申请并聘请认证导师',
            detail: '提交包含科目、时间、地点与偏好的定制需求，快速获得学术匹配。',
          },
          {
            num: '02.',
            title: '跟踪学习进展与报告',
            detail: '查看经审核的月度辅导报告、考勤记录及授课导师的学术反馈。',
          },
          {
            num: '03.',
            title: '管理学费缴费凭证',
            detail: '上传月度缴费凭证、完整保存缴费记录并直接联系学术支持团队。',
          },
        ],
      },
      'tutor-portal': {
        title: '导师门户',
        kicker: '现有账户 · 门户登录',
        roleLabel: '导师工作区',
        description: '登录以管理导师资料、授课职位和教学报告',
        shareDescription:
          '欢迎来到 Ador 辅导中心！请登录您的账户以访问导师控制台、管理个人资料、查看可用工作机会并获取其他相关服务。',
        primaryCtaLabel: '登录导师门户',
        counterpartPrompt: '初次使用 Ador 辅导中心？',
        counterpartLabel: '注册新导师账户',
        alternateRolePrompt: '您是查看学生进展的家长吗？',
        alternateRoleLabel: '切换到家长门户',
        sectionHeading: '导师工作区功能',
        destinationSummary: '登录以管理导师资料、授课职位和教学报告',
        steps: [
          {
            num: '01.',
            title: '浏览并申请辅导职位',
            detail: '查看与您的科目、年级和地区相匹配的上门及线上辅导岗位。',
          },
          {
            num: '02.',
            title: '管理个人资料与入驻信息',
            detail: '在同一工作区内更新头像、密码、会员核验及授课协议。',
          },
          {
            num: '03.',
            title: '提交考勤与月度报告',
            detail: '记录每日授课考勤、提交月度学生评估并查看已核验的薪酬凭证。',
          },
        ],
      },
    },
  },

  sw: {
    brandName: 'Ador Tutorial Center',
    copyRegistrationLinkLabel: 'Nakili Kiungo cha Usajili',
    copyLinkLabel: 'Nakili Kiungo',
    copiedLabel: 'Imenakiliwa!',
    backToHome: 'Rudi Mwanzo',
    modeRegistrationTab: 'Usajili (Akaunti Mpya)',
    modePortalTab: 'Lango (Ingia)',
    modeNewAccountShort: 'Akaunti Mpya',
    parentPortalSignInShort: 'Ingia Lango la Mzazi',
    tutorPortalSignInShort: 'Ingia Lango la Mwalimu',
    roleParent: 'Mzazi',
    roleTutor: 'Mwalimu',
    roleAdmin: 'Msimamizi',
    newParentAccountCardTitle: 'Akaunti Mpya ya Mzazi',
    newTutorAccountCardTitle: 'Akaunti Mpya ya Mwalimu',
    registrationOnlyBadge: 'Usajili Pekee',
    parentWorkspaceBadge: 'Eneo la Kazi la Mzazi',
    tutorWorkspaceBadge: 'Eneo la Kazi la Mwalimu',
    existingAccountsBadge: 'Akaunti Zilizopo',
    newAccountFlowBadge: 'Hatua za Akaunti Mpya',
    registeredMemberAccessBadge: 'Ufikiaji wa Wanachama Waliosajiliwa',
    chooseDestinationTitle: 'Chagua Sehemu Sahihi',
    chooseDestinationSubtitle:
      'Usajili ni kwa ajili ya kufungua akaunti mpya. Malango ni kwa ajili ya kuingia kwenye akaunti iliyopo.',
    groupRegistrationHeading: 'Usajili · Akaunti Mpya',
    groupPortalsHeading: 'Malango · Kuingia Kwenye Akaunti Iliyopo',
    currentPageBadge: 'Ukurasa wa Sasa',
    openActionLabel: 'Fungua →',
    signedInAsPrefix: 'Kwa sasa umeingia kama',
    signedInToEnterPrefix: 'Ili kuingia kwenye',
    signedInSignOutSuffix: 'toka kwanza au rudi kwenye dashibodi yako hai.',
    openMyDashboardLabel: 'Fungua Dashibodi Yangu',
    openMyPortalLabel: 'Fungua Lango Langu',
    signOutSwitchBtn: 'Toka na Badilisha Akaunti',
    roleSelectSignInTitle: 'Ingia Kwenye Lango Lako',
    roleSelectRegDesc:
      'Chagua kama unasajili kama Mzazi au Mwalimu ili kufungua akaunti mpya.',
    roleSelectPortalDesc:
      'Chagua kama unaingia kwenye Lango la Mzazi au Lango la Mwalimu.',
    roleSelectNeedNewAccount: 'Je, unahitaji akaunti mpya?',
    roleSelectSwitchToReg: 'Badili kwenda Usajili',
    signInAdminTitle: 'Kuingia kwa Msimamizi',
    signInAdminSubtitle: 'Kuingia kwa wafanyakazi na wasimamizi walioidhinishwa pekee.',
    signInDefaultTitle: 'Ingia',
    signInDefaultSubtitle: 'Weka barua pepe yako iliyosajiliwa na nenosiri ili kufikia lango lako.',
    signInPasswordPlaceholder: 'Weka nenosiri lako',
    signInInvalidParentError:
      'Taarifa za mzazi si sahihi au hazijasajiliwa. Tafadhali hakiki barua pepe na nenosiri lako kisha jaribu tena.',
    signInInvalidTutorError:
      'Taarifa za mwalimu si sahihi au hazijasajiliwa. Tafadhali hakiki barua pepe na nenosiri lako kisha jaribu tena.',
    signInInvalidAdminError:
      'Ufikiaji umekataliwa: Barua pepe hii haijasajiliwa katika orodha ya wasimamizi walioidhinishwa.',
    signInLegacyAccountError:
      'Akaunti hii ya majaribio imefungwa kabisa. Tafadhali ingia kwa barua pepe na nenosiri lako ulilosajili.',
    routes: {
      'parent-registration': {
        title: 'Usajili wa Mzazi',
        kicker: 'Akaunti Mpya · Usajili',
        roleLabel: 'Kwa Wazazi',
        description: 'Kwa familia zinazofungua akaunti ili kuajiri mwalimu',
        shareDescription:
          'Karibu Ador Tutorial Center! Tafadhali jisajili ili kufungua akaunti yako na kupata huduma zetu, ikiwemo kuajiri walimu wenye sifa, waliochunguzwa kwa makini na wenye uzoefu.',
        primaryCtaLabel: 'Anza Usajili wa Mzazi',
        counterpartPrompt: 'Tayari una akaunti ya mzazi?',
        counterpartLabel: 'Ingia Kwenye Lango la Mzazi',
        alternateRolePrompt: 'Je, wewe ni mwalimu unayeomba kufundisha?',
        alternateRoleLabel: 'Badili kwenda Usajili wa Mwalimu',
        sectionHeading: 'Hatua za Akaunti ya Mzazi na Kuoanisha Mwalimu',
        destinationSummary: 'Kwa familia zinazofungua akaunti ili kuajiri mwalimu',
        steps: [
          {
            num: '01.',
            title: 'Sajili Akaunti ya Familia Yako',
            detail:
              'Shiriki darasa la mtoto wako, mtaala, masomo yanayopendelewa, ratiba na eneo kwa masomo ya nyumbani au mtandaoni.',
          },
          {
            num: '02.',
            title: 'Uthibitishaji wa Akaunti na Kuoanisha Mwalimu',
            detail:
              'Waratibu wetu huthibitisha maombi yako na kumuunganisha mtoto wako na walimu wenye sifa, waliochunguzwa na wenye uzoefu.',
          },
          {
            num: '03.',
            title: 'Fuatilia Maendeleo Kwenye Lango la Mzazi',
            detail:
              'Ingia kupitia Lango la Mzazi kukagua ripoti za kila mwezi, kuwasilisha risiti za ada na kuomba walimu wakati wowote.',
          },
        ],
      },
      'tutor-registration': {
        title: 'Usajili wa Mwalimu',
        kicker: 'Akaunti Mpya · Usajili',
        roleLabel: 'Kwa Walimu',
        description: 'Kwa walimu wanaoomba kujiunga na mtandao wa walimu wa Ador',
        shareDescription:
          'Karibu Ador Tutorial Center! Tafadhali jisajili ili kupata nafasi za ufundishaji zinazopatikana, kukamilisha mchakato wa kujiunga na kuwa mwanachama wa mtandao wetu wa walimu.',
        primaryCtaLabel: 'Anza Usajili wa Mwalimu',
        counterpartPrompt: 'Tayari umesajiliwa kama mwalimu?',
        counterpartLabel: 'Ingia Kwenye Lango la Mwalimu',
        alternateRolePrompt: 'Je, unatafuta kuajiri mwalimu kwa mtoto wako?',
        alternateRoleLabel: 'Badili kwenda Usajili wa Mzazi',
        sectionHeading: 'Hatua za Kujiunga kwa Mwalimu',
        destinationSummary: 'Kwa walimu wanaoomba kujiunga na mtandao wa walimu wa Ador',
        steps: [
          {
            num: '01.',
            title: 'Kamilisha Wasifu Wako wa Ualimu',
            detail:
              'Wasilisha sifa zako za kitaaluma, madarasa, masomo unayobobea, upatikanaji na nyaraka za uthibitisho.',
          },
          {
            num: '02.',
            title: 'Mapitio ya Kitaaluma na Uidhinishaji',
            detail:
              'Timu yetu ya kitaaluma hukagua vyeti vyako na kuidhinisha wasifu wako kujiunga na mtandao uliothibitishwa wa Ador.',
          },
          {
            num: '03.',
            title: 'Fikia Nafasi za Ufundishaji',
            detail:
              'Ingia kupitia Lango la Mwalimu kutazama nafasi zilizo wazi, kuomba kazi na kuwasilisha ripoti za vipindi.',
          },
        ],
      },
      'parent-portal': {
        title: 'Lango la Mzazi',
        kicker: 'Akaunti Iliyopo · Kuingia Langoni',
        roleLabel: 'Eneo la Kazi la Mzazi',
        description: 'Ingia ili kuajiri walimu, kufuatilia maendeleo ya mtoto na kukagua ripoti',
        shareDescription:
          'Karibu Ador Tutorial Center! Tafadhali ingia kwenye akaunti yako ili kuajiri walimu, kufuatilia maendeleo ya masomo ya mtoto wako, kukagua ripoti za mafunzo na kupata huduma nyingine zinazopatikana.',
        primaryCtaLabel: 'Ingia Kwenye Lango la Mzazi',
        counterpartPrompt: 'Bado huna akaunti ya mzazi?',
        counterpartLabel: 'Jisajili kama Mzazi Mpya',
        alternateRolePrompt: 'Je, wewe ni mwalimu anayeingia kufundisha?',
        alternateRoleLabel: 'Badili kwenda Lango la Mwalimu',
        sectionHeading: 'Ndani ya Eneo la Kazi la Mzazi',
        destinationSummary:
          'Ingia ili kuajiri walimu, kufuatilia maendeleo ya mtoto na kukagua ripoti',
        steps: [
          {
            num: '01.',
            title: 'Omba na Ajiri Walimu Waliothibitishwa',
            detail:
              'Wasilisha maombi maalum ukibainisha somo, ratiba, eneo na mapendeleo kwa uoanishaji wa haraka.',
          },
          {
            num: '02.',
            title: 'Fuatilia Maendeleo ya Masomo na Ripoti',
            detail:
              'Kagua ripoti za kila mwezi zilizothibitishwa, kumbukumbu za mahudhurio na maoni ya mwalimu aliyepangiwa.',
          },
          {
            num: '03.',
            title: 'Simamia Risiti za Malipo ya Ada',
            detail:
              'Pakia risiti za ada ya kila mwezi, hifadhi historia kamili ya malipo na wasiliana na msaada wa kitaaluma moja kwa moja.',
          },
        ],
      },
      'tutor-portal': {
        title: 'Lango la Mwalimu',
        kicker: 'Akaunti Iliyopo · Kuingia Langoni',
        roleLabel: 'Eneo la Kazi la Mwalimu',
        description: 'Ingia kusimamia wasifu wako wa mwalimu, kazi na ripoti',
        shareDescription:
          'Karibu Ador Tutorial Center! Tafadhali ingia kwenye akaunti yako ili kufikia dashibodi yako ya mwalimu, kusimamia wasifu wako, kutazama nafasi za kazi zinazopatikana na kupata huduma nyingine husika.',
        primaryCtaLabel: 'Ingia Kwenye Lango la Mwalimu',
        counterpartPrompt: 'Mgeni katika Ador Tutorial Center?',
        counterpartLabel: 'Jisajili kama Mwalimu Mpya',
        alternateRolePrompt: 'Je, wewe ni mzazi unayekagua maendeleo ya mwanafunzi?',
        alternateRoleLabel: 'Badili kwenda Lango la Mzazi',
        sectionHeading: 'Ndani ya Eneo la Kazi la Mwalimu',
        destinationSummary: 'Ingia kusimamia wasifu wako wa mwalimu, kazi na ripoti',
        steps: [
          {
            num: '01.',
            title: 'Tazama na Omba Kazi za Ufundishaji',
            detail:
              'Kagua nafasi za ufundishaji wa nyumbani na mtandaoni zinazolingana na masomo, madarasa na eneo lako.',
          },
          {
            num: '02.',
            title: 'Simamia Wasifu na Mchakato wa Kujiunga',
            detail:
              'Sasisha picha yako, nenosiri, uthibitisho wa uanachama na mikataba ya kazi kutoka sehemu moja.',
          },
          {
            num: '03.',
            title: 'Wasilisha Mahudhurio na Ripoti za Kila Mwezi',
            detail:
              'Rekodi vipindi vya kila siku, wasilisha tathmini za kila mwezi za wanafunzi na tazama risiti za malipo zilizothibitishwa.',
          },
        ],
      },
    },
  },
};

export function getGatewayTranslations(language: SupportedLanguage = 'en'): GatewayUITranslations {
  return GATEWAY_TRANSLATIONS[language] || GATEWAY_TRANSLATIONS.en;
}

export function getLocalizedGatewayMeta(
  route: DedicatedGatewayRoute,
  language: SupportedLanguage = 'en'
): LocalizedGatewayRouteContent {
  const tr = getGatewayTranslations(language);
  return tr.routes[route] || GATEWAY_TRANSLATIONS.en.routes[route];
}

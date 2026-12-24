import type { SupportedLanguage } from '../types';

export interface TutorCredentialTranslations {
  tutorReligionLabel: string;
  religionOrthodox: string;
  religionMuslim: string;
  religionProtestant: string;
  religionCatholic: string;
  religionOther: string;
  customReligionPlaceholder: string;
  religionRequiredError: string;

  pdfOrImageLimit: string;
  optionalBadge: string;
  multipleOptionalBadge: string;
  optionalStatus: string;
  notUploadedStatus: string;
  attachedStatus: string;

  frontPageRequiredLabel: string;
  backPageRecommendedLabel: string;
  frontPageLabel: string;
  backPageLabel: string;
  uploadFrontBtn: string;
  changeFrontBtn: string;
  uploadBackBtn: string;
  changeBackBtn: string;
  uploadBtn: string;
  replaceBtn: string;
  detachBtn: string;
  removeBtn: string;

  nationalIdCardTitleGraduate: string;
  nationalIdCardTitleUndergrad: string;
  nationalIdModalTitle: string;
  nationalIdHint: string;
  nationalIdSubHint: string;
  nationalIdMissingError: string;

  studentIdCardTitle: string;
  studentIdModalTitle: string;
  studentIdHint: string;
  studentIdSubHint: string;
  studentIdMissingError: string;

  languageProfCardTitle: string;
  languageProfDesc: string;
  languageProfNotePlaceholder: string;
  languageProfUploadBtn: string;
  languageProfChangeBtn: string;
  languageProfNoFile: string;
  languageProfAttachedFallback: string;

  additionalCertsCardTitle: string;
  additionalCertsDesc: string;
  additionalCertsTitlePlaceholder: string;
  additionalCertsAddBtn: string;
  additionalCertsEmpty: string;
  additionalCertsDefaultTitle: string;

  invalidFileTypeError: string;
  fileTooLargeError: string;
  uploadFailedError: string;
  fullNameRequiredError: string;
  saveFailedError: string;

  profileUpdateTitle: string;
  profileUpdateSubtitle: string;
  profileUpdateSec1: string;
  profileUpdateSec2: string;
  profileUpdateSec3: string;
  profileUpdateSec4: string;
  fullNameLabel: string;
  primaryPhoneLabel: string;
  secondaryPhoneLabel: string;
  telegramLabel: string;
  cityAreaLabel: string;
  fieldOfStudyLabel: string;
  specialtiesLabel: string;
  cancelBtn: string;
  saveUpdatesBtn: string;
  savingBtn: string;
  uploadingBtn: string;
}

const EN: TutorCredentialTranslations = {
  tutorReligionLabel: 'Tutor Religion',
  religionOrthodox: 'Orthodox',
  religionMuslim: 'Muslim',
  religionProtestant: 'Protestant',
  religionCatholic: 'Catholic',
  religionOther: 'Other (Specify)',
  customReligionPlaceholder: 'Specify your religion',
  religionRequiredError: 'Please specify your religion.',

  pdfOrImageLimit: 'PDF or Image < 2MB',
  optionalBadge: 'Optional',
  multipleOptionalBadge: 'Multiple Optional',
  optionalStatus: 'Optional',
  notUploadedStatus: 'Not uploaded',
  attachedStatus: '✓ Attached',

  frontPageRequiredLabel: 'Front Page (Required) *',
  backPageRecommendedLabel: 'Back Page (Front & Back)',
  frontPageLabel: 'Front Page',
  backPageLabel: 'Back Page',
  uploadFrontBtn: 'Upload Front *',
  changeFrontBtn: 'Change Front',
  uploadBackBtn: 'Upload Back',
  changeBackBtn: 'Change Back',
  uploadBtn: 'Upload',
  replaceBtn: 'Replace',
  detachBtn: 'Detach',
  removeBtn: 'Remove',

  nationalIdCardTitleGraduate: '6. National ID / Kebele / Passport (Front & Back)',
  nationalIdCardTitleUndergrad: '5. National ID / Kebele / Passport (Front & Back)',
  nationalIdModalTitle: 'National ID / Kebele ID / Passport (Front & Back)',
  nationalIdHint: 'Please submit BOTH the Front and Back pages of your National ID.',
  nationalIdSubHint:
    'Attach Front Page and Back Page separately below (or a single combined 2-page PDF in the Front slot).',
  nationalIdMissingError:
    'Please submit BOTH the Front and Back pages of your National ID (PDF or Image < 2MB).',

  studentIdCardTitle: '6. University Student ID Card (Front & Back)',
  studentIdModalTitle: 'University Student ID Card (Front & Back)',
  studentIdHint: 'Please submit BOTH the Front and Back pages of your Student ID.',
  studentIdSubHint:
    'Active student identity card from your Ethiopian university — attach both Front and Back sides.',
  studentIdMissingError:
    'Please submit BOTH the Front and Back pages of your Student ID (PDF or Image < 2MB).',

  languageProfCardTitle: 'Language Proficiency Certificate (Optional)',
  languageProfDesc:
    'Optional supporting document (e.g., IELTS, TOEFL, English/French/Arabic/Amharic language proficiency certificate).',
  languageProfNotePlaceholder:
    'Certificate title or level/score (e.g. IELTS 7.5, DELF B2, English Fluency)',
  languageProfUploadBtn: 'Upload Language Certificate',
  languageProfChangeBtn: 'Change Certificate',
  languageProfNoFile: 'No language proficiency file attached yet',
  languageProfAttachedFallback: 'Language Certificate Attached ✓',

  additionalCertsCardTitle: 'Additional Certificates (Achievements, Recognition, etc.)',
  additionalCertsDesc:
    'Attach any teaching awards, academic honors, training certificates, or recognition letters (PDF or JPG/PNG < 2MB each).',
  additionalCertsTitlePlaceholder:
    'Certificate title (e.g. Best Science Tutor Award, STEM Workshop)',
  additionalCertsAddBtn: 'Add Certificate(s)',
  additionalCertsEmpty: 'No additional achievement or recognition certificates uploaded yet.',
  additionalCertsDefaultTitle: 'Achievement / Recognition Certificate',

  invalidFileTypeError: 'Please upload a PDF or JPG/PNG image (< 2MB).',
  fileTooLargeError: 'File exceeds the 2MB maximum size limit.',
  uploadFailedError: 'Could not process uploaded file. Please try a smaller PDF or image.',
  fullNameRequiredError: 'Full Name is required.',
  saveFailedError: 'Could not save profile updates. Please try again.',

  profileUpdateTitle: 'Update Tutor Profile & Credentials',
  profileUpdateSubtitle:
    'Update your religion, contact info, Front & Back IDs, language proficiency & achievement certificates',
  profileUpdateSec1: '1. Personal Details & Tutor Religion',
  profileUpdateSec2: '2. Identity Documents (Front & Back)',
  profileUpdateSec3: '3. Language Proficiency Certificate (Optional)',
  profileUpdateSec4: '4. Additional Certificates (Achievements, Recognition, etc.)',
  fullNameLabel: 'Full Name *',
  primaryPhoneLabel: 'Primary Phone',
  secondaryPhoneLabel: 'Secondary Phone',
  telegramLabel: 'Telegram Username',
  cityAreaLabel: 'City & Specific Area',
  fieldOfStudyLabel: 'Field of Study',
  specialtiesLabel: 'Subjects / Specialties (comma-separated)',
  cancelBtn: 'Cancel',
  saveUpdatesBtn: 'Save Profile Updates',
  savingBtn: 'Saving...',
  uploadingBtn: 'Uploading File...',
};

const AM: TutorCredentialTranslations = {
  tutorReligionLabel: 'የአስጠኚ ሃይማኖት',
  religionOrthodox: 'ኦርቶዶክስ',
  religionMuslim: 'ሙስሊም',
  religionProtestant: 'ፕሮቴስታንት',
  religionCatholic: 'ካቶሊክ',
  religionOther: 'ሌላ (ይግለጹ)',
  customReligionPlaceholder: 'ሃይማኖትዎን ይጻፉ',
  religionRequiredError: 'እባክዎን ሃይማኖትዎን ይግለጹ።',

  pdfOrImageLimit: 'PDF ወይም ምስል < 2MB',
  optionalBadge: 'አማራጭ',
  multipleOptionalBadge: 'ብዙ መጨመር ይቻላል',
  optionalStatus: 'አማራጭ',
  notUploadedStatus: 'አልተጫነም',
  attachedStatus: '✓ ተያይዟል',

  frontPageRequiredLabel: 'የፊት ገጽ (ግዴታ) *',
  backPageRecommendedLabel: 'የኋላ ገጽ (ፊት እና ኋላ)',
  frontPageLabel: 'የፊት ገጽ',
  backPageLabel: 'የኋላ ገጽ',
  uploadFrontBtn: 'ፊቱን ይጫኑ *',
  changeFrontBtn: 'ፊቱን ይቀይሩ',
  uploadBackBtn: 'ኋላውን ይጫኑ',
  changeBackBtn: 'ኋላውን ይቀይሩ',
  uploadBtn: 'ጫን',
  replaceBtn: 'ቀይር',
  detachBtn: 'አስወግድ',
  removeBtn: 'አጥፋ',

  nationalIdCardTitleGraduate: '6. ብሔራዊ መታወቂያ / ቀበሌ / ፓስፖርት (ፊት እና ኋላ)',
  nationalIdCardTitleUndergrad: '5. ብሔራዊ መታወቂያ / ቀበሌ / ፓስፖርት (ፊት እና ኋላ)',
  nationalIdModalTitle: 'ብሔራዊ መታወቂያ / ቀበሌ / ፓስፖርት (ፊት እና ኋላ)',
  nationalIdHint: 'እባክዎን የብሔራዊ መታወቂያዎን የፊት እና የኋላ ገጾች ሁለቱንም ያስገቡ።',
  nationalIdSubHint:
    'የፊት ገጹን እና የኋላ ገጹን ከታች ለየብቻ ያያይዙ (ወይም ባለ 2 ገጽ PDF በፊት ቦታው ላይ ይጫኑ)።',
  nationalIdMissingError:
    'እባክዎን የብሔራዊ መታወቂያዎን የፊት እና የኋላ ገጾች ሁለቱንም ያስገቡ (PDF ወይም ምስል < 2MB)።',

  studentIdCardTitle: '6. የዩኒቨርሲቲ የተማሪ መታወቂያ ካርድ (ፊት እና ኋላ)',
  studentIdModalTitle: 'የዩኒቨርሲቲ የተማሪ መታወቂያ ካርድ (ፊት እና ኋላ)',
  studentIdHint: 'እባክዎን የተማሪ መታወቂያዎን የፊት እና የኋላ ገጾች ሁለቱንም ያስገቡ።',
  studentIdSubHint: 'ከዩኒቨርሲቲዎ የተሰጠ የነባር ተማሪ መታወቂያ — የፊት እና የኋላ ገጾችን ያያይዙ።',
  studentIdMissingError:
    'እባክዎን የተማሪ መታወቂያዎን የፊት እና የኋላ ገጾች ሁለቱንም ያስገቡ (PDF ወይም ምስል < 2MB)።',

  languageProfCardTitle: 'የቋንቋ ብቃት የምስክር ወረቀት (አማራጭ)',
  languageProfDesc:
    'አማራጭ ደጋፊ ሰነድ (ለምሳሌ IELTS፣ TOEFL፣ የእንግሊዝኛ/ፈረንሳይኛ/ዓረብኛ/አማርኛ የቋንቋ ብቃት ማረጋገጫ)።',
  languageProfNotePlaceholder:
    'የሰነዱ ርዕስ ወይም ደረጃ/ውጤት (ለምሳሌ IELTS 7.5፣ የእንግሊዝኛ ብቃት)',
  languageProfUploadBtn: 'የቋንቋ ሰነድ ይጫኑ',
  languageProfChangeBtn: 'ሰነድ ይቀይሩ',
  languageProfNoFile: 'እስካሁን የቋንቋ ብቃት ሰነድ አልተያያዘም',
  languageProfAttachedFallback: 'የቋንቋ ሰነድ ተያይዟል ✓',

  additionalCertsCardTitle: 'ተጨማሪ የምስክር ወረቀቶች (ሽልማቶች፣ እውቅናዎች፣ ወዘተ)',
  additionalCertsDesc:
    'ማንኛውንም የማስተማር ሽልማት፣ የትምህርት ክብር፣ የስልጠና ሰርተፍኬት ወይም የእውቅና ደብዳቤ ያያይዙ (PDF ወይም JPG/PNG < 2MB)።',
  additionalCertsTitlePlaceholder: 'የምስክር ወረቀት ርዕስ (ለምሳሌ የምርጥ መምህር ሽልማት)',
  additionalCertsAddBtn: 'ሰርተፍኬት ጨምር',
  additionalCertsEmpty: 'እስካሁን ተጨማሪ የስኬት ወይም የእውቅና ሰርተፍኬቶች አልተጫኑም።',
  additionalCertsDefaultTitle: 'የስኬት / የእውቅና ሰርተፍኬት',

  invalidFileTypeError: 'እባክዎን PDF ወይም JPG/PNG ምስል (< 2MB) ይጫኑ።',
  fileTooLargeError: 'ፋይሉ ከ2MB ከፍተኛ መጠን በላይ ነው።',
  uploadFailedError: 'ፋይሉን ማስኬድ አልተቻለም። እባክዎን አነስተኛ PDF ወይም ምስል ይሞክሩ።',
  fullNameRequiredError: 'ሙሉ ስም ያስፈልጋል።',
  saveFailedError: 'የመገለጫ ማሻሻያዎችን ማስቀመጥ አልተቻለም። እባክዎን እንደገና ይሞክሩ።',

  profileUpdateTitle: 'የአስጠኚ መገለጫ እና ሰነዶችን ያዘምኑ',
  profileUpdateSubtitle:
    'ሃይማኖትዎን፣ አድራሻዎን፣ የፊት እና የኋላ መታወቂያዎችን፣ የቋንቋ እና የስኬት ሰርተፍኬቶችን ያዘምኑ',
  profileUpdateSec1: '1. የግል መረጃ እና የአስጠኚ ሃይማኖት',
  profileUpdateSec2: '2. የማንነት መታወቂያ ሰነዶች (ፊት እና ኋላ)',
  profileUpdateSec3: '3. የቋንቋ ብቃት የምስክር ወረቀት (አማራጭ)',
  profileUpdateSec4: '4. ተጨማሪ የምስክር ወረቀቶች (ሽልማቶች፣ እውቅናዎች፣ ወዘተ)',
  fullNameLabel: 'ሙሉ ስም *',
  primaryPhoneLabel: 'ዋና ስልክ ቁጥር',
  secondaryPhoneLabel: 'ተጨማሪ ስልክ',
  telegramLabel: 'የቴሌግራም መለያ',
  cityAreaLabel: 'ከተማ እና ልዩ አካባቢ',
  fieldOfStudyLabel: 'የትምህርት መስክ',
  specialtiesLabel: 'የሚያስተምሩባቸው ትምህርቶች (በኮማ ይለዩ)',
  cancelBtn: 'ይቅር',
  saveUpdatesBtn: 'ማሻሻያዎችን አስቀምጥ',
  savingBtn: 'በማስቀመጥ ላይ...',
  uploadingBtn: 'ፋይል በመጫን ላይ...',
};

const OM: TutorCredentialTranslations = {
  ...EN,
  tutorReligionLabel: 'Amantaa Barsiisaa',
  religionOrthodox: 'Ortodoksii',
  religionMuslim: 'Musliima',
  religionProtestant: 'Pirotestaantii',
  religionCatholic: 'Kaatolikii',
  religionOther: 'Kan biraa (Ibsi)',
  customReligionPlaceholder: 'Amantaa keessan barreessaa',
  religionRequiredError: 'Maaloo amantaa keessan ibsaa.',
  pdfOrImageLimit: 'PDF ykn Suuraa < 2MB',
  optionalBadge: 'Filannoo',
  multipleOptionalBadge: 'Hedduu Dabaluu',
  notUploadedStatus: 'Hin fe’amne',
  attachedStatus: '✓ Maxxanfameera',
  frontPageRequiredLabel: 'Fuula Duraa (Dirqama) *',
  backPageRecommendedLabel: 'Fuula Duubaa (Duraa fi Duuba)',
  frontPageLabel: 'Fuula Duraa',
  backPageLabel: 'Fuula Duubaa',
  uploadFrontBtn: 'Fuula Duraa Fe’i *',
  changeFrontBtn: 'Fuula Duraa Jijjiiri',
  uploadBackBtn: 'Fuula Duubaa Fe’i',
  changeBackBtn: 'Fuula Duubaa Jijjiiri',
  uploadBtn: 'Fe’i',
  replaceBtn: 'Jijjiiri',
  detachBtn: 'Irraa Buqqisi',
  removeBtn: 'Haqi',
  nationalIdCardTitleGraduate: '6. Waraqaa Eenyummaa Biyyaalessaa / Kebele (Duraa fi Duuba)',
  nationalIdCardTitleUndergrad: '5. Waraqaa Eenyummaa Biyyaalessaa / Kebele (Duraa fi Duuba)',
  nationalIdModalTitle: 'Waraqaa Eenyummaa Biyyaalessaa / Kebele / Paaspoortii (Duraa fi Duuba)',
  nationalIdHint: 'Maaloo fuula duraa fi duubaa Waraqaa Eenyummaa Biyyaalessaa keessanii LACHUU galchaa.',
  nationalIdSubHint: 'Fuula duraa fi fuula duubaa addaan baasaa maxxansaa (ykn PDF fuula 2 tokko keessatti).',
  nationalIdMissingError: 'Maaloo fuula duraa fi duubaa Waraqaa Eenyummaa Biyyaalessaa LACHUU galchaa (PDF ykn Suuraa < 2MB).',
  studentIdCardTitle: '6. Waraqaa Eenyummaa Barataa Yuunvarsiitii (Duraa fi Duuba)',
  studentIdModalTitle: 'Waraqaa Eenyummaa Barataa Yuunvarsiitii (Duraa fi Duuba)',
  studentIdHint: 'Maaloo fuula duraa fi duubaa Waraqaa Eenyummaa Barataa keessanii LACHUU galchaa.',
  studentIdSubHint: 'Waraqaa eenyummaa barataa yuunvarsiitii Itiyoophiyaa — gama duraa fi duubaa lachuu maxxansaa.',
  studentIdMissingError: 'Maaloo fuula duraa fi duubaa Waraqaa Eenyummaa Barataa LACHUU galchaa (PDF ykn Suuraa < 2MB).',
  languageProfCardTitle: 'Waraqaa Ragaa Dandeettii Afaanii (Filannoo)',
  languageProfDesc: 'Sanada deeggarsaa filannoo (fkn. IELTS, TOEFL, waraqaa ragaa dandeettii afaanii).',
  languageProfNotePlaceholder: 'Mata duree ykn sadarkaa waraqaa ragaa (fkn. IELTS 7.5, DELF B2)',
  languageProfUploadBtn: 'Waraqaa Afaanii Fe’i',
  languageProfChangeBtn: 'Waraqaa Jijjiiri',
  languageProfNoFile: 'Faayiliin dandeettii afaanii hin maxxanfamne',
  languageProfAttachedFallback: 'Waraqaan Afaanii Maxxanfameera ✓',
  additionalCertsCardTitle: 'Waraqaawwan Ragaa Dabalataa (Milkaa’ina, Beekamtii, kkf)',
  additionalCertsDesc: 'Badhaasa barsiisuu, kabaja barnootaa, ykn waraqaa beekamtii maxxansaa (PDF ykn JPG/PNG < 2MB).',
  additionalCertsTitlePlaceholder: 'Mata duree waraqaa ragaa (fkn. Badhaasa Barsiisaa Cimaa)',
  additionalCertsAddBtn: 'Waraqaa Dabali',
  additionalCertsEmpty: 'Waraqaan milkaa’inaa ykn beekamtii dabalataa hin fe’amne.',
  profileUpdateTitle: 'Piroofaayilii fi Sanadoota Barsiisaa Haaromsi',
  profileUpdateSubtitle: 'Amantaa, quunnamtii, ID duraa fi duubaa, dandeettii afaanii fi waraqaa ragaa haaromsi',
  profileUpdateSec1: '1. Odeeffannoo Dhuunfaa fi Amantaa Barsiisaa',
  profileUpdateSec2: '2. Sanadoota Eenyummaa (Duraa fi Duuba)',
  profileUpdateSec3: '3. Waraqaa Ragaa Dandeettii Afaanii (Filannoo)',
  profileUpdateSec4: '4. Waraqaawwan Ragaa Dabalataa (Milkaa’ina, Beekamtii, kkf)',
  cancelBtn: 'Haqi',
  saveUpdatesBtn: 'Jijjiirama Olkaa’i',
  savingBtn: 'Olkaa’amaa jira...',
  uploadingBtn: 'Faayiliin fe’amaa jira...',
};

const TI: TutorCredentialTranslations = {
  ...EN,
  tutorReligionLabel: 'ሃይማኖት መምህር',
  religionOrthodox: 'ኦርቶዶክስ',
  religionMuslim: 'ሙስሊም',
  religionProtestant: 'ፕሮቴስታንት',
  religionCatholic: 'ካቶሊክ',
  religionOther: 'ካልእ (ግለጹ)',
  customReligionPlaceholder: 'ሃይማኖትኩም ጸሓፉ',
  religionRequiredError: 'በጃኹም ሃይማኖትኩም ግለጹ።',
  pdfOrImageLimit: 'PDF ወይ ስእሊ < 2MB',
  optionalBadge: 'ኣማራጺ',
  multipleOptionalBadge: 'ብዙሕ ምውሳኽ ይከኣል',
  notUploadedStatus: 'ኣይተጻዕነን',
  attachedStatus: '✓ ተተሓሒዙ',
  frontPageRequiredLabel: 'ቅድሚት ገጽ (ግዴታ) *',
  backPageRecommendedLabel: 'ድሕሪት ገጽ (ቅድሚትን ድሕሪትን)',
  frontPageLabel: 'ቅድሚት ገጽ',
  backPageLabel: 'ድሕሪት ገጽ',
  uploadFrontBtn: 'ቅድሚት ጽዓን *',
  changeFrontBtn: 'ቅድሚት ቀይር',
  uploadBackBtn: 'ድሕሪት ጽዓን',
  changeBackBtn: 'ድሕሪት ቀይር',
  nationalIdCardTitleGraduate: '6. ሃገራዊ መንነት / ቀበሌ / ፓስፖርት (ቅድሚትን ድሕሪትን)',
  nationalIdCardTitleUndergrad: '5. ሃገራዊ መንነት / ቀበሌ / ፓስፖርት (ቅድሚትን ድሕሪትን)',
  nationalIdHint: 'በጃኹም ናይ ሃገራዊ መንነትኩም ቅድሚትን ድሕሪትን ገጻት ክልቲኦም ኣእትዉ።',
  nationalIdMissingError: 'በጃኹም ናይ ሃገራዊ መንነትኩም ቅድሚትን ድሕሪትን ገጻት ክልቲኦም ኣእትዉ (PDF ወይ ስእሊ < 2MB)።',
  studentIdCardTitle: '6. ናይ ዩኒቨርሲቲ መንነት ተማሃራይ (ቅድሚትን ድሕሪትን)',
  studentIdHint: 'በጃኹም ናይ ተማሃራይ መንነትኩም ቅድሚትን ድሕሪትን ገጻት ክልቲኦም ኣእትዉ።',
  studentIdMissingError: 'በጃኹም ናይ ተማሃራይ መንነትኩም ቅድሚትን ድሕሪትን ገጻት ክልቲኦም ኣእትዉ (PDF ወይ ስእሊ < 2MB)።',
  languageProfCardTitle: 'ምስክር ወረቐት ብቕዓት ቋንቋ (ኣማራጺ)',
  languageProfDesc: 'ኣማራጺ ደጋፊ ሰነድ (ንኣብነት IELTS፣ TOEFL፣ ብቕዓት ቋንቋ እንግሊዝኛ/ፈረንሳይኛ/ዓረብኛ/ኣምሓርኛ)።',
  languageProfUploadBtn: 'ሰነድ ቋንቋ ጽዓን',
  languageProfChangeBtn: 'ሰነድ ቀይር',
  additionalCertsCardTitle: 'ተወሰኽቲ ምስክር ወረቐታት (ዓወታት፣ ኣፍልጦ፣ ወዘተ)',
  additionalCertsAddBtn: 'ምስክር ወረቐት ወስኽ',
  profileUpdateTitle: 'መግለጺ መምህርን ሰነዳትን ኣሐድስ',
  profileUpdateSec1: '1. ውልቃዊ ሓበሬታን ሃይማኖት መምህርን',
  profileUpdateSec2: '2. ሰነዳት መንነት (ቅድሚትን ድሕሪትን)',
  profileUpdateSec3: '3. ምስክር ወረቐት ብቕዓት ቋንቋ (ኣማራጺ)',
  profileUpdateSec4: '4. ተወሰኽቲ ምስክር ወረቐታት (ዓወታት፣ ኣፍልጦ፣ ወዘተ)',
  saveUpdatesBtn: 'ለውጥታት ዓቅብ',
};

const SO: TutorCredentialTranslations = {
  ...EN,
  tutorReligionLabel: 'Diinta Macallinka',
  religionOrthodox: 'Ortodoks',
  religionMuslim: 'Muslim',
  religionProtestant: 'Barotestaant',
  religionCatholic: 'Kaatoolik',
  religionOther: 'Kale (Caddee)',
  customReligionPlaceholder: 'Qor diintaada',
  religionRequiredError: 'Fadlan caddee diintaada.',
  pdfOrImageLimit: 'PDF ama Sawir < 2MB',
  optionalBadge: 'Ikhtiyaari',
  multipleOptionalBadge: 'Dhawr Ikhtiyaari',
  notUploadedStatus: 'Lama soo gelin',
  attachedStatus: '✓ La lifaaqay',
  frontPageRequiredLabel: 'Bogga Hore (Waajib) *',
  backPageRecommendedLabel: 'Bogga Dambe (Hore & Dambe)',
  frontPageLabel: 'Bogga Hore',
  backPageLabel: 'Bogga Dambe',
  uploadFrontBtn: 'Soo Geli Hore *',
  changeFrontBtn: 'Beddel Hore',
  uploadBackBtn: 'Soo Geli Dambe',
  changeBackBtn: 'Beddel Dambe',
  nationalIdCardTitleGraduate: '6. Aqoonsiga Qaranka / Kebele / Baasaboor (Hore & Dambe)',
  nationalIdCardTitleUndergrad: '5. Aqoonsiga Qaranka / Kebele / Baasaboor (Hore & Dambe)',
  nationalIdHint: 'Fadlan soo gudbi LABADA bog ee Hore iyo Dambe ee Aqoonsigaaga Qaranka.',
  nationalIdMissingError: 'Fadlan soo gudbi LABADA bog ee Hore iyo Dambe ee Aqoonsiga Qaranka (PDF ama Sawir < 2MB).',
  studentIdCardTitle: '6. Kaarka Aqoonsiga Ardayga Jaamacadda (Hore & Dambe)',
  studentIdHint: 'Fadlan soo gudbi LABADA bog ee Hore iyo Dambe ee Aqoonsigaaga Ardayga.',
  studentIdMissingError: 'Fadlan soo gudbi LABADA bog ee Hore iyo Dambe ee Aqoonsiga Ardayga (PDF ama Sawir < 2MB).',
  languageProfCardTitle: 'Shahaadada Aqoonta Luqadda (Ikhtiyaari)',
  languageProfDesc: 'Dukumeenti taageero oo ikhtiyaari ah (tusaale IELTS, TOEFL, shahaado luqadeed).',
  languageProfUploadBtn: 'Soo Geli Shahaadada Luqadda',
  languageProfChangeBtn: 'Beddel Shahaadada',
  additionalCertsCardTitle: 'Shahaadooyin Dheeraad ah (Guulo, Aqoonsi, iwm.)',
  additionalCertsAddBtn: 'Ku Dar Shahaado',
  profileUpdateTitle: 'Cusboonaysii Xogta Macallinka & Shahaadooyinka',
  saveUpdatesBtn: 'Keydi Cusboonaysiinta',
};

const AR: TutorCredentialTranslations = {
  ...EN,
  tutorReligionLabel: 'ديانة المعلم',
  religionOrthodox: 'أرثوذكس',
  religionMuslim: 'مسلم',
  religionProtestant: 'بروتستانت',
  religionCatholic: 'كاثوليك',
  religionOther: 'أخرى (حدد)',
  customReligionPlaceholder: 'حدد ديانتك',
  religionRequiredError: 'يرجى تحديد الديانة.',
  pdfOrImageLimit: 'PDF أو صورة < 2MB',
  optionalBadge: 'اختياري',
  multipleOptionalBadge: 'متعدد اختياري',
  notUploadedStatus: 'لم يتم الرفع',
  attachedStatus: '✓ مرفق',
  frontPageRequiredLabel: 'الصفحة الأمامية (مطلوب) *',
  backPageRecommendedLabel: 'الصفحة الخلفية (أمامي وخلفي)',
  frontPageLabel: 'الوجه الأمامي',
  backPageLabel: 'الوجه الخلفي',
  uploadFrontBtn: 'رفع الأمامي *',
  changeFrontBtn: 'تغيير الأمامي',
  uploadBackBtn: 'رفع الخلفي',
  changeBackBtn: 'تغيير الخلفي',
  uploadBtn: 'رفع',
  replaceBtn: 'استبدال',
  detachBtn: 'فصل',
  removeBtn: 'إزالة',
  nationalIdCardTitleGraduate: '6. الهوية الوطنية / كبيلي / جواز السفر (أمامي وخلفي)',
  nationalIdCardTitleUndergrad: '5. الهوية الوطنية / كبيلي / جواز السفر (أمامي وخلفي)',
  nationalIdModalTitle: 'الهوية الوطنية / كبيلي / جواز السفر (أمامي وخلفي)',
  nationalIdHint: 'يرجى إرسال كل من الصفحة الأمامية والخلفية للهوية الوطنية الخاصة بك.',
  nationalIdMissingError: 'يرجى إرسال الصفحة الأمامية والخلفية للهوية الوطنية (PDF أو صورة < 2MB).',
  studentIdCardTitle: '6. بطاقة الهوية الجامعية للطالب (أمامي وخلفي)',
  studentIdModalTitle: 'بطاقة الهوية الجامعية للطالب (أمامي وخلفي)',
  studentIdHint: 'يرجى إرسال كل من الصفحة الأمامية والخلفية لبطاقة الطالب الخاصة بك.',
  studentIdMissingError: 'يرجى إرسال الصفحة الأمامية والخلفية لبطاقة الطالب (PDF أو صورة < 2MB).',
  languageProfCardTitle: 'شهادة إتقان اللغة (اختياري)',
  languageProfDesc: 'مستند داعم اختياري (مثل IELTS أو TOEFL أو شهادة إتقان اللغة).',
  languageProfNotePlaceholder: 'عنوان الشهادة أو الدرجة (مثال: IELTS 7.5)',
  languageProfUploadBtn: 'رفع شهادة اللغة',
  languageProfChangeBtn: 'تغيير الشهادة',
  additionalCertsCardTitle: 'شهادات إضافية (إنجازات، تقدير، إلخ)',
  additionalCertsAddBtn: 'إضافة شهادة',
  profileUpdateTitle: 'تحديث ملف المعلم والوثائق',
  saveUpdatesBtn: 'حفظ التحديثات',
};

const FR: TutorCredentialTranslations = {
  ...EN,
  tutorReligionLabel: 'Religion du Tuteur',
  religionOrthodox: 'Orthodoxe',
  religionMuslim: 'Musulman',
  religionProtestant: 'Protestant',
  religionCatholic: 'Catholique',
  religionOther: 'Autre (Préciser)',
  customReligionPlaceholder: 'Précisez votre religion',
  religionRequiredError: 'Veuillez préciser votre religion.',
  pdfOrImageLimit: 'PDF ou Image < 2 Mo',
  optionalBadge: 'Optionnel',
  multipleOptionalBadge: 'Multiple Optionnel',
  notUploadedStatus: 'Non téléversé',
  attachedStatus: '✓ Joint',
  frontPageRequiredLabel: 'Recto (Obligatoire) *',
  backPageRecommendedLabel: 'Verso (Recto & Verso)',
  frontPageLabel: 'Recto',
  backPageLabel: 'Verso',
  uploadFrontBtn: 'Téléverser Recto *',
  changeFrontBtn: 'Changer Recto',
  uploadBackBtn: 'Téléverser Verso',
  changeBackBtn: 'Changer Verso',
  nationalIdCardTitleGraduate: '6. Carte Nationale d’Identité / Kebele / Passeport (Recto & Verso)',
  nationalIdCardTitleUndergrad: '5. Carte Nationale d’Identité / Kebele / Passeport (Recto & Verso)',
  nationalIdHint: 'Veuillez soumettre LES DEUX pages Recto et Verso de votre Carte Nationale d’Identité.',
  nationalIdMissingError: 'Veuillez soumettre les pages Recto et Verso de votre Carte Nationale d’Identité (PDF ou Image < 2 Mo).',
  studentIdCardTitle: '6. Carte d’Étudiant Universitaire (Recto & Verso)',
  studentIdHint: 'Veuillez soumettre LES DEUX pages Recto et Verso de votre Carte d’Étudiant.',
  studentIdMissingError: 'Veuillez soumettre les pages Recto et Verso de votre Carte d’Étudiant (PDF ou Image < 2 Mo).',
  languageProfCardTitle: 'Certificat de Compétence Linguistique (Optionnel)',
  languageProfDesc: 'Document justificatif optionnel (ex. IELTS, TOEFL, DELF, certificat de langue).',
  languageProfUploadBtn: 'Téléverser le Certificat',
  languageProfChangeBtn: 'Changer le Certificat',
  additionalCertsCardTitle: 'Certificats Additionnels (Réussites, Distinctions, etc.)',
  additionalCertsAddBtn: 'Ajouter Certificat(s)',
  profileUpdateTitle: 'Mettre à Jour le Profil & Documents',
  saveUpdatesBtn: 'Enregistrer les Modifications',
};

const ES: TutorCredentialTranslations = {
  ...EN,
  tutorReligionLabel: 'Religión del Tutor',
  religionOrthodox: 'Ortodoxo',
  religionMuslim: 'Musulmán',
  religionProtestant: 'Protestante',
  religionCatholic: 'Católico',
  religionOther: 'Otro (Especificar)',
  customReligionPlaceholder: 'Especifique su religión',
  religionRequiredError: 'Por favor especifique su religión.',
  pdfOrImageLimit: 'PDF o Imagen < 2MB',
  optionalBadge: 'Opcional',
  multipleOptionalBadge: 'Múltiple Opcional',
  notUploadedStatus: 'No subido',
  attachedStatus: '✓ Adjunto',
  frontPageRequiredLabel: 'Cara Frontal (Obligatorio) *',
  backPageRecommendedLabel: 'Cara Posterior (Frente y Dorso)',
  frontPageLabel: 'Cara Frontal',
  backPageLabel: 'Cara Posterior',
  uploadFrontBtn: 'Subir Frente *',
  changeFrontBtn: 'Cambiar Frente',
  uploadBackBtn: 'Subir Dorso',
  changeBackBtn: 'Cambiar Dorso',
  nationalIdCardTitleGraduate: '6. Documento Nacional / Kebele / Pasaporte (Frente y Dorso)',
  nationalIdCardTitleUndergrad: '5. Documento Nacional / Kebele / Pasaporte (Frente y Dorso)',
  nationalIdHint: 'Por favor envíe AMBAS páginas, Frontal y Posterior, de su Documento Nacional de Identidad.',
  nationalIdMissingError: 'Por favor envíe las páginas Frontal y Posterior de su Documento Nacional (PDF o Imagen < 2MB).',
  studentIdCardTitle: '6. Carnet Universitario de Estudiante (Frente y Dorso)',
  studentIdHint: 'Por favor envíe AMBAS páginas, Frontal y Posterior, de su Carnet de Estudiante.',
  studentIdMissingError: 'Por favor envíe las páginas Frontal y Posterior de su Carnet de Estudiante (PDF o Imagen < 2MB).',
  languageProfCardTitle: 'Certificado de Dominio de Idioma (Opcional)',
  languageProfDesc: 'Documento de respaldo opcional (ej. IELTS, TOEFL, DELE, certificado de idiomas).',
  languageProfUploadBtn: 'Subir Certificado de Idioma',
  languageProfChangeBtn: 'Cambiar Certificado',
  additionalCertsCardTitle: 'Certificados Adicionales (Logros, Reconocimientos, etc.)',
  additionalCertsAddBtn: 'Agregar Certificado(s)',
  profileUpdateTitle: 'Actualizar Perfil y Credenciales',
  saveUpdatesBtn: 'Guardar Actualizaciones',
};

const DE: TutorCredentialTranslations = {
  ...EN,
  tutorReligionLabel: 'Religion der Lehrkraft',
  religionOrthodox: 'Orthodox',
  religionMuslim: 'Muslimisch',
  religionProtestant: 'Protestantisch',
  religionCatholic: 'Katholisch',
  religionOther: 'Andere (Angeben)',
  customReligionPlaceholder: 'Religion angeben',
  religionRequiredError: 'Bitte geben Sie Ihre Religion an.',
  pdfOrImageLimit: 'PDF oder Bild < 2MB',
  optionalBadge: 'Optional',
  multipleOptionalBadge: 'Mehrfach Optional',
  notUploadedStatus: 'Nicht hochgeladen',
  attachedStatus: '✓ Angehängt',
  frontPageRequiredLabel: 'Vorderseite (Pflicht) *',
  backPageRecommendedLabel: 'Rückseite (Vorder- & Rückseite)',
  frontPageLabel: 'Vorderseite',
  backPageLabel: 'Rückseite',
  uploadFrontBtn: 'Vorderseite laden *',
  changeFrontBtn: 'Vorderseite ändern',
  uploadBackBtn: 'Rückseite laden',
  changeBackBtn: 'Rückseite ändern',
  nationalIdCardTitleGraduate: '6. Personalausweis / Kebele-Ausweis / Reisepass (Vorder- & Rückseite)',
  nationalIdCardTitleUndergrad: '5. Personalausweis / Kebele-Ausweis / Reisepass (Vorder- & Rückseite)',
  nationalIdHint: 'Bitte reichen Sie BEIDE Seiten (Vorder- und Rückseite) Ihres Personalausweises ein.',
  nationalIdMissingError: 'Bitte reichen Sie Vorder- und Rückseite Ihres Personalausweises ein (PDF oder Bild < 2MB).',
  studentIdCardTitle: '6. Studierendenausweis der Universität (Vorder- & Rückseite)',
  studentIdHint: 'Bitte reichen Sie BEIDE Seiten (Vorder- und Rückseite) Ihres Studierendenausweises ein.',
  studentIdMissingError: 'Bitte reichen Sie Vorder- und Rückseite Ihres Studierendenausweises ein (PDF oder Bild < 2MB).',
  languageProfCardTitle: 'Sprachzertifikat (Optional)',
  languageProfDesc: 'Optionaler Nachweis (z. B. IELTS, TOEFL, TestDaF, Sprachnachweis).',
  languageProfUploadBtn: 'Sprachzertifikat hochladen',
  languageProfChangeBtn: 'Zertifikat ändern',
  additionalCertsCardTitle: 'Zusätzliche Zertifikate (Auszeichnungen, Anerkennungen usw.)',
  additionalCertsAddBtn: 'Zertifikat(e) hinzufügen',
  profileUpdateTitle: 'Profil & Nachweise aktualisieren',
  saveUpdatesBtn: 'Änderungen speichern',
};

const ZH: TutorCredentialTranslations = {
  ...EN,
  tutorReligionLabel: '导师宗教信仰',
  religionOrthodox: '东正教',
  religionMuslim: '伊斯兰教',
  religionProtestant: '新教',
  religionCatholic: '天主教',
  religionOther: '其他（请注明）',
  customReligionPlaceholder: '请填写您的宗教信仰',
  religionRequiredError: '请填写您的宗教信仰。',
  pdfOrImageLimit: 'PDF 或图片 < 2MB',
  optionalBadge: '可选',
  multipleOptionalBadge: '可上传多份（可选）',
  notUploadedStatus: '未上传',
  attachedStatus: '✓ 已上传',
  frontPageRequiredLabel: '正面（必填）*',
  backPageRecommendedLabel: '背面（正面与背面）',
  frontPageLabel: '正面',
  backPageLabel: '背面',
  uploadFrontBtn: '上传正面 *',
  changeFrontBtn: '更换正面',
  uploadBackBtn: '上传背面',
  changeBackBtn: '更换背面',
  nationalIdCardTitleGraduate: '6. 身份证 / Kebele ID / 护照（正反面）',
  nationalIdCardTitleUndergrad: '5. 身份证 / Kebele ID / 护照（正反面）',
  nationalIdHint: '请同时提交您身份证的正面和背面两页。',
  nationalIdMissingError: '请提交身份证的正面和背面两页（PDF 或图片 < 2MB）。',
  studentIdCardTitle: '6. 大学学生证（正反面）',
  studentIdHint: '请同时提交您学生证的正面和背面两页。',
  studentIdMissingError: '请提交学生证的正面和背面两页（PDF 或图片 < 2MB）。',
  languageProfCardTitle: '语言能力证书（可选）',
  languageProfDesc: '可选证明文件（例如 IELTS、TOEFL、语言水平证书）。',
  languageProfUploadBtn: '上传语言证书',
  languageProfChangeBtn: '更换证书',
  additionalCertsCardTitle: '附加证书（荣誉、表彰、培训等）',
  additionalCertsAddBtn: '添加证书',
  profileUpdateTitle: '更新导师资料与证件',
  saveUpdatesBtn: '保存更新',
};

const SW: TutorCredentialTranslations = {
  ...EN,
  tutorReligionLabel: 'Dini ya Mwalimu',
  religionOrthodox: 'Orthodoksi',
  religionMuslim: 'Muislamu',
  religionProtestant: 'Mprotestanti',
  religionCatholic: 'Mkatoliki',
  religionOther: 'Nyingine (Taja)',
  customReligionPlaceholder: 'Taja dini yako',
  religionRequiredError: 'Tafadhali taja dini yako.',
  pdfOrImageLimit: 'PDF au Picha < 2MB',
  optionalBadge: 'Hiari',
  multipleOptionalBadge: 'Nyingi Hiari',
  notUploadedStatus: 'Haijapakiwa',
  attachedStatus: '✓ Imeambatishwa',
  frontPageRequiredLabel: 'Ukurasa wa Mbele (Lazima) *',
  backPageRecommendedLabel: 'Ukurasa wa Nyuma (Mbele & Nyuma)',
  frontPageLabel: 'Ukurasa wa Mbele',
  backPageLabel: 'Ukurasa wa Nyuma',
  uploadFrontBtn: 'Pakia Mbele *',
  changeFrontBtn: 'Badilisha Mbele',
  uploadBackBtn: 'Pakia Nyuma',
  changeBackBtn: 'Badilisha Nyuma',
  nationalIdCardTitleGraduate: '6. Kitambulisho cha Taifa / Kebele / Pasipoti (Mbele & Nyuma)',
  nationalIdCardTitleUndergrad: '5. Kitambulisho cha Taifa / Kebele / Pasipoti (Mbele & Nyuma)',
  nationalIdHint: 'Tafadhali wasilisha kurasa ZOTE MBILI za Mbele na Nyuma za Kitambulisho chako cha Taifa.',
  nationalIdMissingError: 'Tafadhali wasilisha kurasa zote mbili za Mbele na Nyuma za Kitambulisho cha Taifa (PDF au Picha < 2MB).',
  studentIdCardTitle: '6. Kitambulisho cha Mwanafunzi wa Chuo Kikuu (Mbele & Nyuma)',
  studentIdHint: 'Tafadhali wasilisha kurasa ZOTE MBILI za Mbele na Nyuma za Kitambulisho chako cha Mwanafunzi.',
  studentIdMissingError: 'Tafadhali wasilisha kurasa zote mbili za Mbele na Nyuma za Kitambulisho cha Mwanafunzi (PDF au Picha < 2MB).',
  languageProfCardTitle: 'Cheti cha Umahiri wa Lugha (Hiari)',
  languageProfDesc: 'Hati ya hiari ya kuunga mkono (k.m. IELTS, TOEFL, cheti cha lugha).',
  languageProfUploadBtn: 'Pakia Cheti cha Lugha',
  languageProfChangeBtn: 'Badilisha Cheti',
  additionalCertsCardTitle: 'Vyeti vya Ziada (Mafanikio, Utambuzi, n.k.)',
  additionalCertsAddBtn: 'Ongeza Cheti',
  profileUpdateTitle: 'Sasisha Wasifu wa Mwalimu na Vyeti',
  saveUpdatesBtn: 'Hifadhi Mabadiliko',
};

const DICT: Record<SupportedLanguage, TutorCredentialTranslations> = {
  en: EN,
  am: AM,
  om: OM,
  ti: TI,
  so: SO,
  ar: AR,
  fr: FR,
  es: ES,
  de: DE,
  zh: ZH,
  sw: SW,
};

export function getTutorCredentialTranslations(language: SupportedLanguage = 'en'): TutorCredentialTranslations {
  return DICT[language] || EN;
}

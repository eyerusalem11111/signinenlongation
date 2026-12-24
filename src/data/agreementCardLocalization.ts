import { SupportedLanguage } from '../types';

export interface AgreementCardTexts {
  cardTitle: string;
  cardDesc: string;
  btnText: string;
  bankTransferNoticeLabel: string;
  bankAccountText: string;
  bankTransferHint: string;
  paymentMethodLabel: string;
  txRefLabel: string;
  txRefPlaceholder: string;
  receiptScreenshotLabel: string;
  receiptAttachedText: string;
  changeImageText: string;
  attachScreenshotText: string;
  submitProofBtnText: string;
  agreementRequiredToast: string;
  refRequiredToast: string;
  receiptRequiredToast: string;
  signedSuccessToast: string;
}

export interface AgreementModalTexts {
  legalAgreementBadge: string;
  selectedLabel: string;
  agreement1Label: string;
  agreement2Label: string;
  docHeaderTitle: string;
  modalHeaderTitle: string;
  modalHeaderSubtitle: string;
  pageIndicator: (current: number, total: number) => string;
  navPageLabel: (page: number) => string;
  navPrev: string;
  navNext: string;
  printContractBtn: string;
  downloadContractBtn: string;
  docAcademyBrand: string;
  docAcademyBrandSub: string;
  docWarningNotice: string;
  viewModePaginated: string;
  viewModeScroll: string;
  dualLangToggleDual: string;
  dualLangToggleClean: string;
  plan1Header: string;
  plan1ExampleLabel: string;
  plan1ExampleText: string;
  plan2Header: string;
  plan2ExampleLabel: string;
  plan2ExampleText: string;
  paymentNoticeBanner: string;
  sec2Title: string;
  sec3Title: string;
  sec4Title: string;
  sec5Title: string;
  sec6Title: string;
  signatureSectionTitle: string;
  eachInfoRecent: string;
  signatureLabel: string;
  fieldFullName: string;
  fieldPaymentAgreementNo: string;
  fieldEmail: string;
  fieldPhone: string;
  fieldCbeAccountNo: string;
  fieldCbeHolderName: string;
  fieldDateOfSigning: string;
  fieldTelebirrOptional: string;
  fieldAbyssiniaOptional: string;
  optionalTag: string;
  modeDraw: string;
  modeType: string;
  clearBtn: string;
  drawPlaceholder: string;
  typePlaceholder: string;
  typeNote: string;
  consentCheckbox: string;
  reviewPrompt: string;
  goToSignPageBtn: string;
  signedOnLabel: (dateStr: string) => string;
  closeBtn: string;
  cancelBtn: string;
  submitSignBtn: string;
  shareBannerText: string;
  errorConsent: string;
  errorCbeAccount: string;
  errorCbeHolder: string;
  errorDrawSignature: string;
  errorTypeSignature: string;
}

export function getLocalizedAgreementCardTexts(
  lang: SupportedLanguage = 'en',
  options: {
    isSigned: boolean;
    chosenOption: '60_percent_first_month' | '23_percent_monthly';
    agreementNo?: string;
    fullName?: string;
    signedDate?: string;
    cbeAccountNo?: string;
    cbeAccountHolderName?: string;
    telebirrPhone?: string;
    abyssiniaAccount?: string;
  }
): AgreementCardTexts {
  const {
    isSigned,
    chosenOption,
    agreementNo = 'Agreement',
    fullName = '',
    signedDate = '',
    cbeAccountNo = '',
    cbeAccountHolderName = '',
    telebirrPhone = '',
    abyssiniaAccount = '',
  } = options;

  const is60 = chosenOption === '60_percent_first_month';

  const localizedAgreementTitles: Record<SupportedLanguage, { opt60: string; opt23: string }> = {
    am: { opt60: 'ስምምነት 2 (60% ቅድመ ክፍያ)', opt23: 'ስምምነት 1 (23% ወርሃዊ)' },
    om: { opt60: 'Waliigaltee 2 (Dursanii 60%)', opt23: "Waliigaltee 1 (Ji'a Ji'aan 23%)" },
    ti: { opt60: 'ስምምዕ 2 (60% ቅድመ ክፍሊት)', opt23: 'ስምምዕ 1 (23% ወርሓዊ)' },
    so: { opt60: 'Heshiiska 2 (60% Horemarin)', opt23: 'Heshiiska 1 (23% Bishii)' },
    ar: { opt60: 'الاتفاقية 2 (60% مقدماً)', opt23: 'الاتفاقية 1 (23% شهرياً)' },
    fr: { opt60: "Accord 2 (60% d'avance)", opt23: 'Accord 1 (23% mensuel)' },
    es: { opt60: 'Acuerdo 2 (60% por adelantado)', opt23: 'Acuerdo 1 (23% mensual)' },
    de: { opt60: 'Vereinbarung 2 (60% Vorschuss)', opt23: 'Vereinbarung 1 (23% monatlich)' },
    zh: { opt60: '协议 2 (60% 预付)', opt23: '协议 1 (23% 每月)' },
    sw: { opt60: 'Mkataba 2 (60% Awali)', opt23: 'Mkataba 1 (23% Kila Mwezi)' },
    en: { opt60: 'Agreement 2 (60% Advance)', opt23: 'Agreement 1 (23% Monthly)' },
  };

  const localizedAgreementNo = localizedAgreementTitles[lang]
    ? (is60 ? localizedAgreementTitles[lang].opt60 : localizedAgreementTitles[lang].opt23)
    : (is60 ? 'Agreement 2 (60% Advance)' : 'Agreement 1 (23% Monthly)');

  switch (lang) {
    case 'am':
      return {
        cardTitle: isSigned
          ? 'ይፋዊ የቅጥር ስምምነት ተፈርሟል ✓'
          : 'ግዴታ ደረጃ፡ ይፋዊውን 6 ገጽ የቅጥር ስምምነት ሰነድ ያንብቡና ይፈርሙ',
        cardDesc: isSigned
          ? `${localizedAgreementNo} በ${fullName} በቀን ${signedDate} ተፈርሟል። ንግድ ባንክ (CBE)፦ ${cbeAccountNo} (${cbeAccountHolderName})።`
          : is60
          ? 'የክፍያ ማረጋገጫ ከማስገባትዎ በፊት ሁሉንም 6 ገጽ የአዶር ቲዩቶሪያል ሴንተር የቅጥር ስምምነት ሰነድ አንብበው ለስምምነት 2 (60% ቅድመ ክፍያ) መፈረም አለብዎት።'
          : 'የክፍያ ማረጋገጫ ከማስገባትዎ በፊት ሁሉንም 6 ገጽ የአዶር ቲዩቶሪያል ሴንተር የቅጥር ስምምነት ሰነድ አንብበው ለስምምነት 1 (23% ወርሃዊ) መፈረም አለብዎት።',
        btnText: isSigned ? 'የተፈረመውን ስምምነት ይመልከቱ' : 'ስምምነቱን ያንብቡና ይፈርሙ (6 ገጽ)',
        bankTransferNoticeLabel: 'ወደ አዶር የባንክ ሂሳብ ያስተላልፉ፦',
        bankAccountText: 'የኢትዮጵያ ንግድ ባንክ (CBE)፦ 1000164108035 (አዶር ቲዩቶሪያል ሴንተር)',
        bankTransferHint: 'ይፋዊ የንግድ ባንክ (CBE) የዝውውር ደረሰኝ ምስል ከታች ያያይዙ።',
        paymentMethodLabel: 'የክፍያ ዘዴ',
        txRefLabel: 'የግብይት ማጣቀሻ ቁጥር',
        txRefPlaceholder: 'ምሳሌ TXN98765',
        receiptScreenshotLabel: 'የክፍያ ደረሰኝ ምስል',
        receiptAttachedText: 'የክፍያ ደረሰኝ ምስል ተያይዟል',
        changeImageText: 'ምስሉን ቀይር',
        attachScreenshotText: 'የዝውውር ደረሰኝ ምስል ያያይዙ (CBE 1000164108035)',
        submitProofBtnText: 'የምደባ ክፍያ ማረጋገጫ አስገባ',
        agreementRequiredToast: 'እባክዎ መጀመሪያ የ60% ወይም 23% የክፍያ ስምምነት ካርዱን ከመረጡ በኋላ ይፋዊውን 6 ገጽ የቅጥር ስምምነት ሰነድ አንብበው ይፈርሙ!',
        refRequiredToast: 'እባክዎ የግብይት ማጣቀሻ ቁጥር (Transaction Reference) ያስገቡ።',
        receiptRequiredToast: 'እባክዎ የክፍያ ማረጋገጫ ደረሰኝ ምስል (CBE 1000164108035) ያያይዙ። ፋይል ማያያዝ ግዴታ ነው።',
        signedSuccessToast: 'የአስተማሪ ቅጥር ስምምነት በተሳካ ሁኔታ ተፈርሞ ከማመልከቻዎ ጋር ተያይዟል!',
      };

    case 'om':
      return {
        cardTitle: isSigned
          ? 'Waliigaltee Qacarrii Seera Qabeessa Mallatteeffameera ✓'
          : 'Tarkaanfii Dirqamaa: Waliigaltee Qacarrii Fuula 6 Dubbisaatii Mallatteessaa',
        cardDesc: isSigned
          ? `${agreementNo} kan mallatteeffame ${fullName}n gaafa ${signedDate}. CBE: ${cbeAccountNo} (${cbeAccountHolderName}).`
          : is60
          ? 'Ragaa kaffaltii erguun dura fuula 6 waliigaltee qacarrii Wiirtuu Barnootaa Adoori hunda dubbisuun Waliigaltee 2 (Dursanii Kaffaluu 60%) mallatteessuu qabdu.'
          : 'Ragaa kaffaltii erguun dura fuula 6 waliigaltee qacarrii Wiirtuu Barnootaa Adoori hunda dubbisuun Waliigaltee 1 (Ji\'a Ji\'aan 23%) mallatteessuu qabdu.',
        btnText: isSigned ? 'Waliigaltee Mallatteeffame Ilaali' : 'Waliigaltee Dubbisaatii Mallatteessaa (Fuula 6)',
        bankTransferNoticeLabel: 'Gara Herrega Baankii Adooritti dabrsaa:',
        bankAccountText: 'Baankii Daldala Itoophiyaa (CBE): 1000164108035 (Ador Tutorial Center)',
        bankTransferHint: 'Iskiriinshootii nagahee dabarsa baankii (CBE) armaan gaditti maxxansaa.',
        paymentMethodLabel: 'Mala Kaffaltii',
        txRefLabel: 'Lakkoofsa Ragaa Dabarsaa (Transaction Reference)',
        txRefPlaceholder: 'fk. TXN98765',
        receiptScreenshotLabel: 'Iskiriinshootii Nagahee Kaffaltii',
        receiptAttachedText: 'Iskiriinshootiin nagahee kaffaltii qabsiifameera',
        changeImageText: 'Suuraa Jijjiiri',
        attachScreenshotText: 'Iskiriinshootii Nagahee Kaffaltii Maxxansaa (CBE 1000164108035)',
        submitProofBtnText: 'Ragaa Kaffaltii Qacarrii Ergi',
        agreementRequiredToast: 'Dirqama: Kaffaltii dura fuula 6 waliigaltee qacarrii dubbisaatii mallatteessaa!',
        refRequiredToast: 'Maaloo lakkoofsa ragaa dabarsa baankii galchaa.',
        receiptRequiredToast: 'Iskiriinshootii nagahee kaffaltii (CBE 1000164108035) maxxansuun dirqama.',
        signedSuccessToast: 'Waliigalteen qacarrii milkaa\'inaan mallatteeffamee iyyannoo keessanitti qabsiifameera!',
      };

    case 'ti':
      return {
        cardTitle: isSigned
          ? 'ወግዓዊ ናይ ስራሕ ውዕል ተፈሪሙ ኣሎ ✓'
          : 'ግዴታዊ ደረጃ፡ ወግዓዊ 6 ገጽ ናይ ስራሕ ውዕል ኣንቢብኩም ፍረሙ',
        cardDesc: isSigned
          ? `${agreementNo} ብ${fullName} ኣብ ዕለት ${signedDate} ተፈሪሙ። ንግዲ ባንክ (CBE)፦ ${cbeAccountNo} (${cbeAccountHolderName})።`
          : is60
          ? 'ናይ ክፍሊት መረጋገጺ ቅድሚ ምእታውኩም፡ ናይ ኣዶር ቱቶርያል ሰንተር ኩሉ 6 ገጽ ናይ ስራሕ ውዕል ኣንቢብኩም ንውዕል 2 (60% ቅድመ ክፍሊት) ክፍርሙ ኣለኩም።'
          : 'ናይ ክፍሊት መረጋገጺ ቅድሚ ምእታውኩም፡ ናይ ኣዶር ቱቶርያል ሰንተር ኩሉ 6 ገጽ ናይ ስራሕ ውዕል ኣንቢብኩም ንውዕል 1 (23% ወርሓዊ) ክፍርሙ ኣለኩም።',
        btnText: isSigned ? 'እተፈረመ ውዕል ርአ' : 'ውዕሉ ኣንብብኩም ፍረሙ (6 ገጽ)',
        bankTransferNoticeLabel: 'ናብ ናይ ኣዶር ሕሳብ የሕልፉ፦',
        bankAccountText: 'ንግዲ ባንኪ ኢትዮጵያ (CBE)፦ 1000164108035 (ኣዶር ቱቶርያል ሰንተር)',
        bankTransferHint: 'ናይ ንግዲ ባንክ (CBE) ናይ ምትሕልላፍ ደረሰኝ ስእሊ ኣብ ታሕቲ ኣተሓሕዙ።',
        paymentMethodLabel: 'ናይ ክፍሊት ኣገባብ',
        txRefLabel: 'ናይ ክፍሊት መወከሲ ቁጽሪ (Tx Ref)',
        txRefPlaceholder: 'ንኣብነት TXN98765',
        receiptScreenshotLabel: 'ናይ ክፍሊት ደረሰኝ ስእሊ',
        receiptAttachedText: 'ናይ ክፍሊት ደረሰኝ ስእሊ ተተሓሒዙ ኣሎ',
        changeImageText: 'ስእሊ ቀይር',
        attachScreenshotText: 'ናይ ደረሰኝ ስእሊ ኣተሓሕዝ (CBE 1000164108035)',
        submitProofBtnText: 'ናይ ክፍሊት መረጋገጺ ኣእቱ',
        agreementRequiredToast: 'ግዴታ፡ ናይ ክፍሊት መረጋገጺ ቅድሚ ምእታውኩም ወግዓዊ 6 ገጽ ናይ ስራሕ ውዕል ኣንቢብኩም ፍረሙ!',
        refRequiredToast: 'በጃኹም ናይ ክፍሊት መወከሲ ቁጽሪ ኣእትዉ።',
        receiptRequiredToast: 'ናይ ደረሰኝ ስእሊ ምትሕሓዝ ግዴታ እዩ (CBE 1000164108035)።',
        signedSuccessToast: 'ናይ መምህርነት ውዕል ብዕዉት ተፈሪሙ ምስ ምልክታኹም ተተሓሒዙ ኣሎ!',
      };

    case 'so':
      return {
        cardTitle: isSigned
          ? 'Heshiiska Shaqada ee Rasmiga ah waa la Saxiixay ✓'
          : 'Tallaabo Qasab ah: Akhri oo Saxiix Heshiiska Shaqada (6 Bog)',
        cardDesc: isSigned
          ? `${agreementNo} waxa saxiixay ${fullName} taariikhda ${signedDate}. CBE: ${cbeAccountNo} (${cbeAccountHolderName}).`
          : is60
          ? 'Waa inaad akhrisaa dhammaan 6-da bog ee heshiiska shaqada xarunta Ador oo aad saxiixdo Heshiiska 2 (60% Horemarin) ka hor intaadan gudbin caddaynta lacag bixinta.'
          : 'Waa inaad akhrisaa dhammaan 6-da bog ee heshiiska shaqada xarunta Ador oo aad saxiixdo Heshiiska 1 (23% Bishii) ka hor intaadan gudbin caddaynta lacag bixinta.',
        btnText: isSigned ? 'Eeg Heshiiska Saxiixan' : 'Akhri oo Saxiix Heshiiska (6 Bog)',
        bankTransferNoticeLabel: 'U wareeji Akoonka Ador:',
        bankAccountText: 'Commercial Bank of Ethiopia (CBE): 1000164108035 (Ador Tutorial Center)',
        bankTransferHint: 'Ku soo lifaaq sawirka rasiidka CBE hoos.',
        paymentMethodLabel: 'Habka Lacag-bixinta',
        txRefLabel: 'Tixraaca Lacag-bixinta (Tx Ref)',
        txRefPlaceholder: 'tusaale TXN98765',
        receiptScreenshotLabel: 'Sawirka Rasiidka Lacag-bixinta',
        receiptAttachedText: 'Sawirka rasiidka lacag-bixinta waa lagu lifaaqay',
        changeImageText: 'Beddel Sawirka',
        attachScreenshotText: 'Lifaaq Rasiidka Wareejinta (CBE 1000164108035)',
        submitProofBtnText: 'Gudbi Caddaynta Lacag-bixinta',
        agreementRequiredToast: 'Shardi Qasab ah: Fadlan akhri oo saxiix heshiiska 6-da bog ah ka hor intaadan gudbin lacagta!',
        refRequiredToast: 'Fadlan geli lambarka tixraaca lacag-bixinta.',
        receiptRequiredToast: 'Sawirka rasiidka bangiga (CBE 1000164108035) waa qasab.',
        signedSuccessToast: 'Heshiiska shaqada macallinka si guul leh ayaa loo saxiixay oo loogu lifaaqay codsigaaga!',
      };

    case 'ar':
      return {
        cardTitle: isSigned
          ? 'تم توقيع اتفاقية التوظيف الرسمية ✓'
          : 'خطوة إلزامية: قراءة وتوقيع عقد المعلم الرسمي (6 صفحات)',
        cardDesc: isSigned
          ? `تم توقيع ${agreementNo} بواسطة ${fullName} بتاريخ ${signedDate}. البنك التجاري الإثيوبي (CBE): ${cbeAccountNo} (${cbeAccountHolderName}).`
          : is60
          ? 'يجب قراءة جميع الصفحات الست لاتفاقية توظيف المعلم لمركز أدور والتوقيع على الاتفاقية 2 (60% دفعة مقدمة) قبل إرسال إثبات الدفع.'
          : 'يجب قراءة جميع الصفحات الست لاتفاقية توظيف المعلم لمركز أدور والتوقيع على الاتفاقية 1 (23% شهرياً) قبل إرسال إثبات الدفع.',
        btnText: isSigned ? 'عرض الاتفاقية الموقعة' : 'قراءة وتوقيع العقد (6 صفحات)',
        bankTransferNoticeLabel: 'التحويل إلى حساب أدور:',
        bankAccountText: 'البنك التجاري الإثيوبي (CBE): 1000164108035 (Ador Tutorial Center)',
        bankTransferHint: 'أرفق لقطة شاشة لإيصال تحويل البنك التجاري الإثيوبي (CBE) أدناه.',
        paymentMethodLabel: 'طريقة الدفع',
        txRefLabel: 'الرقم المرجعي للمعاملة',
        txRefPlaceholder: 'مثال TXN98765',
        receiptScreenshotLabel: 'صورة إيصال التحويل',
        receiptAttachedText: 'تم إرفاق صورة إيصال التحويل',
        changeImageText: 'تغيير الصورة',
        attachScreenshotText: 'إرفاق إيصال التحويل البنكي (CBE 1000164108035)',
        submitProofBtnText: 'إرسال إثبات دفع رسوم التعيين',
        agreementRequiredToast: 'مطلب إلزامي: يجب قراءة وتوقيع عقد المعلم الرسمي المكون من 6 صفحات قبل إرسال إثبات الدفع!',
        refRequiredToast: 'يرجى إدخال الرقم المرجعي للمعاملة البنكية.',
        receiptRequiredToast: 'إرفاق لقطة شاشة لإيصال التحويل (CBE 1000164108035) إلزامي تماماً.',
        signedSuccessToast: 'تم توقيع عقد توظيف المعلم بنجاح وإرفاقه بطلبك!',
      };

    case 'fr':
      return {
        cardTitle: isSigned
          ? 'Contrat de travail officiel signé ✓'
          : 'Étape obligatoire : Lire et signer le contrat officiel (6 pages)',
        cardDesc: isSigned
          ? `${agreementNo} signé par ${fullName} le ${signedDate}. CBE: ${cbeAccountNo} (${cbeAccountHolderName}).`
          : is60
          ? 'Vous devez lire les 6 pages du contrat officiel et signer pour l\'Option 2 (60% d\'avance) avant de soumettre la preuve de paiement.'
          : 'Vous devez lire les 6 pages du contrat officiel et signer pour l\'Option 1 (23% mensuel) avant de soumettre la preuve de paiement.',
        btnText: isSigned ? 'Voir le contrat signé' : 'Lire et signer l\'accord (6 pages)',
        bankTransferNoticeLabel: 'Transférer à Ador :',
        bankAccountText: 'Commercial Bank of Ethiopia (CBE) : 1000164108035 (Ador Tutorial Center)',
        bankTransferHint: 'Joignez la capture d\'écran du reçu de transfert CBE ci-dessous.',
        paymentMethodLabel: 'Mode de paiement',
        txRefLabel: 'Référence de transaction',
        txRefPlaceholder: 'ex. TXN98765',
        receiptScreenshotLabel: 'Capture d\'écran du reçu de paiement',
        receiptAttachedText: 'Capture d\'écran du reçu attachée',
        changeImageText: 'Changer l\'image',
        attachScreenshotText: 'Joindre le reçu de virement CBE (1000164108035)',
        submitProofBtnText: 'Soumettre la preuve de paiement',
        agreementRequiredToast: 'Exigence obligatoire : Vous devez lire et signer le contrat de 6 pages avant de soumettre la preuve de paiement !',
        refRequiredToast: 'Veuillez fournir le numéro de référence de transaction.',
        receiptRequiredToast: 'La capture du reçu de virement CBE (1000164108035) est strictement obligatoire.',
        signedSuccessToast: 'Le contrat de travail a été signé avec succès et joint à votre candidature !',
      };

    case 'es':
      return {
        cardTitle: isSigned
          ? 'Contrato de tutor oficial firmado ✓'
          : 'Paso obligatorio: Leer y firmar el contrato oficial (6 páginas)',
        cardDesc: isSigned
          ? `${agreementNo} firmado por ${fullName} el ${signedDate}. CBE: ${cbeAccountNo} (${cbeAccountHolderName}).`
          : is60
          ? 'Debe leer las 6 páginas del contrato oficial y firmar para el Acuerdo 2 (60% anticipo) antes de enviar el comprobante de pago.'
          : 'Debe leer las 6 páginas del contrato oficial y firmar para el Acuerdo 1 (23% mensual) antes de enviar el comprobante de pago.',
        btnText: isSigned ? 'Ver contrato firmado' : 'Leer y firmar contrato (6 páginas)',
        bankTransferNoticeLabel: 'Transferir a Ador:',
        bankAccountText: 'Commercial Bank of Ethiopia (CBE): 1000164108035 (Ador Tutorial Center)',
        bankTransferHint: 'Adjunte la captura del comprobante de transferencia CBE a continuación.',
        paymentMethodLabel: 'Método de pago',
        txRefLabel: 'Referencia de transacción',
        txRefPlaceholder: 'ej. TXN98765',
        receiptScreenshotLabel: 'Captura de pantalla del comprobante de pago',
        receiptAttachedText: 'Captura del comprobante adjunta',
        changeImageText: 'Cambiar imagen',
        attachScreenshotText: 'Adjuntar comprobante de transferencia (CBE 1000164108035)',
        submitProofBtnText: 'Enviar comprobante de pago',
        agreementRequiredToast: 'Requisito obligatorio: ¡Debe leer y firmar el contrato oficial de 6 páginas antes de enviar el comprobante!',
        refRequiredToast: 'Por favor, ingrese el número de referencia de la transacción.',
        receiptRequiredToast: 'La captura del comprobante de transferencia CBE (1000164108035) es obligatoria.',
        signedSuccessToast: '¡El contrato de tutor ha sido firmado con éxito y adjuntado a su solicitud!',
      };

    case 'de':
      return {
        cardTitle: isSigned
          ? 'Offizieller Tutorvertrag unterzeichnet ✓'
          : 'Pflichtschritt: Offiziellen Tutorvertrag lesen und unterzeichnen (6 Seiten)',
        cardDesc: isSigned
          ? `${agreementNo} unterzeichnet von ${fullName} am ${signedDate}. CBE: ${cbeAccountNo} (${cbeAccountHolderName}).`
          : is60
          ? 'Sie müssen alle 6 Seiten des offiziellen Tutorvertrags lesen und für Vereinbarung 2 (60% Anzahlung) unterzeichnen, bevor Sie den Zahlungsbeleg einreichen.'
          : 'Sie müssen alle 6 Seiten des offiziellen Tutorvertrags lesen und für Vereinbarung 1 (23% monatlich) unterzeichnen, bevor Sie den Zahlungsbeleg einreichen.',
        btnText: isSigned ? 'Unterzeichneten Vertrag anzeigen' : 'Vertrag lesen & unterschreiben (6 Seiten)',
        bankTransferNoticeLabel: 'Überweisung an Ador:',
        bankAccountText: 'Commercial Bank of Ethiopia (CBE): 1000164108035 (Ador Tutorial Center)',
        bankTransferHint: 'Fügen Sie unten den Screenshot des CBE-Überweisungsbelegs an.',
        paymentMethodLabel: 'Zahlungsmethode',
        txRefLabel: 'Transaktionsreferenz',
        txRefPlaceholder: 'z.B. TXN98765',
        receiptScreenshotLabel: 'Screenshot des Zahlungsbelegs',
        receiptAttachedText: 'Zahlungsbeleg-Screenshot angehängt',
        changeImageText: 'Bild ändern',
        attachScreenshotText: 'CBE-Überweisungsbeleg anhängen (1000164108035)',
        submitProofBtnText: 'Zahlungsnachweis einreichen',
        agreementRequiredToast: 'Pflichtvoraussetzung: Sie müssen den 6-seitigen Tutorvertrag lesen und unterzeichnen, bevor Sie den Zahlungsnachweis einreichen!',
        refRequiredToast: 'Bitte geben Sie die Transaktionsreferenznummer an.',
        receiptRequiredToast: 'Der Überweisungsbeleg der CBE (1000164108035) ist zwingend erforderlich.',
        signedSuccessToast: 'Der Arbeitsvertrag wurde erfolgreich unterzeichnet und Ihrer Bewerbung beigefügt!',
      };

    case 'zh':
      return {
        cardTitle: isSigned
          ? '官方聘用合同已签署 ✓'
          : '必填步骤：阅读并签署官方聘用合同（共6页）',
        cardDesc: isSigned
          ? `${agreementNo} 由 ${fullName} 于 ${signedDate} 签署。商业银行 (CBE): ${cbeAccountNo} (${cbeAccountHolderName})。`
          : is60
          ? '在提交付款凭证之前，您必须阅读官方阿多辅导中心聘用合同的全部6页，并签署协议二（60%首付预付款）。'
          : '在提交付款凭证之前，您必须阅读官方阿多辅导中心聘用合同的全部6页，并签署协议一（23%按月分成）。',
        btnText: isSigned ? '查看已签署合同' : '阅读并签署合同（6页）',
        bankTransferNoticeLabel: '转账至阿多中心：',
        bankAccountText: '埃塞俄比亚商业银行 (CBE): 1000164108035 (Ador Tutorial Center)',
        bankTransferHint: '在下方附上官方CBE转账凭证截图。',
        paymentMethodLabel: '支付方式',
        txRefLabel: '交易参考号 (Transaction Ref)',
        txRefPlaceholder: '例如 TXN98765',
        receiptScreenshotLabel: '付款凭证截图',
        receiptAttachedText: '已成功附加付款凭证截图',
        changeImageText: '更换图片',
        attachScreenshotText: '附加转账收据截图 (CBE 1000164108035)',
        submitProofBtnText: '提交安置费付款凭证',
        agreementRequiredToast: '强制要求：在提交付款凭证之前，必须先选择60%或23%卡片并签署6页官方聘用合同！',
        refRequiredToast: '请提供银行转账的交易参考号。',
        receiptRequiredToast: '必须上传埃塞商业银行 (CBE 1000164108035) 转账收据截图。',
        signedSuccessToast: '导师聘用合同已成功签署并附加至您的申请中！',
      };

    case 'sw':
      return {
        cardTitle: isSigned
          ? 'Mkataba Rasmi wa Mwalimu Umesainiwa ✓'
          : 'Hatua ya Lazima: Soma na Utie Sahihi Mkataba Rasmi (Kurasa 6)',
        cardDesc: isSigned
          ? `${agreementNo} imesainiwa na ${fullName} mnamo ${signedDate}. CBE: ${cbeAccountNo} (${cbeAccountHolderName}).`
          : is60
          ? 'Lazima usome kurasa zote 6 za mkataba rasmi na utie saini kwa Mkataba 2 (60% Malipo ya Awali) kabla ya kuwasilisha uthibitisho wa malipo.'
          : 'Lazima usome kurasa zote 6 za mkataba rasmi na utie saini kwa Mkataba 1 (23% Kila Mwezi) kabla ya kuwasilisha uthibitisho wa malipo.',
        btnText: isSigned ? 'Tazama Mkataba Uliosainiwa' : 'Soma na Utie Sahihi Mkataba (Kurasa 6)',
        bankTransferNoticeLabel: 'Hamisha kwa Ador:',
        bankAccountText: 'Benki ya Biashara ya Ethiopia (CBE): 1000164108035 (Ador Tutorial Center)',
        bankTransferHint: 'Ambatisha picha ya risiti ya uhamisho ya CBE hapa chini.',
        paymentMethodLabel: 'Njia ya Malipo',
        txRefLabel: 'Nambari ya Kumbukumbu ya Muamala',
        txRefPlaceholder: 'mfano TXN98765',
        receiptScreenshotLabel: 'Picha ya Risiti ya Malipo',
        receiptAttachedText: 'Picha ya risiti ya malipo imeambatishwa',
        changeImageText: 'Badilisha Picha',
        attachScreenshotText: 'Ambatisha Risiti ya Uhamisho (CBE 1000164108035)',
        submitProofBtnText: 'Wasilisha Uthibitisho wa Malipo',
        agreementRequiredToast: 'Sharti la Lazima: Lazima usome na kusaini mkataba rasmi wa kurasa 6 kabla ya kuwasilisha malipo!',
        refRequiredToast: 'Tafadhali toa nambari ya kumbukumbu ya muamala.',
        receiptRequiredToast: 'Picha ya risiti ya benki ya CBE (1000164108035) ni ya lazima kabisa.',
        signedSuccessToast: 'Mkataba wa ajira ya mwalimu umesainiwa kwa mafanikio na kuambatishwa kwenye ombi lako!',
      };

    case 'en':
    default:
      const extraEn = `${telebirrPhone ? ` | Telebirr: ${telebirrPhone}` : ''}${abyssiniaAccount ? ` | Abyssinia: ${abyssiniaAccount}` : ''}`;
      return {
        cardTitle: isSigned
          ? 'Official Tutor Contract Signed ✓'
          : 'Mandatory Step: Read & Sign Tutor Contract Agreement (6 Pages)',
        cardDesc: isSigned
          ? `${agreementNo} signed by ${fullName} on ${signedDate}. CBE: ${cbeAccountNo} (${cbeAccountHolderName})${extraEn}.`
          : is60
          ? 'You must read all 6 pages of the official Ador Tutorial Center Tutor Contract Agreement and sign for Agreement 2 (60% Advance) before submitting payment proof.'
          : 'You must read all 6 pages of the official Ador Tutorial Center Tutor Contract Agreement and sign for Agreement 1 (23% Monthly) before submitting payment proof.',
        btnText: isSigned ? 'View Signed Contract' : 'Read & Sign Contract (6 Pages)',
        bankTransferNoticeLabel: 'Transfer to Ador:',
        bankAccountText: 'Commercial Bank of Ethiopia (CBE): 1000164108035 (Ador Tutorial Center)',
        bankTransferHint: 'Attach your official CBE transfer receipt screenshot below.',
        paymentMethodLabel: 'Payment Method',
        txRefLabel: 'Transaction Reference',
        txRefPlaceholder: 'e.g. TXN98765',
        receiptScreenshotLabel: 'Payment Receipt Screenshot',
        receiptAttachedText: 'Payment Receipt Screenshot Attached',
        changeImageText: 'Change Image',
        attachScreenshotText: 'Attach Transfer Receipt Screenshot (CBE 1000164108035)',
        submitProofBtnText: 'Submit Placement Payment Proof',
        agreementRequiredToast: 'Mandatory Requirement: You must read and sign the official 6-page Tutor Contract Agreement after choosing your 60% / 23% card before submitting payment proof!',
        refRequiredToast: 'Please provide the transaction reference number from your transfer.',
        receiptRequiredToast: 'Payment receipt screenshot is strictly mandatory. Please attach your bank transfer proof.',
        signedSuccessToast: 'Tutor Contract Agreement successfully signed and attached to your application!',
      };
  }
}

const modalExtras: Record<SupportedLanguage, {
  docAcademyBrand: string;
  docAcademyBrandSub: string;
  docWarningNotice: string;
  viewModePaginated: string;
  viewModeScroll: string;
  dualLangToggleDual: string;
  dualLangToggleClean: string;
  plan1Header: string;
  plan1ExampleLabel: string;
  plan1ExampleText: string;
  plan2Header: string;
  plan2ExampleLabel: string;
  plan2ExampleText: string;
  paymentNoticeBanner: string;
  navPrev: string;
  navNext: string;
  printContractBtn: string;
  downloadContractBtn: string;
  modalHeaderTitle: string;
  modalHeaderSubtitle: string;
  shareBannerText: string;
}> = {
  am: {
    docAcademyBrand: 'አዶር ቲዩቶሪያል ሴንተር (ADOR TUTORIAL CENTER)',
    docAcademyBrandSub: 'የቅጥር ስምምነት ሰነድ | TUTOR CONTRACT AGREEMENT',
    docWarningNotice: 'እባኮትን በ ጥንቃቄ ያንብቡ | PLEASE READ CAREFULLY',
    viewModePaginated: 'ገጽ በገጽ',
    viewModeScroll: 'ሙሉ 6 ገጽ',
    dualLangToggleDual: 'ሁለት ቋንቋ (Dual)',
    dualLangToggleClean: 'ነጠላ ቋንቋ (Clean)',
    plan1Header: '4.2 የታመነ የክፍያ ስምምነት 1',
    plan1ExampleLabel: 'ምሳሌ (Example):',
    plan1ExampleText: 'ስምምነት 3,000 ብር → ተቆራጭ 690 ብር (23%) → ክፍያ 2,310 ብር (77%)',
    plan2Header: '4.3 የታመነ የክፍያ ስምምነት 2',
    plan2ExampleLabel: 'ምሳሌ (Example):',
    plan2ExampleText: 'ስምምነት 3,000 ብር → ቅድሚያ 1,800 ብር (60%) → ቀጣይ ሙሉ 3,000 ብር',
    paymentNoticeBanner: '*ወርሃዊ ክፍያ ሁልጊዜ በኢትዮጵያ ንግድ ባንክ (CBE) ወሩ ካለቀ በኋላ ከ1-5 ቀናት ውስጥ የስራ ቀንና የተረጋገጠ አቴንዳንስ መሠረት በማድረግ ይፈጸማል፤ ያለ አቴንዳንስ ምንም ክፍያ አይፈጸምም*',
    navPrev: 'ቀዳሚ',
    navNext: 'ቀጣይ',
    printContractBtn: 'አትም',
    downloadContractBtn: 'አውርድ',
    modalHeaderTitle: 'የቅጥር ስምምነት ሰነድ | TUTOR CONTRACT AGREEMENT',
    modalHeaderSubtitle: 'አዶር ቲዩቶሪያል ሴንተር — ባለ 6 ገጽ የተሻሻለ ውል',
    shareBannerText: 'ለወዳጅ ዘመዶ ይሄን ድርጅት ያጋሩ | Share Ador Tutorial Center with friends & family',
  },
  om: {
    docAcademyBrand: 'WIIRTUU BARNOOTAA ADOOR (ADOR TUTORIAL CENTER)',
    docAcademyBrandSub: 'Waliigaltee Qacarrii Barsiisaa | TUTOR CONTRACT AGREEMENT',
    docWarningNotice: 'Maaloo Of Eeggannoodhaan Dubbisaa | Please read carefully',
    viewModePaginated: 'Fuulaan Fuulatti',
    viewModeScroll: 'Fuula 6 Guutuu',
    dualLangToggleDual: 'Afaan Lamaan',
    dualLangToggleClean: 'Afaan Filatame Qofa',
    plan1Header: '4.2 Waliigaltee Kafaltii Amanamaa 1',
    plan1ExampleLabel: 'Fakkeenya:',
    plan1ExampleText: 'Waliigaltee 3,000 ETB → Hir\'ifama 690 ETB (23%) → Mindaa 2,310 ETB (77%)',
    plan2Header: '4.3 Waliigaltee Kafaltii Amanamaa 2',
    plan2ExampleLabel: 'Fakkeenya:',
    plan2ExampleText: 'Waliigaltee 3,000 ETB → Dursanii 1,800 ETB (60%) → Ji\'oota Itti Aanan 3,000 ETB',
    paymentNoticeBanner: '*Kafaltiin yeroo hunda Baankii Daldala Itoophiyaatiin (CBE) ji\'i erga xumuramee guyyoota 1-5 keessatti waraqaa argamaa mirkanaa\'een raawwatama*',
    navPrev: 'Duraa',
    navNext: 'Itti Aanu',
    printContractBtn: 'Maxxansi',
    downloadContractBtn: 'Buufadhu',
    modalHeaderTitle: 'WALIIGALTEE QACARRII BARSIISAA (6 FUULA)',
    modalHeaderSubtitle: 'Wiirtuu Barnootaa Adoor — Waliigaltee Haaraa',
    shareBannerText: 'Wiirtuu Barnootaa Adoor maatiifi hiriyootaaf qoodaa',
  },
  ti: {
    docAcademyBrand: 'ኣዶር ቱቶርያል ሰንተር (ADOR TUTORIAL CENTER)',
    docAcademyBrandSub: 'ናይ ስራሕ ውዕል ሰነድ | TUTOR CONTRACT AGREEMENT',
    docWarningNotice: 'ብጥንቃቐ ይንበቡ | Please read carefully',
    viewModePaginated: 'ገጽ ብገጽ',
    viewModeScroll: 'ምሉእ 6 ገጽ',
    dualLangToggleDual: 'ክልተ ቋንቋ',
    dualLangToggleClean: 'ንጹር ቋንቋ',
    plan1Header: '4.2 ዝእመን ናይ ክፍሊት ስምምዕ 1',
    plan1ExampleLabel: 'ኣብነት:',
    plan1ExampleText: 'ስምምዕ 3,000 ብር → ቅነሳ 690 ብር (23%) → ዝኽፈል 2,310 ብር (77%)',
    plan2Header: '4.3 ዝእመን ናይ ክፍሊት ስምምዕ 2',
    plan2ExampleLabel: 'ኣብነት:',
    plan2ExampleText: 'ስምምዕ 3,000 ብር → ቅድመ ክፍሊት 1,800 ብር (60%) → ቀጻሊ ምሉእ 3,000 ብር',
    paymentNoticeBanner: '*ክፍሊት ወርሒ ምስ ተዛዘመ ኣብ ውሽጢ 1-5 መዓልታት ብCBE ዝፍጸም ኮይኑ ብዘይ ምርግጋጽ ኣቴንዳንስ ክፍሊት ኣይፍጸምን*',
    navPrev: 'ቀዳማይ',
    navNext: 'ዝቕጽል',
    printContractBtn: 'ሕተም',
    downloadContractBtn: 'ኣውርድ',
    modalHeaderTitle: 'ናይ ስራሕ ውዕል ሰነድ መምህር (6 ገጽ)',
    modalHeaderSubtitle: 'ኣዶር ቱቶርያል ሰንተር — እተሓደሰ ውዕል',
    shareBannerText: 'ነዚ ትካል ንፈተውትኹምን ስድራኹምን ኣካፍሉ',
  },
  so: {
    docAcademyBrand: 'ADOR TUTORIAL CENTER',
    docAcademyBrandSub: 'Heshiiska Qandaraaska Macallinka | የቅጥር ስምምነት ሰነድ',
    docWarningNotice: 'Fadlan Si Taxadir leh u Akhriso | Please read carefully',
    viewModePaginated: 'Bog-Bog',
    viewModeScroll: 'Dhammaan 6-da Bog',
    dualLangToggleDual: 'Labo Luqadood',
    dualLangToggleClean: 'Luqad Keliya',
    plan1Header: '4.2 Heshiiska Lacag-bixinta La Aaminsan yahay 1',
    plan1ExampleLabel: 'Tusaale:',
    plan1ExampleText: 'Heshiis 3,000 ETB → Goyn 690 ETB (23%) → Mushahar 2,310 ETB (77%)',
    plan2Header: '4.3 Heshiiska Lacag-bixinta La Aaminsan yahay 2',
    plan2ExampleLabel: 'Tusaale:',
    plan2ExampleText: 'Heshiis 3,000 ETB → Horemarin 1,800 ETB (60%) → Bilaha Xiga 3,000 ETB',
    paymentNoticeBanner: '*Lacag-bixinta waxaa mar kasta lagu bixiyaa CBE 1-5 maalmood gudahood dhammaadka bisha ka dib iyadoo la xaqiijiyay xaadiriska*',
    navPrev: 'Hore',
    navNext: 'Xiga',
    printContractBtn: 'Daabac',
    downloadContractBtn: 'Soo Degso',
    modalHeaderTitle: 'HESHIISKA QANDARAASKA MACALLINKA (6 BOG)',
    modalHeaderSubtitle: 'Ador Tutorial Center — Nuqulka La Cusboonaysiiyay',
    shareBannerText: 'La wadaag ururkan asxaabtaada iyo qoyskaaga',
  },
  ar: {
    docAcademyBrand: 'مركز أدور للدروس الخصوصية (ADOR TUTORIAL CENTER)',
    docAcademyBrandSub: 'عقد عمل المعلم | TUTOR CONTRACT AGREEMENT',
    docWarningNotice: 'يرجى القراءة بعناية | Please read carefully',
    viewModePaginated: 'صفحة بصفحة',
    viewModeScroll: 'كامل الصفحات (6)',
    dualLangToggleDual: 'عرض ثنائي اللغة',
    dualLangToggleClean: 'لغة واحدة',
    plan1Header: '4.2 اتفاقية الدفع الموثوقة 1',
    plan1ExampleLabel: 'مثال:',
    plan1ExampleText: 'الاتفاقية 3,000 بر ← استقطاع 690 بر (23%) ← صافي 2,310 بر (77%)',
    plan2Header: '4.3 اتفاقية الدفع الموثوقة 2',
    plan2ExampleLabel: 'مثال:',
    plan2ExampleText: 'الاتفاقية 3,000 بر ← دفعة مقدمة 1,800 بر (60%) ← الأشهر التالية 3,000 بر',
    paymentNoticeBanner: '*يتم الدفع عبر البنك التجاري الإثيوبي (CBE) خلال 1-5 أيام بعد نهاية الشهر ولا يُصرف أي مبلغ بدون التحقق من الحضور*',
    navPrev: 'السابق',
    navNext: 'التالي',
    printContractBtn: 'طباعة',
    downloadContractBtn: 'تحميل',
    modalHeaderTitle: 'عقد توظيف المعلم الرسمي (6 صفحات)',
    modalHeaderSubtitle: 'مركز أدور للدروس الخصوصية — النسخة المعدلة',
    shareBannerText: 'شارك مركز أدور للدروس الخصوصية مع أصدقائك وعائلتك',
  },
  fr: {
    docAcademyBrand: 'ADOR TUTORIAL CENTER',
    docAcademyBrandSub: 'Contrat de Tuteur | የቅጥር ስምምነት ሰነድ',
    docWarningNotice: 'Veuillez lire attentivement | Please read carefully',
    viewModePaginated: 'Page par page',
    viewModeScroll: 'Défilement complet (6 pages)',
    dualLangToggleDual: 'Bilingue',
    dualLangToggleClean: 'Vue claire',
    plan1Header: '4.2 Accord de Rémunération de Confiance 1',
    plan1ExampleLabel: 'Exemple :',
    plan1ExampleText: 'Accord 3 000 ETB → Déduction 690 ETB (23%) → Net 2 310 ETB (77%)',
    plan2Header: '4.3 Accord de Rémunération de Confiance 2',
    plan2ExampleLabel: 'Exemple :',
    plan2ExampleText: 'Accord 3 000 ETB → Avance 1 800 ETB (60%) → Mois suivants 3 000 ETB',
    paymentNoticeBanner: '*Paiement via Commercial Bank of Ethiopia (CBE) 1 à 5 jours après la fin du mois selon les présences vérifiées*',
    navPrev: 'Préc.',
    navNext: 'Suiv.',
    printContractBtn: 'Imprimer',
    downloadContractBtn: 'Télécharger',
    modalHeaderTitle: 'CONTRAT OFFICIEL DE TUTEUR (6 PAGES)',
    modalHeaderSubtitle: 'Ador Tutorial Center — Version révisée',
    shareBannerText: 'Partagez Ador Tutorial Center avec vos proches',
  },
  es: {
    docAcademyBrand: 'ADOR TUTORIAL CENTER',
    docAcademyBrandSub: 'Contrato de Tutor | የቅጥር ስምምነት ሰነድ',
    docWarningNotice: 'Por favor lea cuidadosamente | Please read carefully',
    viewModePaginated: 'Página por página',
    viewModeScroll: 'Desplazamiento completo (6 páginas)',
    dualLangToggleDual: 'Bilingüe',
    dualLangToggleClean: 'Vista limpia',
    plan1Header: '4.2 Acuerdo de Pago de Confianza 1',
    plan1ExampleLabel: 'Ejemplo:',
    plan1ExampleText: 'Acuerdo 3,000 ETB → Deducción 690 ETB (23%) → Neto 2,310 ETB (77%)',
    plan2Header: '4.3 Acuerdo de Pago de Confianza 2',
    plan2ExampleLabel: 'Ejemplo:',
    plan2ExampleText: 'Acuerdo 3,000 ETB → Anticipo 1,800 ETB (60%) → Meses siguientes 3,000 ETB',
    paymentNoticeBanner: '*Pago mediante Commercial Bank of Ethiopia (CBE) 1 a 5 días tras fin de mes con asistencia verificada*',
    navPrev: 'Ant.',
    navNext: 'Sig.',
    printContractBtn: 'Imprimir',
    downloadContractBtn: 'Descargar',
    modalHeaderTitle: 'CONTRATO OFICIAL DE TUTOR (6 PÁGINAS)',
    modalHeaderSubtitle: 'Ador Tutorial Center — Versión Revisada',
    shareBannerText: 'Comparta Ador Tutorial Center con familiares y amigos',
  },
  de: {
    docAcademyBrand: 'ADOR TUTORIAL CENTER',
    docAcademyBrandSub: 'Tutor-Arbeitsvertrag | የቅጥር ስምምነት ሰነድ',
    docWarningNotice: 'Bitte aufmerksam lesen | Please read carefully',
    viewModePaginated: 'Seite für Seite',
    viewModeScroll: 'Vollständige 6 Seiten',
    dualLangToggleDual: 'Zweisprachig',
    dualLangToggleClean: 'Einsprachig',
    plan1Header: '4.2 Vertrauens-Zahlungsvereinbarung 1',
    plan1ExampleLabel: 'Beispiel:',
    plan1ExampleText: 'Vereinbarung 3.000 ETB → Abzug 690 ETB (23%) → Netto 2.310 ETB (77%)',
    plan2Header: '4.3 Vertrauens-Zahlungsvereinbarung 2',
    plan2ExampleLabel: 'Beispiel:',
    plan2ExampleText: 'Vereinbarung 3.000 ETB → Vorschuss 1.800 ETB (60%) → Folgemonate 3.000 ETB',
    paymentNoticeBanner: '*Zahlung über Commercial Bank of Ethiopia (CBE) 1–5 Tage nach Monatsende gegen Anwesenheitsnachweis*',
    navPrev: 'Zurück',
    navNext: 'Weiter',
    printContractBtn: 'Drucken',
    downloadContractBtn: 'Herunterladen',
    modalHeaderTitle: 'OFFIZIELLER TUTORVERTRAG (6 SEITEN)',
    modalHeaderSubtitle: 'Ador Tutorial Center — Überarbeitete Fassung',
    shareBannerText: 'Teilen Sie Ador Tutorial Center mit Familie und Freunden',
  },
  zh: {
    docAcademyBrand: '阿多尔辅导中心 (ADOR TUTORIAL CENTER)',
    docAcademyBrandSub: '导师聘用合同 | TUTOR CONTRACT AGREEMENT',
    docWarningNotice: '请务必仔细阅读 | Please read carefully',
    viewModePaginated: '分页阅读',
    viewModeScroll: '完整 6 页滑动',
    dualLangToggleDual: '双语对照',
    dualLangToggleClean: '单语纯净',
    plan1Header: '4.2 诚信薪资结算协议 1',
    plan1ExampleLabel: '示例：',
    plan1ExampleText: '协议 3,000 ETB → 扣除 690 ETB (23%) → 实发 2,310 ETB (77%)',
    plan2Header: '4.3 诚信薪资结算协议 2',
    plan2ExampleLabel: '示例：',
    plan2ExampleText: '协议 3,000 ETB → 预付 1,800 ETB (60%) → 后续月份全额 3,000 ETB',
    paymentNoticeBanner: '*月度薪资在周期结束后 1-5 天内通过埃塞商业银行 (CBE) 发放，无考勤核验恕不发放*',
    navPrev: '上一页',
    navNext: '下一页',
    printContractBtn: '打印',
    downloadContractBtn: '下载',
    modalHeaderTitle: '官方导师聘用合同（共6页）',
    modalHeaderSubtitle: 'Ador Tutorial Center — 修订版聘用合同',
    shareBannerText: '欢迎将 Ador Tutorial Center 推荐给亲友',
  },
  sw: {
    docAcademyBrand: 'ADOR TUTORIAL CENTER',
    docAcademyBrandSub: 'Mkataba wa Ajira ya Mwalimu | የቅጥር ስምምነት ሰነድ',
    docWarningNotice: 'Tafadhali Soma kwa Uangalifu | Please read carefully',
    viewModePaginated: 'Ukurasa kwa Ukurasa',
    viewModeScroll: 'Kurasa Zote 6',
    dualLangToggleDual: 'Lugha Mbili',
    dualLangToggleClean: 'Lugha Safi',
    plan1Header: '4.2 Mkataba wa Malipo ya Kuaminika 1',
    plan1ExampleLabel: 'Mfano:',
    plan1ExampleText: 'Mkataba 3,000 ETB → Makato 690 ETB (23%) → Malipo Halisi 2,310 ETB (77%)',
    plan2Header: '4.3 Mkataba wa Malipo ya Kuaminika 2',
    plan2ExampleLabel: 'Mfano:',
    plan2ExampleText: 'Mkataba 3,000 ETB → Awali 1,800 ETB (60%) → Miezi Inayofuata 3,000 ETB',
    paymentNoticeBanner: '*Malipo hufanyika kupitia CBE ndani ya siku 1-5 baada ya mwisho wa mwezi kulingana na uthibitisho wa mahudhurio*',
    navPrev: 'Nyuma',
    navNext: 'Mbele',
    printContractBtn: 'Chapisha',
    downloadContractBtn: 'Pakua',
    modalHeaderTitle: 'MKATABA RASMI WA MWALIMU (KURASA 6)',
    modalHeaderSubtitle: 'Ador Tutorial Center — Toleo Lililorekebishwa',
    shareBannerText: 'Shiriki Ador Tutorial Center na familia na marafiki',
  },
  en: {
    docAcademyBrand: 'ADOR TUTORIAL CENTER',
    docAcademyBrandSub: 'TUTOR CONTRACT AGREEMENT | የቅጥር ስምምነት ሰነድ',
    docWarningNotice: 'Please read carefully | እባኮትን በ ጥንቃቄ ያንብቡ',
    viewModePaginated: 'Page-by-Page',
    viewModeScroll: 'Full Scroll (6 Pages)',
    dualLangToggleDual: 'Bilingual (EN / AM)',
    dualLangToggleClean: 'Single Language',
    plan1Header: '4.2 Trusted Payment Agreement 1',
    plan1ExampleLabel: 'Example:',
    plan1ExampleText: 'Agreement 3,000 ETB → 690 ETB deducted (23%) → 2,310 ETB paid (77%)',
    plan2Header: '4.3 Trusted Payment Agreement 2',
    plan2ExampleLabel: 'Example:',
    plan2ExampleText: 'Agreement 3,000 ETB → 1,800 ETB advance (60%) → 3,000 ETB full salary thereafter',
    paymentNoticeBanner: '*Payment is disbursed via CBE within 1–5 days after month end based on start date & attendance verification (No payment without verified attendance)*',
    navPrev: 'Prev',
    navNext: 'Next',
    printContractBtn: 'Print',
    downloadContractBtn: 'Download',
    modalHeaderTitle: 'TUTOR CONTRACT AGREEMENT (6 PAGES)',
    modalHeaderSubtitle: 'Ador Tutorial Center — Revised Official Contract',
    shareBannerText: 'Share this organization with your friends and family | ለወዳጅ ዘመዶ ይሄን ድርጅት ያጋሩ',
  },
};

export function getLocalizedAgreementModalTexts(lang: SupportedLanguage = 'en'): AgreementModalTexts {
  const extras = modalExtras[lang] || modalExtras.en;
  const getCore = () => {
    switch (lang) {
      case 'am':
        return {
          legalAgreementBadge: 'የቅጥር ስምምነት ሰነድ | TUTOR CONTRACT AGREEMENT',
          selectedLabel: 'የተመረጠው',
          agreement1Label: 'ስምምነት 1 (23% ወርሃዊ)',
          agreement2Label: 'ስምምነት 2 (60% ቅድመ ክፍያ)',
          docHeaderTitle: 'የቅጥር ስምምነት ሰነድ | TUTOR CONTRACT AGREEMENT',
          pageIndicator: (current: number, total: number) => `ገጽ ${current} ከ ${total}`,
          navPageLabel: (page: number) => `ገጽ ${page}`,
          sec2Title: '2. የሠራተኛ ግዴታዎች | EMPLOYEE OBLIGATIONS',
          sec3Title: '3. ስምምነት ስለማቋረጥ &ተመላሽ | TERMINATION & REFUNDING POLICY',
          sec4Title: '4. የክፍያ ስምምነት | PAYMENT POLICY',
          sec5Title: '5. ማሳሰቢያ | NOTICE',
          sec6Title: '6. ስምምነቱን ስለማሟላት | ACKNOWLEDGMENT & CONSENT FORM',
          signatureSectionTitle: '6.3 ፊርማዎች (SIGNATURES)',
          eachInfoRecent: '(እያንዳንዱ መረጃ ወቅታዊ መሆን አለበት)',
          signatureLabel: 'የሠራተኛ ፊርማ (Signature)',
          fieldFullName: 'የአስጠኚ / ሠራተኛ ሙሉ ስም (Tutor/Employee Full Name)',
          fieldPaymentAgreementNo: 'የክፍያ ስምምነት ቁጥር (Payment Agreement No.)',
          fieldEmail: 'ኢሜይል (Email)',
          fieldPhone: 'ስልክ ቁጥር (Phone)',
          fieldCbeAccountNo: 'የንግድ ባንክ (CBE) ሂሳብ ቁጥር',
          fieldCbeHolderName: 'የCBE ሂሳብ ባለቤት ስም',
          fieldDateOfSigning: 'ቀን (Date)',
          fieldTelebirrOptional: 'ቴሌብር ስልክ ቁጥር',
          fieldAbyssiniaOptional: 'አቢሲኒያ ባንክ ሂሳብ ቁጥር',
          optionalTag: '(አማራጭ)',
          modeDraw: 'ይሳሉ (Draw)',
          modeType: 'ይተይቡ (Type)',
          clearBtn: 'አጽዳ (Clear)',
          drawPlaceholder: 'ፊርማዎን በጣትዎ ወይም በኮምፒውተር አይጥ እዚህ ይሳሉ',
          typePlaceholder: 'ሙሉ ህጋዊ ስምዎን እንደ ፊርማ እዚህ ይተይቡ',
          typeNote: 'ህጋዊ ተቀባይነት ያለው የዲጂታል ፊርማ ለውልዎ ይዘጋጃል።',
          consentCheckbox: 'ከላይ የተጠቀሱትን ሁሉንም ሁኔታዎች (ገጽ 1 እስከ 6) አንብቤ ተረድቼ፣ ተስማምቼ ፊርማዬን አስቀምጣለሁ።',
          reviewPrompt: 'ሁሉንም 6 ገጾች ይገምግሙ፣ ከዚያ ለመፈረም ገጽ 6ን ያጠናቅቁ',
          goToSignPageBtn: 'ለመፈረም ወደ ገጽ 6 ይሂዱ',
          signedOnLabel: (dateStr: string) => `በቀን ${dateStr} ተፈርሟል`,
          closeBtn: 'ዝጋ',
          cancelBtn: 'ይቅር',
          submitSignBtn: 'የቅጥር ስምምነቱን ፈርመው ያጠናቁ',
          errorConsent: 'እባክዎ ሁሉንም 6 ገጾች አንብበው መስማማትዎን የሚያረጋግጠውን ሳጥን ምልክት ያድርጉ።',
          errorCbeAccount: 'እባክዎ ትክክለኛ የኢትዮጵያ ንግድ ባንክ (CBE) የሂሳብ ቁጥርዎን ያስገቡ።',
          errorCbeHolder: 'እባክዎ የCBE ባንክ ሂሳብ ባለቤቱን ስም ያስገቡ።',
          errorDrawSignature: 'እባክዎ ይፋዊ ዲጂታል ፊርማዎን በሳጥኑ ውስጥ ይሳሉ።',
          errorTypeSignature: 'እባክዎ ህጋዊ የፊርማ ስምዎን ይተይቡ።',
        };

      case 'om':
        return {
          legalAgreementBadge: 'WALIIGALTEE QACARRII BARSIISAA',
          selectedLabel: 'Filatame',
          agreement1Label: 'Waliigaltee 1 (Ji\'a Ji\'aan 23%)',
          agreement2Label: 'Waliigaltee 2 (Dursanii 60%)',
          docHeaderTitle: 'WALIIGALTEE QACARRII BARSIISAA',
          pageIndicator: (current: number, total: number) => `Fuula ${current} keessaa ${total}`,
          navPageLabel: (page: number) => `Fuula ${page}`,
          sec2Title: '2. DIRQAMMOOTA HOJJETAA',
          sec3Title: '3. SEERA WALII GALTEE KUTUU & DEEBISAA',
          sec4Title: '4. SEERA KAFFALTII',
          sec5Title: '5. BEEKSISA (NOTICE)',
          sec6Title: '6. UNKA MIRKANEESSUU FI WALIIGALTEE',
          signatureSectionTitle: '6.3 MALLATTOO (SIGNATURES)',
          eachInfoRecent: '(Odeeffannoon hundi haaraa ta\'uu qaba)',
          signatureLabel: 'Mallattoo Seera Qabeessa',
          fieldFullName: 'Maqaa Guutuu Barsiisaa / Hojjetaa',
          fieldPaymentAgreementNo: 'Lakkoofsa Waliigaltee Kaffaltii',
          fieldEmail: 'Iimeelii',
          fieldPhone: 'Lakkoofsa Bilbilaa',
          fieldCbeAccountNo: 'Lakkoofsa Herrega Baankii CBE',
          fieldCbeHolderName: 'Maqaa Abbaa Herrega CBE',
          fieldDateOfSigning: 'Guyyaa',
          fieldTelebirrOptional: 'Lakkoofsa Telebirr',
          fieldAbyssiniaOptional: 'Herrega Baankii Abyssinia',
          optionalTag: '(Dirqama Miti)',
          modeDraw: 'Fakkaasaa (Draw)',
          modeType: 'Barreessaa (Type)',
          clearBtn: 'Haqi (Clear)',
          drawPlaceholder: 'Mallattoo keessan qubaan ykn maawusiin asitti fakkaasaa',
          typePlaceholder: 'Maqaa keessan guutuu akka mallattootti barreessaa',
          typeNote: 'Mallattoon dijitaalaa seera qabeessi waliigaltee keessaniif ni tolfama.',
          consentCheckbox: 'Ulaagaalee armaan olii hunda (Fuula 1 hanga 6) dubbisee, hubadhee, walii galee mallatteesseera.',
          reviewPrompt: 'Fuula 6 hunda ilaalaatii, mallatteessuuf fuula 6 xumuraa',
          goToSignPageBtn: 'Mallatteessuuf Fuula 6 Dhaqi',
          signedOnLabel: (dateStr: string) => `Guyyaa ${dateStr} mallatteeffameera`,
          closeBtn: 'Cufi',
          cancelBtn: 'Dhiisi',
          submitSignBtn: 'Waliigaltee Qacarrii Mallatteessii Xumuri',
          errorConsent: 'Maaloo saanduqa fuula 6 dubbisuu fi itti amanuu agarsiisu mallatteessaa.',
          errorCbeAccount: 'Maaloo lakkoofsa herrega Baankii Daldala Itoophiyaa (CBE) sirrii galchaa.',
          errorCbeHolder: 'Maaloo maqaa abbaa herrega baankii CBE galchaa.',
          errorDrawSignature: 'Maaloo mallattoo keessan saanduqa keessatti fakkaasaa.',
          errorTypeSignature: 'Maaloo maqaa mallattoo keessan barreessaa.',
        };

      case 'ti':
        return {
          legalAgreementBadge: 'ወግዓዊ ናይ መምህር ስራሕ ውዕል',
          selectedLabel: 'እተመርጸ',
          agreement1Label: 'ውዕል 1 (23% ወርሓዊ)',
          agreement2Label: 'ውዕል 2 (60% ቅድመ ክፍሊት)',
          docHeaderTitle: 'ናይ ስራሕ ውዕል ሰነድ መምህር',
          pageIndicator: (current: number, total: number) => `ገጽ ${current} ካብ ${total}`,
          navPageLabel: (page: number) => `ገጽ ${page}`,
          sec2Title: '2. ናይ ሰራሕተኛ ግዴታታት',
          sec3Title: '3. ውዕል ምቁራጽን ተመላሽ ክፍሊትን',
          sec4Title: '4. ናይ ክፍሊት ስምምዕ',
          sec5Title: '5. መጠንቀቕታ (NOTICE)',
          sec6Title: '6. ስምምዕ ምርግጋጽን ፍቓድን',
          signatureSectionTitle: '6.3 ፊርማታት (SIGNATURES)',
          eachInfoRecent: '(ኩሉ ሓበሬታ እዋናዊ ክኸውን ኣለዎ)',
          signatureLabel: 'ወግዓዊ ፊርማ',
          fieldFullName: 'ምሉእ ስም መምህር / ሰራሕተኛ',
          fieldPaymentAgreementNo: 'ቁጽሪ ስምምዕ ክፍሊት',
          fieldEmail: 'ኢመይል',
          fieldPhone: 'ቁጽሪ ተሌፎን',
          fieldCbeAccountNo: 'ቁጽሪ ሕሳብ CBE',
          fieldCbeHolderName: 'ስም ዋና ሕሳብ CBE',
          fieldDateOfSigning: 'ዕለት',
          fieldTelebirrOptional: 'ቁጽሪ ቴሌብር',
          fieldAbyssiniaOptional: 'ሕሳብ ባንኪ ኣቢሲንያ',
          optionalTag: '(ኣማራጺ)',
          modeDraw: 'ሳኣል (Draw)',
          modeType: 'ጽሓፍ (Type)',
          clearBtn: 'ኣጽሪ (Clear)',
          drawPlaceholder: 'ፊርማኹም ብኣጻብዕትኹም ወይ ብማውስ ኣብዚ ስኣሉ',
          typePlaceholder: 'ምሉእ ሕጋዊ ስምኩም ከም ፊርማ ኣብዚ ጽሓፉ',
          typeNote: 'ሕጋዊ ተፈላጥነት ዘለዎ ዲጂታል ፊርማ ንውዕልኩም ክዳሎ እዩ።',
          consentCheckbox: 'ንኹሉ ላዕሊ እተጠቕሰ ረቛሒታት (ገጽ 1 ክሳብ 6) ኣንቢበ፣ ተረዲአ፣ ተሰማሚዐ ፈሪመ ኣለኹ።',
          reviewPrompt: 'ንኹሉ 6 ገጻት ርኣዩ፡ ድሕሪኡ ንምፍራም ገጽ 6 ኣማልኡ',
          goToSignPageBtn: 'ንምፍራም ናብ ገጽ 6 ኪድ',
          signedOnLabel: (dateStr: string) => `ኣብ ዕለት ${dateStr} ተፈሪሙ`,
          closeBtn: 'ዕጾ',
          cancelBtn: 'ይትረፍ',
          submitSignBtn: 'ናይ ስራሕ ውዕል ፈሪምካ ኣጽድቕ',
          errorConsent: 'በጃኹም ኩሉ 6 ገጻት ምንባብኩም ዘረጋግጽ ሳጹን ምልክት ግበሩሉ።',
          errorCbeAccount: 'ትክክለኛ ናይ ንግዲ ባንኪ ኢትዮጵያ (CBE) ሕሳብ ቁጽሪ ኣእትዉ።',
          errorCbeHolder: 'ናይ CBE ባንኪ ሕሳብ ዋና ስም ኣእትዉ።',
          errorDrawSignature: 'በጃኹም ኣብቲ ሳጹን ወግዓዊ ፊርማኹም ስኣሉ።',
          errorTypeSignature: 'በጃኹም ሕጋዊ ናይ ፊርማ ስምኩም ጽሓፉ።',
        };

      case 'so':
        return {
          legalAgreementBadge: 'HESHIISKA QANDARAASKA MACALLINKA',
          selectedLabel: 'La doortay',
          agreement1Label: 'Heshiiska 1 (23% Bishii)',
          agreement2Label: 'Heshiiska 2 (60% Horemarin)',
          docHeaderTitle: 'HESHIISKA QANDARAASKA MACALLINKA',
          pageIndicator: (current: number, total: number) => `Bogga ${current} ee ${total}`,
          navPageLabel: (page: number) => `Bogga ${page}`,
          sec2Title: '2. WAAJIBAADKA SHAQAALAHA',
          sec3Title: '3. SIYAASADDA JOOJINTA & LACAG-CELINTA',
          sec4Title: '4. SIYAASADDA LACAG-BIXINTA',
          sec5Title: '5. OGAYSIIS (NOTICE)',
          sec6Title: '6. FOOMKA QIRASHADA & OGOLAANSHAHA',
          signatureSectionTitle: '6.3 SAXIIXYADA (SIGNATURES)',
          eachInfoRecent: '(Macluumaad kasta waa inuu ahaadaa mid cusub)',
          signatureLabel: 'Saxiixa Rasmiga ah',
          fieldFullName: 'Magaca Buuxa ee Macallinka',
          fieldPaymentAgreementNo: 'Lambarka Heshiiska Lacag-bixinta',
          fieldEmail: 'Iimaylka',
          fieldPhone: 'Taleefanka',
          fieldCbeAccountNo: 'Lambarka Koontada CBE',
          fieldCbeHolderName: 'Magaca Mulkiilaha Koontada CBE',
          fieldDateOfSigning: 'Taariikhda',
          fieldTelebirrOptional: 'Lambarka Telebirr',
          fieldAbyssiniaOptional: 'Koontada Bank of Abyssinia',
          optionalTag: '(Ikhtiyaari)',
          modeDraw: 'Sawir (Draw)',
          modeType: 'Qor (Type)',
          clearBtn: 'Tirtir (Clear)',
          drawPlaceholder: 'Ku sawir saxiixaaga fartaada ama jiirka halkan',
          typePlaceholder: 'Ku qor magacaaga buuxa ee sharciga ah sida saxiix',
          typeNote: 'Saxiix dhijitaal ah oo sharci ahaan ansax ah ayaa loo samayn doonaa qandaraaskaaga.',
          consentCheckbox: 'Waxaan xaqiijinayaa inaan akhriyey dhammaan 6-da bog, fahmay, oo aan oggolaaday dhammaan qodobbada heshiiska.',
          reviewPrompt: 'Dib u eeg dhammaan 6-da bog, kadibna buuxi Bogga 6 si aad u saxiixdo',
          goToSignPageBtn: 'Tag Bogga 6 si aad u Saxiixdo',
          signedOnLabel: (dateStr: string) => `Waxaa la saxiixay ${dateStr}`,
          closeBtn: 'Xidh',
          cancelBtn: 'Jooji',
          submitSignBtn: 'Saxiix oo Dhameystir Heshiiska',
          errorConsent: 'Fadlan sax sanduuqa qirashada ee xaqiijinaya inaad akhriday 6-da bog.',
          errorCbeAccount: 'Fadlan geli lambarka koontada saxda ah ee Bangiga Ganacsiga Itoobiya (CBE).',
          errorCbeHolder: 'Fadlan geli magaca mulkiilaha koontada CBE.',
          errorDrawSignature: 'Fadlan ku sawir saxiixaaga dhijitaalka ah sanduuqa dhexdiisa.',
          errorTypeSignature: 'Fadlan ku qor magacaaga saxiixa sharciga ah.',
        };

      case 'ar':
        return {
          legalAgreementBadge: 'عقد توظيف المعلم الرسمي',
          selectedLabel: 'المحدد',
          agreement1Label: 'الاتفاقية 1 (23% شهرياً)',
          agreement2Label: 'الاتفاقية 2 (60% دفعة مقدمة)',
          docHeaderTitle: 'عقد عمل المعلم الخصوصي',
          pageIndicator: (current: number, total: number) => `الصفحة ${current} من ${total}`,
          navPageLabel: (page: number) => `صفحة ${page}`,
          sec2Title: '2. التزامات الموظف',
          sec3Title: '3. سياسة إنهاء العقد والاسترداد',
          sec4Title: '4. سياسة الدفع والمكافآت',
          sec5Title: '5. تنبيه هام (NOTICE)',
          sec6Title: '6. نموذج الإقرار والموافقة',
          signatureSectionTitle: '6.3 التوقيعات (SIGNATURES)',
          eachInfoRecent: '(يجب أن تكون جميع البيانات حديثة)',
          signatureLabel: 'التوقيع الرسمي',
          fieldFullName: 'الاسم الكامل للمعلم / الموظف',
          fieldPaymentAgreementNo: 'رقم اتفاقية الدفع',
          fieldEmail: 'البريد الإلكتروني',
          fieldPhone: 'رقم الهاتف',
          fieldCbeAccountNo: 'رقم حساب CBE',
          fieldCbeHolderName: 'اسم صاحب حساب CBE',
          fieldDateOfSigning: 'التاريخ',
          fieldTelebirrOptional: 'رقم هاتف Telebirr',
          fieldAbyssiniaOptional: 'رقم حساب بنك أبيسينيا',
          optionalTag: '(اختياري)',
          modeDraw: 'رسم (Draw)',
          modeType: 'كتابة (Type)',
          clearBtn: 'مسح (Clear)',
          drawPlaceholder: 'ارسم توقيعك بإصبعك أو بالفأرة هنا',
          typePlaceholder: 'اكتب اسمك القانوني الكامل كتوقيع',
          typeNote: 'سيتم إنشاء تمثيل رقمي معتمد قانونياً لعقدك.',
          consentCheckbox: 'أؤكد بموجب هذا أنني قرأت جميع الصفحات الست وفهمت ووافقت على كافة التزامات العمل والدفع.',
          reviewPrompt: 'راجع جميع الصفحات الست ثم أكمل الصفحة 6 للتوقيع',
          goToSignPageBtn: 'الانتقال إلى الصفحة 6 للتوقيع',
          signedOnLabel: (dateStr: string) => `تم التوقيع بتاريخ ${dateStr}`,
          closeBtn: 'إغلاق',
          cancelBtn: 'إلغاء',
          submitSignBtn: 'توقيع وإتمام اتفاقية التوظيف',
          errorConsent: 'يرجى تحديد مربع الإقرار الذي يفيد بأنك قرأت جميع الصفحات الست ووافقت عليها.',
          errorCbeAccount: 'يرجى إدخال رقم حساب البنك التجاري الإثيوبي (CBE) الصالح.',
          errorCbeHolder: 'يرجى إدخال اسم صاحب حساب CBE.',
          errorDrawSignature: 'يرجى رسم توقيعك الرقمي في المربع.',
          errorTypeSignature: 'يرجى كتابة اسمك القانوني للتوقيع.',
        };

      case 'fr':
        return {
          legalAgreementBadge: 'CONTRAT OFFICIEL DE TUTEUR',
          selectedLabel: 'Sélectionné',
          agreement1Label: 'Accord 1 (23% Mensuel)',
          agreement2Label: 'Accord 2 (60% Avance)',
          docHeaderTitle: 'CONTRAT DE TRAVAIL DES TUTEURS',
          pageIndicator: (current: number, total: number) => `Page ${current} sur ${total}`,
          navPageLabel: (page: number) => `Page ${page}`,
          sec2Title: '2. OBLIGATIONS DE L\'EMPLOYÉ',
          sec3Title: '3. POLITIQUE DE RÉSILIATION & REMBOURSEMENT',
          sec4Title: '4. POLITIQUE DE RÉMUNÉRATION',
          sec5Title: '5. AVIS IMPORTANT (NOTICE)',
          sec6Title: '6. FORMULAIRE D\'ENGAGEMENT & CONSENTEMENT',
          signatureSectionTitle: '6.3 SIGNATURES',
          eachInfoRecent: '(Chaque information doit être récente)',
          signatureLabel: 'Signature Officielle',
          fieldFullName: 'Nom complet du tuteur / employé',
          fieldPaymentAgreementNo: 'N° d\'accord de paiement',
          fieldEmail: 'E-mail',
          fieldPhone: 'Téléphone',
          fieldCbeAccountNo: 'N° de compte CBE',
          fieldCbeHolderName: 'Nom du titulaire du compte CBE',
          fieldDateOfSigning: 'Date',
          fieldTelebirrOptional: 'N° Telebirr',
          fieldAbyssiniaOptional: 'N° compte Bank of Abyssinia',
          optionalTag: '(Optionnel)',
          modeDraw: 'Dessiner (Draw)',
          modeType: 'Taper (Type)',
          clearBtn: 'Effacer (Clear)',
          drawPlaceholder: 'Dessinez votre signature avec votre doigt ou la souris ici',
          typePlaceholder: 'Tapez votre nom légal complet comme signature',
          typeNote: 'Une représentation scripturale numérique légalement valide sera générée pour votre contrat.',
          consentCheckbox: 'Je confirme avoir lu les 6 pages, tout compris et accepter toutes les obligations d\'emploi et de rémunération.',
          reviewPrompt: 'Consultez les 6 pages, puis complétez la page 6 pour signer',
          goToSignPageBtn: 'Aller à la page 6 pour signer',
          signedOnLabel: (dateStr: string) => `Signé le ${dateStr}`,
          closeBtn: 'Fermer',
          cancelBtn: 'Annuler',
          submitSignBtn: 'Signer & Valider le Contrat',
          errorConsent: 'Veuillez cocher la case confirmant que vous avez lu les 6 pages et accepté toutes les conditions.',
          errorCbeAccount: 'Veuillez fournir un numéro de compte Commercial Bank of Ethiopia (CBE) valide.',
          errorCbeHolder: 'Veuillez indiquer le nom du titulaire du compte CBE.',
          errorDrawSignature: 'Veuillez dessiner votre signature numérique dans la boîte.',
          errorTypeSignature: 'Veuillez taper votre nom légal pour la signature.',
        };

      case 'es':
        return {
          legalAgreementBadge: 'CONTRATO OFICIAL DE TUTOR',
          selectedLabel: 'Seleccionado',
          agreement1Label: 'Acuerdo 1 (23% Mensual)',
          agreement2Label: 'Acuerdo 2 (60% Anticipo)',
          docHeaderTitle: 'CONTRATO DE EMPLEO DE TUTOR',
          pageIndicator: (current: number, total: number) => `Página ${current} de ${total}`,
          navPageLabel: (page: number) => `Página ${page}`,
          sec2Title: '2. OBLIGACIONES DEL EMPLEADO',
          sec3Title: '3. POLÍTICA DE RESCISIÓN Y REEMBOLSO',
          sec4Title: '4. POLÍTICA DE PAGO',
          sec5Title: '5. AVISO IMPORTANTE (NOTICE)',
          sec6Title: '6. FORMULARIO DE RECONOCIMIENTO Y CONSENTIMIENTO',
          signatureSectionTitle: '6.3 FIRMAS',
          eachInfoRecent: '(Cada dato debe ser reciente)',
          signatureLabel: 'Firma Oficial',
          fieldFullName: 'Nombre completo del tutor / empleado',
          fieldPaymentAgreementNo: 'N.º de acuerdo de pago',
          fieldEmail: 'Correo electrónico',
          fieldPhone: 'Teléfono',
          fieldCbeAccountNo: 'N.º de cuenta CBE',
          fieldCbeHolderName: 'Nombre del titular de cuenta CBE',
          fieldDateOfSigning: 'Fecha',
          fieldTelebirrOptional: 'Teléfono Telebirr',
          fieldAbyssiniaOptional: 'N.º cuenta Bank of Abyssinia',
          optionalTag: '(Opcional)',
          modeDraw: 'Dibujar (Draw)',
          modeType: 'Escribir (Type)',
          clearBtn: 'Borrar (Clear)',
          drawPlaceholder: 'Dibuje su firma con el dedo o el ratón aquí',
          typePlaceholder: 'Escriba su nombre legal completo como firma',
          typeNote: 'Se generará una representación digital legalmente vinculante para su contrato.',
          consentCheckbox: 'Confirmo haber leído las 6 páginas, comprender plenamente y aceptar todas las obligaciones de empleo y pago.',
          reviewPrompt: 'Revise las 6 páginas y complete la página 6 para firmar',
          goToSignPageBtn: 'Ir a la página 6 para firmar',
          signedOnLabel: (dateStr: string) => `Firmado el ${dateStr}`,
          closeBtn: 'Cerrar',
          cancelBtn: 'Cancelar',
          submitSignBtn: 'Firmar y Completar Contrato',
          errorConsent: 'Marque la casilla indicando que ha leído las 6 páginas y aceptado todos los términos.',
          errorCbeAccount: 'Proporcione su número de cuenta de Commercial Bank of Ethiopia (CBE) válido.',
          errorCbeHolder: 'Proporcione el nombre del titular de la cuenta CBE.',
          errorDrawSignature: 'Por favor dibuje su firma digital en el cuadro.',
          errorTypeSignature: 'Por favor escriba su nombre legal de firma.',
        };

      case 'de':
        return {
          legalAgreementBadge: 'OFFIZIELLER TUTORVERTRAG',
          selectedLabel: 'Ausgewählt',
          agreement1Label: 'Vereinbarung 1 (23% Monatlich)',
          agreement2Label: 'Vereinbarung 2 (60% Anzahlung)',
          docHeaderTitle: 'ARBEITSVERTRAG FÜR LEHRKRÄFTE',
          pageIndicator: (current: number, total: number) => `Seite ${current} von ${total}`,
          navPageLabel: (page: number) => `Seite ${page}`,
          sec2Title: '2. PFLICHTEN DES ARBEITNEHMERS',
          sec3Title: '3. KÜNDIGUNGS- & RÜCKERSTATTUNGSRICHTLINIE',
          sec4Title: '4. ZAHLUNGSRICHTLINIE',
          sec5Title: '5. WICHTIGE HINWEISE (NOTICE)',
          sec6Title: '6. BESTÄTIGUNGS- & EINVERSTÄNDNISFORMULAR',
          signatureSectionTitle: '6.3 UNTERSCHRIFTEN',
          eachInfoRecent: '(Alle Angaben müssen aktuell sein)',
          signatureLabel: 'Offizielle Unterschrift',
          fieldFullName: 'Vollständiger Name (Tutor / Arbeitnehmer)',
          fieldPaymentAgreementNo: 'Zahlungsvereinbarungs-Nr.',
          fieldEmail: 'E-Mail',
          fieldPhone: 'Telefon',
          fieldCbeAccountNo: 'CBE-Kontonummer',
          fieldCbeHolderName: 'Name des CBE-Kontoinhabers',
          fieldDateOfSigning: 'Datum',
          fieldTelebirrOptional: 'Telebirr-Nummer',
          fieldAbyssiniaOptional: 'Bank of Abyssinia Konto-Nr.',
          optionalTag: '(Optional)',
          modeDraw: 'Zeichnen (Draw)',
          modeType: 'Tippen (Type)',
          clearBtn: 'Löschen (Clear)',
          drawPlaceholder: 'Zeichnen Sie Ihre Unterschrift hier mit Finger oder Maus',
          typePlaceholder: 'Geben Sie Ihren vollständigen Namen als Unterschrift ein',
          typeNote: 'Für Ihren Vertrag wird eine rechtlich bindende digitale Skriptdarstellung generiert.',
          consentCheckbox: 'Ich bestätige, dass ich alle 6 Seiten gelesen, verstanden und allen Verpflichtungen zugestimmt habe.',
          reviewPrompt: 'Prüfen Sie alle 6 Seiten und füllen Sie Seite 6 zur Unterschrift aus',
          goToSignPageBtn: 'Zur Unterschrift auf Seite 6',
          signedOnLabel: (dateStr: string) => `Unterzeichnet am ${dateStr}`,
          closeBtn: 'Schließen',
          cancelBtn: 'Abbrechen',
          submitSignBtn: 'Arbeitsvertrag unterschreiben & abschließen',
          errorConsent: 'Bitte bestätigen Sie das Kontrollkästchen für die Annahme aller 6 Seiten.',
          errorCbeAccount: 'Bitte geben Sie Ihre gültige CBE-Kontonummer an.',
          errorCbeHolder: 'Bitte geben Sie den Namen des CBE-Kontoinhabers an.',
          errorDrawSignature: 'Bitte zeichnen Sie Ihre Unterschrift in das vorgesehene Feld.',
          errorTypeSignature: 'Bitte geben Sie Ihren Namen als Unterschrift ein.',
        };

      case 'zh':
        return {
          legalAgreementBadge: '官方导师聘用合同',
          selectedLabel: '已选协议',
          agreement1Label: '协议一（23% 按月分成）',
          agreement2Label: '协议二（60% 首付预付款）',
          docHeaderTitle: '导师聘用合同',
          pageIndicator: (current: number, total: number) => `第 ${current} 页，共 ${total} 页`,
          navPageLabel: (page: number) => `第 ${page} 页`,
          sec2Title: '2. 员工义务与职责',
          sec3Title: '3. 合同终止与退款政策',
          sec4Title: '4. 薪酬与支付政策',
          sec5Title: '5. 重要须知 (NOTICE)',
          sec6Title: '6. 确认与同意书',
          signatureSectionTitle: '6.3 签署栏 (SIGNATURES)',
          eachInfoRecent: '（所有信息须为最新有效信息）',
          signatureLabel: '员工签名',
          fieldFullName: '教师 / 员工全名',
          fieldPaymentAgreementNo: '付款协议编号',
          fieldEmail: '电子邮箱',
          fieldPhone: '电话号码',
          fieldCbeAccountNo: 'CBE 银行账号',
          fieldCbeHolderName: 'CBE 账户持有人姓名',
          fieldDateOfSigning: '签署日期',
          fieldTelebirrOptional: 'Telebirr 手机号',
          fieldAbyssiniaOptional: '阿比西尼亚银行账号',
          optionalTag: '（选填）',
          modeDraw: '手写签名 (Draw)',
          modeType: '键入姓名 (Type)',
          clearBtn: '清除重绘 (Clear)',
          drawPlaceholder: '在此处用手指或鼠标绘制您的签名',
          typePlaceholder: '键入您的法定全名作为电子签名',
          typeNote: '系统将为您的合同生成具有法律效力的正规手写字体数字化签名。',
          consentCheckbox: '我特此确认已通读全部 6 页合同，完全理解并同意所有聘用职责、退款规则及支付条款。',
          reviewPrompt: '请审阅全部 6 页合同，并在第 6 页完成签署',
          goToSignPageBtn: '前往第 6 页签署',
          signedOnLabel: (dateStr: string) => `于 ${dateStr} 签署完成`,
          closeBtn: '关闭',
          cancelBtn: '取消',
          submitSignBtn: '签署并完成聘用合同',
          errorConsent: '请勾选确认框，表明您已阅读并同意全部 6 页条款。',
          errorCbeAccount: '请输入有效的埃塞俄比亚商业银行 (CBE) 账号。',
          errorCbeHolder: '请输入商业银行开户人姓名。',
          errorDrawSignature: '请在签名框中手写绘制您的官方数字签名。',
          errorTypeSignature: '请输入您的法定姓名作为签名。',
        };

      case 'sw':
        return {
          legalAgreementBadge: 'MKATABA RASMI WA MWALIMU',
          selectedLabel: 'Iliyochaguliwa',
          agreement1Label: 'Mkataba 1 (23% Kila Mwezi)',
          agreement2Label: 'Mkataba 2 (60% Awali)',
          docHeaderTitle: 'MKATABA WA AJIRA YA MWALIMU',
          pageIndicator: (current: number, total: number) => `Ukurasa wa ${current} kati ya ${total}`,
          navPageLabel: (page: number) => `Ukurasa ${page}`,
          sec2Title: '2. WAJIBU WA MWAJIRIWA',
          sec3Title: '3. SERA YA KUSITISHA MKATABA NA MAREJESHO',
          sec4Title: '4. SERA YA MALIPO',
          sec5Title: '5. ILANI MUHIMU (NOTICE)',
          sec6Title: '6. FOMU YA KUKIRI NA IDHINI',
          signatureSectionTitle: '6.3 SAHIHI (SIGNATURES)',
          eachInfoRecent: '(Kila taarifa lazima iwe ya hivi karibuni)',
          signatureLabel: 'Sahihi Rasmi',
          fieldFullName: 'Jina Kamili la Mwalimu / Mwajiriwa',
          fieldPaymentAgreementNo: 'Nambari ya Mkataba wa Malipo',
          fieldEmail: 'Barua pepe',
          fieldPhone: 'Simu',
          fieldCbeAccountNo: 'Nambari ya Akaunti ya CBE',
          fieldCbeHolderName: 'Jina la Mmiliki wa Akaunti ya CBE',
          fieldDateOfSigning: 'Tarehe',
          fieldTelebirrOptional: 'Nambari ya Telebirr',
          fieldAbyssiniaOptional: 'Nambari ya Akaunti ya Bank of Abyssinia',
          optionalTag: '(Hiari)',
          modeDraw: 'Chora (Draw)',
          modeType: 'Chapa (Type)',
          clearBtn: 'Futa (Clear)',
          drawPlaceholder: 'Chora sahihi yako kwa kidole au kipanya hapa',
          typePlaceholder: 'Andika jina lako kamili la kisheria kama sahihi',
          typeNote: 'Uwakilishi halali wa kidijitali utatengenezwa kwa ajili ya mkataba wako.',
          consentCheckbox: 'Nathibitisha kuwa nimesoma kurasa zote 6, kuelewa na kukubali masharti yote ya ajira na malipo.',
          reviewPrompt: 'Kagua kurasa zote 6, kisha kamilisha Ukurasa wa 6 ili kusaini',
          goToSignPageBtn: 'Nenda Ukurasa wa 6 Kusaini',
          signedOnLabel: (dateStr: string) => `Imesainiwa tarehe ${dateStr}`,
          closeBtn: 'Funga',
          cancelBtn: 'Ghairi',
          submitSignBtn: 'Saini & Kamilisha Mkataba',
          errorConsent: 'Tafadhali weka alama kwenye kisanduku cha kukiri kwamba umesoma kurasa zote 6.',
          errorCbeAccount: 'Tafadhali weka nambari halali ya akaunti ya Commercial Bank of Ethiopia (CBE).',
          errorCbeHolder: 'Tafadhali weka jina la mmiliki wa akaunti ya CBE.',
          errorDrawSignature: 'Tafadhali chora sahihi yako rasmi ya kidijitali kwenye sanduku.',
          errorTypeSignature: 'Tafadhali chapa jina lako la kisheria kama sahihi.',
        };

      case 'en':
      default:
        return {
          legalAgreementBadge: 'የቅጥር ስምምነት ሰነድ | TUTOR CONTRACT AGREEMENT',
          selectedLabel: 'Selected',
          agreement1Label: 'Agreement 1 (23% Monthly)',
          agreement2Label: 'Agreement 2 (60% Advance)',
          docHeaderTitle: 'TUTOR CONTRACT AGREEMENT | የቅጥር ስምምነት ሰነድ',
          pageIndicator: (current: number, total: number) => `Page ${current} of ${total}`,
          navPageLabel: (page: number) => `Page ${page}`,
          sec2Title: '2. EMPLOYEE OBLIGATIONS | የሠራተኛ ግዴታዎች',
          sec3Title: '3. TERMINATION & REFUNDING POLICY | ስምምነት ስለማቋረጥ &ተመላሽ',
          sec4Title: '4. PAYMENT POLICY | የክፍያ ስምምነት',
          sec5Title: '5. NOTICE | ማሳሰቢያ',
          sec6Title: '6. ACKNOWLEDGMENT & CONSENT FORM | ስምምነቱን ስለማሟላት',
          signatureSectionTitle: '6.3 SIGNATURES',
          eachInfoRecent: '(Each Information must be Recent)',
          signatureLabel: 'Signature',
          fieldFullName: 'Tutor/Employee Full Name',
          fieldPaymentAgreementNo: 'Payment Agreement No.',
          fieldEmail: 'Email',
          fieldPhone: 'Phone',
          fieldCbeAccountNo: 'CBE Account No.',
          fieldCbeHolderName: 'CBE Account holder name',
          fieldDateOfSigning: 'Date',
          fieldTelebirrOptional: 'Telebirr Mobile Number',
          fieldAbyssiniaOptional: 'Bank of Abyssinia Account No.',
          optionalTag: '(Optional)',
          modeDraw: 'Draw',
          modeType: 'Type',
          clearBtn: 'Clear',
          drawPlaceholder: 'Draw your signature with finger or mouse here',
          typePlaceholder: 'Type your full legal name as signature',
          typeNote: 'A legally binding digital script representation will be generated for your contract.',
          consentCheckbox: 'I hereby confirm that I have read all 6 pages (Pages 1 of 6 through 6 of 6), fully understand, and consent to all obligations, termination/refund rules, payment policies, and notices.',
          reviewPrompt: 'Review all 6 pages, then complete Page 6 to sign',
          goToSignPageBtn: 'Go to Page 6 to Sign',
          signedOnLabel: (dateStr: string) => `Signed on ${dateStr}`,
          closeBtn: 'Close',
          cancelBtn: 'Cancel',
          submitSignBtn: 'Sign & Complete Tutor Contract',
          errorConsent: 'Please check the acknowledgment box stating you have read all 6 pages and agreed to all terms.',
          errorCbeAccount: 'Please provide your valid Commercial Bank of Ethiopia (CBE) account number.',
          errorCbeHolder: 'Please provide the CBE account holder name.',
          errorDrawSignature: 'Please draw your official digital signature in the box.',
          errorTypeSignature: 'Please type your legal signature name.',
        };
    }
  };

  return {
    ...extras,
    ...getCore(),
  };
}

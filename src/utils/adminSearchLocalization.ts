import type { SupportedLanguage } from '../types';

export interface AdminSearchTranslations {
  parentSearchPlaceholder: string;
  tutorSearchPlaceholder: string;
  clearSearch: string;
  noMatchingParentsTitle: string;
  noMatchingParentsDesc: string;
  noMatchingTutorsTitle: string;
  noMatchingTutorsDesc: string;
  showingLabel: string;
  ofLabel: string;
  matchesLabel: string;
}

const DEFAULT_EN: AdminSearchTranslations = {
  parentSearchPlaceholder: 'Search by name, department, email, ID, degree, or university...',
  tutorSearchPlaceholder: 'Search by name, department, email, ID, degree, or university...',
  clearSearch: 'Clear search',
  noMatchingParentsTitle: 'No matching parents found',
  noMatchingParentsDesc: 'Try searching by another name, department, email, ID, degree, or university.',
  noMatchingTutorsTitle: 'No matching tutors found',
  noMatchingTutorsDesc: 'Try searching by another name, department, email, ID, degree, or university.',
  showingLabel: 'Showing',
  ofLabel: 'of',
  matchesLabel: 'matches',
};

const ADMIN_SEARCH_TRANSLATIONS: Record<SupportedLanguage, AdminSearchTranslations> = {
  en: DEFAULT_EN,
  am: {
    parentSearchPlaceholder: 'በስም፣ ክፍል፣ ኢሜይል፣ መታወቂያ፣ ዲግሪ ወይም ዩኒቨርሲቲ ይፈልጉ...',
    tutorSearchPlaceholder: 'በስም፣ ክፍል፣ ኢሜይል፣ መታወቂያ፣ ዲግሪ ወይም ዩኒቨርሲቲ ይፈልጉ...',
    clearSearch: 'ፍለጋን አጽዳ',
    noMatchingParentsTitle: 'ተዛማጅ ወላጅ አልተገኘም',
    noMatchingParentsDesc: 'በሌላ ስም፣ ክፍል፣ ኢሜይል፣ መታወቂያ፣ ዲግሪ ወይም ዩኒቨርሲቲ ይሞክሩ።',
    noMatchingTutorsTitle: 'ተዛማጅ አስጠኚ አልተገኘም',
    noMatchingTutorsDesc: 'በሌላ ስም፣ ክፍል፣ ኢሜይል፣ መታወቂያ፣ ዲግሪ ወይም ዩኒቨርሲቲ ይሞክሩ።',
    showingLabel: 'በማሳየት ላይ',
    ofLabel: 'ከ',
    matchesLabel: 'ውጤቶች',
  },
  om: {
    parentSearchPlaceholder: 'Maqaa, kutaa, imeelii, waraqaa eenyummaa, digrii ykn yuunivarsiitiin barbaadi...',
    tutorSearchPlaceholder: 'Maqaa, kutaa, imeelii, waraqaa eenyummaa, digrii ykn yuunivarsiitiin barbaadi...',
    clearSearch: 'Barbaacha qulqulleessi',
    noMatchingParentsTitle: 'Maatiin walsimu hin argamne',
    noMatchingParentsDesc: 'Maqaa, kutaa, imeelii, ID, digrii ykn yuunivarsiitii biraatiin yaali.',
    noMatchingTutorsTitle: 'Barsiisaan walsimu hin argamne',
    noMatchingTutorsDesc: 'Maqaa, kutaa, imeelii, ID, digrii ykn yuunivarsiitii biraatiin yaali.',
    showingLabel: 'Mul’achaa jira',
    ofLabel: 'keessaa',
    matchesLabel: 'walsimannaa',
  },
  ti: {
    parentSearchPlaceholder: 'ብስም፣ ክፍሊ፣ ኢመይል፣ መንነት፣ ዲግሪ ወይ ዩኒቨርሲቲ ድለ...',
    tutorSearchPlaceholder: 'ብስም፣ ክፍሊ፣ ኢመይል፣ መንነት፣ ዲግሪ ወይ ዩኒቨርሲቲ ድለ...',
    clearSearch: 'ምድላይ ኣጽርይ',
    noMatchingParentsTitle: 'ዝመሳሰል ወላዲ ኣይተረኽበን',
    noMatchingParentsDesc: 'ብኻልእ ስም፣ ክፍሊ፣ ኢመይል፣ መንነት፣ ዲግሪ ወይ ዩኒቨርሲቲ ፈትን።',
    noMatchingTutorsTitle: 'ዝመሳሰል መምህር ኣይተረኽበን',
    noMatchingTutorsDesc: 'ብኻልእ ስም፣ ክፍሊ፣ ኢመይል፣ መንነት፣ ዲግሪ ወይ ዩኒቨርሲቲ ፈትን።',
    showingLabel: 'ዝረአ ዘሎ',
    ofLabel: 'ካብ',
    matchesLabel: 'ውጽኢታት',
  },
  so: {
    parentSearchPlaceholder: 'Ku raadi magac, waax, iimayl, aqoonsi, shahaado ama jaamacad...',
    tutorSearchPlaceholder: 'Ku raadi magac, waax, iimayl, aqoonsi, shahaado ama jaamacad...',
    clearSearch: 'Nadiifi raadinta',
    noMatchingParentsTitle: 'Waalid u dhigma lama helin',
    noMatchingParentsDesc: 'Isku day magac, waax, iimayl, ID, shahaado ama jaamacad kale.',
    noMatchingTutorsTitle: 'Macallin u dhigma lama helin',
    noMatchingTutorsDesc: 'Isku day magac, waax, iimayl, ID, shahaado ama jaamacad kale.',
    showingLabel: 'La tusayo',
    ofLabel: 'ka mid ah',
    matchesLabel: 'natiijooyin',
  },
  ar: {
    parentSearchPlaceholder: 'ابحث بالاسم أو القسم أو البريد الإلكتروني أو المعرّف أو الشهادة أو الجامعة...',
    tutorSearchPlaceholder: 'ابحث بالاسم أو القسم أو البريد الإلكتروني أو المعرّف أو الشهادة أو الجامعة...',
    clearSearch: 'مسح البحث',
    noMatchingParentsTitle: 'لم يتم العثور على أولياء أمور مطابقين',
    noMatchingParentsDesc: 'جرّب البحث باسم أو قسم أو بريد إلكتروني أو معرّف أو شهادة أو جامعة أخرى.',
    noMatchingTutorsTitle: 'لم يتم العثور على مدرسين مطابقين',
    noMatchingTutorsDesc: 'جرّب البحث باسم أو قسم أو بريد إلكتروني أو معرّف أو شهادة أو جامعة أخرى.',
    showingLabel: 'عرض',
    ofLabel: 'من',
    matchesLabel: 'نتائج',
  },
  fr: {
    parentSearchPlaceholder: 'Rechercher par nom, département, e-mail, ID, diplôme ou université...',
    tutorSearchPlaceholder: 'Rechercher par nom, département, e-mail, ID, diplôme ou université...',
    clearSearch: 'Effacer la recherche',
    noMatchingParentsTitle: 'Aucun parent correspondant trouvé',
    noMatchingParentsDesc: 'Essayez un autre nom, département, e-mail, ID, diplôme ou université.',
    noMatchingTutorsTitle: 'Aucun tuteur correspondant trouvé',
    noMatchingTutorsDesc: 'Essayez un autre nom, département, e-mail, ID, diplôme ou université.',
    showingLabel: 'Affichage de',
    ofLabel: 'sur',
    matchesLabel: 'résultats',
  },
  es: {
    parentSearchPlaceholder: 'Buscar por nombre, departamento, correo, ID, título o universidad...',
    tutorSearchPlaceholder: 'Buscar por nombre, departamento, correo, ID, título o universidad...',
    clearSearch: 'Limpiar búsqueda',
    noMatchingParentsTitle: 'No se encontraron padres coincidentes',
    noMatchingParentsDesc: 'Pruebe con otro nombre, departamento, correo, ID, título o universidad.',
    noMatchingTutorsTitle: 'No se encontraron tutores coincidentes',
    noMatchingTutorsDesc: 'Pruebe con otro nombre, departamento, correo, ID, título o universidad.',
    showingLabel: 'Mostrando',
    ofLabel: 'de',
    matchesLabel: 'coincidencias',
  },
  de: {
    parentSearchPlaceholder: 'Nach Name, Fachbereich, E-Mail, ID, Abschluss oder Universität suchen...',
    tutorSearchPlaceholder: 'Nach Name, Fachbereich, E-Mail, ID, Abschluss oder Universität suchen...',
    clearSearch: 'Suche löschen',
    noMatchingParentsTitle: 'Keine passenden Eltern gefunden',
    noMatchingParentsDesc: 'Versuchen Sie es mit einem anderen Namen, Fachbereich, E-Mail, ID, Abschluss oder Universität.',
    noMatchingTutorsTitle: 'Keine passenden Tutoren gefunden',
    noMatchingTutorsDesc: 'Versuchen Sie es mit einem anderen Namen, Fachbereich, E-Mail, ID, Abschluss oder Universität.',
    showingLabel: 'Angezeigt',
    ofLabel: 'von',
    matchesLabel: 'Treffer',
  },
  zh: {
    parentSearchPlaceholder: '按姓名、院系/学科、邮箱、ID、学位或大学搜索...',
    tutorSearchPlaceholder: '按姓名、院系/学科、邮箱、ID、学位或大学搜索...',
    clearSearch: '清除搜索',
    noMatchingParentsTitle: '未找到匹配的家长',
    noMatchingParentsDesc: '请尝试使用其他姓名、院系/学科、邮箱、ID、学位或大学进行搜索。',
    noMatchingTutorsTitle: '未找到匹配的辅导老师',
    noMatchingTutorsDesc: '请尝试使用其他姓名、院系/学科、邮箱、ID、学位或大学进行搜索。',
    showingLabel: '显示',
    ofLabel: '/',
    matchesLabel: '条匹配结果',
  },
  sw: {
    parentSearchPlaceholder: 'Tafuta kwa jina, idara, barua pepe, kitambulisho, shahada au chuo kikuu...',
    tutorSearchPlaceholder: 'Tafuta kwa jina, idara, barua pepe, kitambulisho, shahada au chuo kikuu...',
    clearSearch: 'Futa utafutaji',
    noMatchingParentsTitle: 'Hakuna mzazi anayelingana aliyepatikana',
    noMatchingParentsDesc: 'Jaribu kutafuta kwa jina, idara, barua pepe, ID, shahada au chuo kikuu kingine.',
    noMatchingTutorsTitle: 'Hakuna mwalimu anayelingana aliyepatikana',
    noMatchingTutorsDesc: 'Jaribu kutafuta kwa jina, idara, barua pepe, ID, shahada au chuo kikuu kingine.',
    showingLabel: 'Inaonyesha',
    ofLabel: 'kati ya',
    matchesLabel: 'matokeo',
  },
};

export function getAdminSearchTranslations(language: SupportedLanguage): AdminSearchTranslations {
  return ADMIN_SEARCH_TRANSLATIONS[language] || DEFAULT_EN;
}

export function formatSearchMatchSummary(
  tr: AdminSearchTranslations,
  matchedCount: number,
  totalCount: number
): string {
  return `${tr.showingLabel} ${matchedCount} ${tr.ofLabel} ${totalCount} ${tr.matchesLabel}`;
}

export function matchesMultiFieldQuery(fields: unknown[], normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  for (let i = 0; i < fields.length; i += 1) {
    const val = fields[i];
    if (val === null || val === undefined) continue;
    if (Array.isArray(val)) {
      for (let j = 0; j < val.length; j += 1) {
        const item = val[j];
        if (item !== null && item !== undefined && String(item).toLowerCase().includes(normalizedQuery)) {
          return true;
        }
      }
      continue;
    }
    if (String(val).toLowerCase().includes(normalizedQuery)) {
      return true;
    }
  }
  return false;
}

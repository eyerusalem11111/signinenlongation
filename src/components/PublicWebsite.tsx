import React, { useState, useMemo, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { TutoringJob, JobApplication, EducationalLevelItem, SupportedLanguage, CurrentUser, EducationalBlogPost } from '../types';
import { TranslationDictionary } from '../data/translations';
import { 
  EDUCATIONAL_LEVELS, 
  OFFICIAL_FAQS, 
  TESTIMONIALS, 
  OFFICIAL_SOCIAL_LINKS 
} from '../data/educationalData';
import { getLocalizedEducationalLevels } from '../data/localizedEducationalLevels';
import { getLocalizedTestimonials, LocalizedTestimonial } from '../data/localizedTestimonials';
import { getSectionTranslations, getActivePlacementsLabel } from '../data/multilingualSections';
import { MULTILINGUAL_SERVICES, SERVICE_CARD_IMAGES, resolveBundledAssetUrl } from '../data/multilingualServices';
import { getLocalizedJob, getJobCardTranslations, getPerCompanyScale } from '../data/localizedJobs';
import {
  getLocalizedProgramChips,
  getLocalizedOurJourney,
  getLocalizedHowWeDoIt,
  getLocalizedPersonName,
  getLocalizedSubject,
  getLocalizedLocation,
  getLocalizedGrade,
  getLocalizedCurriculum,
  getLocalizedGenderPreference,
  getLocalizedDeliveryMode,
  getLocalizedDate,
} from '../data/dashboardLocalization';
import { getDashboardCardTranslations } from '../data/dashboardCardTranslations';
import { getGatewayTranslations } from '../data/gatewayTranslations';
import {
  buildCanonicalSectionShareUrl,
  buildDeepLinkRelativePath,
  buildDeepLinkUrl,
  copyTextToClipboard,
  getSectionDisplayLabel,
  getServiceSlug,
  pushDeepLinkState,
  scrollToWebsiteSection,
  buildGatewayRelativePath,
  DedicatedGatewayRoute,
} from '../utils/seoAndRouting';
import { formatShortJobId } from '../utils/idGenerator';
import { AdorLogo } from './AdorLogo';
import { EducationalLevelModal } from './EducationalLevelModal';
import { ScrollAnimation } from './ScrollAnimation';
import { TelegramIcon, WhatsAppIcon, SocialMediaIcon, GoldenStar, GoldenStarGroup } from './BrandIcons';
import { 
  Lock, 
  Laptop, 
  Languages, 
  BookOpen, 
  HeartHandshake, 
  CheckCircle2, 
  Code2,
  UserPlus,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Download,
  Phone,
  Copy,
  Check,
  X,
  Link2,
  Navigation,
  ArrowUp,
  Share2,
  LogIn,
  Users,
  GraduationCap
} from 'lucide-react';

const REGISTER_GRID_TILES = Array.from({ length: 256 }, (_, idx) => {
  const row = Math.floor(idx / 16);
  const col = idx % 16;
  const dx = col - 7.5;
  const dy = row - 7.5;
  const angle = Math.atan2(dy, dx);
  const dist = 160 + ((idx * 37) % 140);
  const scatterX = Math.round(Math.cos(angle) * dist);
  const scatterY = Math.round(Math.sin(angle) * dist);
  const delayMs = Math.min(22, Math.round((Math.hypot(dx, dy) / 10.61) * 22));
  return {
    idx,
    style: {
      top: `${(row / 16) * 100}%`,
      left: `${(col / 16) * 100}%`,
      '--rg-x': `${scatterX}px`,
      '--rg-y': `${scatterY}px`,
      '--rg-delay': `${delayMs}ms`,
    } as React.CSSProperties,
  };
});

const RegisterWhiteGridTiles = React.memo(function RegisterWhiteGridTiles() {
  return (
    <>
      {REGISTER_GRID_TILES.map((tile) => (
        <div key={tile.idx} style={tile.style} className="register-grid-tile rounded-xs" />
      ))}
    </>
  );
});

interface PublicWebsiteProps {
  jobs: TutoringJob[];
  applications?: JobApplication[];
  educationalBlogPosts?: EducationalBlogPost[];
  t: TranslationDictionary;
  language?: SupportedLanguage;
  currentUser?: CurrentUser;
  showToast?: (type: 'success' | 'error' | 'info', message: string, title?: string) => void;
  onNavigateToPortal: (role: 'parent' | 'tutor' | 'admin') => void;
  onNavigateGateway?: (route: DedicatedGatewayRoute | null) => void;
  onApplyJob: (job: TutoringJob) => void;
  onOpenParentRegistration: () => void;
  onOpenTutorRegistration: () => void;
  onOpenSignUp?: () => void;
  onOpenSignIn?: () => void;
  onOpenAdminSignIn?: () => void;
  onOpenAdminSignUp?: () => void;
  selectedServiceSlug?: string | null;
  onSelectServiceSlug?: (slug: string | null) => void;
}

const isSafePublicImageUrl = (rawUrl?: string): boolean => {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('/')
  );
};

const EDUCATIONAL_BLOG_COPY: Record<
  SupportedLanguage,
  {
    tag: string;
    heading: string;
    subtitle: string;
    readArticle: string;
    closeBtn: string;
    publishedLabel: string;
    byLabel: string;
    emptyTitle: string;
    emptyDesc: string;
  }
> = {
  en: {
    tag: 'Educational Blog',
    heading: 'Ador Educational Blog & Study Guides',
    subtitle: 'Academic insights, exam preparation guidance, and 1-on-1 learning strategies from Ador Tutorial Center.',
    readArticle: 'Read Full Article',
    closeBtn: 'Close Article',
    publishedLabel: 'Published',
    byLabel: 'By',
    emptyTitle: 'Educational Articles Coming Soon',
    emptyDesc: 'Academic study guides, curriculum insights, and tutoring updates published by our educational team will appear here.',
  },
  am: {
    tag: 'ትምህርታዊ ብሎግ',
    heading: 'የአዶር ትምህርታዊ ብሎግ እና የጥናት መመሪያዎች',
    subtitle: 'የትምህርት ግንዛቤዎች፣ የፈተና ዝግጅት ምክሮች እና የ1-ለ-1 የመማር ስልቶች ከአዶር አስጠኚ ማዕከል።',
    readArticle: 'ሙሉውን ጽሑፍ ያንብቡ',
    closeBtn: 'ዝጋ',
    publishedLabel: 'የታተመበት ቀን',
    byLabel: 'በ',
    emptyTitle: 'ትምህርታዊ ጽሑፎች በቅርቡ ይቀርባሉ',
    emptyDesc: 'በአስተዳደር የታተሙ የጥናት መመሪያዎች እና ትምህርታዊ ዝመናዎች እዚህ ይታያሉ።',
  },
  om: {
    tag: 'Biloogii Barnootaa',
    heading: 'Biloogii Barnootaa fi Qajeelfama Qorannoo Ador',
    subtitle: 'Hubannoo barnootaa, gorsa qophii qormaataa fi tooftaalee barnootaa 1-f-1 Giddugala Ador irraa.',
    readArticle: 'Barreeffama Guutuu Dubbisi',
    closeBtn: 'Cufi',
    publishedLabel: 'Kan maxxanfame',
    byLabel: 'Kan qopheesse',
    emptyTitle: 'Barreeffamoonni Barnootaa Dhiyootti Dhufu',
    emptyDesc: 'Qajeelfamoonni qo’annoo fi odeeffannoowwan barnootaa maxxanfaman asitti ni mul’atu.',
  },
  ti: {
    tag: 'ትምህርታዊ ብሎግ',
    heading: 'ትምህርታዊ ብሎግን መምርሒ መጽናዕትን ኣዶር',
    subtitle: 'ትምህርታዊ ግንዛበታት፣ ምኽርታት ምድላው ፈተናን ሜላታት 1-ን-1 ትምህርትን ካብ ማእከል ኣዶር።',
    readArticle: 'ምሉእ ጽሑፍ ኣንብብ',
    closeBtn: 'ዕጸው',
    publishedLabel: 'ዝተሓተመሉ',
    byLabel: 'ብ',
    emptyTitle: 'ትምህርታዊ ጽሑፋት ብቕልጡፍ ክቐርቡ እዮም',
    emptyDesc: 'ብምምሕዳር ዝተሓትሙ መምርሒታት መጽናዕትን ትምህርታዊ ሓበሬታን ኣብዚ ክርኣዩ እዮም።',
  },
  so: {
    tag: 'Baloogga Waxbarashada',
    heading: 'Baloogga Waxbarashada & Hagaha Daraasadda Ador',
    subtitle: 'Aragtiyo waxbarasho, talooyinka diyaarinta imtixaanka, iyo xeeladaha waxbarashada 1-on-1 ee Xarunta Ador.',
    readArticle: 'Akhri Maqaalka Oo Dhan',
    closeBtn: 'Xir',
    publishedLabel: 'La daabacay',
    byLabel: 'Waxaa qoray',
    emptyTitle: 'Maqaallo Waxbarasho Way Soo Socdaan',
    emptyDesc: 'Hagaha daraasadda iyo wararka waxbarashada ee uu daabaco maamulka Ador halkan ayay ka soo muuqan doonaan.',
  },
  ar: {
    tag: 'المدونة التعليمية',
    heading: 'مدونة أدور التعليمية وأدلة الدراسة',
    subtitle: 'رؤى أكاديمية وإرشادات الاستعداد للامتحانات واستراتيجيات التعلم الفردي من مركز أدور.',
    readArticle: 'اقرأ المقال كاملاً',
    closeBtn: 'إغلاق',
    publishedLabel: 'نُشر في',
    byLabel: 'بواسطة',
    emptyTitle: 'المقالات التعليمية قريباً',
    emptyDesc: 'ستظهر هنا أدلة الدراسة والتحديثات التعليمية المنشورة من قبل إدارة أدور.',
  },
  fr: {
    tag: 'Blog Éducatif',
    heading: 'Blog Éducatif et Guides d’Étude Ador',
    subtitle: 'Conseils académiques, préparation aux examens et stratégies d’apprentissage 1-à-1 par Ador Tutorial Center.',
    readArticle: 'Lire l’article complet',
    closeBtn: 'Fermer',
    publishedLabel: 'Publié le',
    byLabel: 'Par',
    emptyTitle: 'Articles éducatifs à venir',
    emptyDesc: 'Les guides d’étude et actualités académiques publiés par notre équipe apparaîtront ici.',
  },
  es: {
    tag: 'Blog Educativo',
    heading: 'Blog Educativo y Guías de Estudio Ador',
    subtitle: 'Perspectivas académicas, preparación de exámenes y estrategias de aprendizaje 1 a 1 de Ador Tutorial Center.',
    readArticle: 'Leer artículo completo',
    closeBtn: 'Cerrar',
    publishedLabel: 'Publicado',
    byLabel: 'Por',
    emptyTitle: 'Artículos educativos próximamente',
    emptyDesc: 'Las guías de estudio y actualizaciones académicas publicadas por nuestro equipo aparecerán aquí.',
  },
  de: {
    tag: 'Bildungsblog',
    heading: 'Ador Bildungsblog & Lernleitfäden',
    subtitle: 'Akademische Einblicke, Prüfungsvorbereitung und 1-zu-1-Lernstrategien vom Ador Tutorial Center.',
    readArticle: 'Vollständigen Artikel lesen',
    closeBtn: 'Schließen',
    publishedLabel: 'Veröffentlicht',
    byLabel: 'Von',
    emptyTitle: 'Bildungsartikel folgen in Kürze',
    emptyDesc: 'Lernleitfäden und akademische Beiträge unseres Teams erscheinen hier nach Veröffentlichung.',
  },
  zh: {
    tag: '教育博客',
    heading: 'Ador 教育博客与学习指南',
    subtitle: '来自 Ador 辅导中心的学术见解、备考指导与一对一学习策略。',
    readArticle: '阅读全文',
    closeBtn: '关闭',
    publishedLabel: '发布于',
    byLabel: '作者',
    emptyTitle: '教育文章即将上线',
    emptyDesc: '教研团队发布的学习指南与学术动态将显示在此处。',
  },
  sw: {
    tag: 'Blogu ya Elimu',
    heading: 'Blogu ya Elimu na Miongozo ya Masomo ya Ador',
    subtitle: 'Maarifa ya kitaaluma, maandalizi ya mitihani, na mbinu za ujifunzaji wa 1-kwa-1 kutoka Kituo cha Ador.',
    readArticle: 'Soma Makala Yote',
    closeBtn: 'Funga',
    publishedLabel: 'Imechapishwa',
    byLabel: 'Na',
    emptyTitle: 'Makala za Elimu Zinakuja Hivi Karibuni',
    emptyDesc: 'Miongozo ya masomo na taarifa za kitaaluma zinazochapishwa na uongozi wa Ador zitaonekana hapa.',
  },
};

interface BentoEducationalLevelCardProps {
  level: EducationalLevelItem;
  idx: number;
  readMoreLabel: string;
  requestTutorLabel: string;
  onReadMore: (level: EducationalLevelItem) => void;
  onRequestTutor: () => void;
}

const BentoEducationalLevelCard: React.FC<BentoEducationalLevelCardProps> = ({
  level,
  idx,
  readMoreLabel,
  requestTutorLabel,
  onReadMore,
  onRequestTutor,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tiltStyle, setTiltStyle] = useState<{
    rotateX: number;
    rotateY: number;
    glareX: number;
    glareY: number;
    isHovered: boolean;
  }>({
    rotateX: 0,
    rotateY: 0,
    glareX: 50,
    glareY: 50,
    isHovered: false,
  });

  // Bento Grid span pattern: first 2 cards span 6 cols on 12-col desktop grid; next 3 span 4 cols; remaining alternate 6/6
  const totalPatternIdx = idx % 5;
  const bentoSpanClass =
    totalPatternIdx === 0 || totalPatternIdx === 1
      ? 'md:col-span-3 lg:col-span-6'
      : 'md:col-span-3 lg:col-span-4';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    if (typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches) {
      return;
    }
    const rect = cardRef.current.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((offsetY - centerY) / centerY) * -7.5;
    const rotateY = ((offsetX - centerX) / centerX) * 7.5;
    const glareX = (offsetX / rect.width) * 100;
    const glareY = (offsetY / rect.height) * 100;

    setTiltStyle({
      rotateX,
      rotateY,
      glareX,
      glareY,
      isHovered: true,
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({
      rotateX: 0,
      rotateY: 0,
      glareX: 50,
      glareY: 50,
      isHovered: false,
    });
  };

  return (
    <ScrollAnimation
      animation={idx % 3 === 0 ? 'flip-3d' : idx % 3 === 1 ? 'split-y' : 'multi-up'}
      delay={idx * 65}
      className={`${bentoSpanClass} h-full flex flex-col min-w-0 w-full max-w-full overflow-x-hidden`}
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: tiltStyle.isHovered
            ? `perspective(1100px) rotateX(${tiltStyle.rotateX.toFixed(2)}deg) rotateY(${tiltStyle.rotateY.toFixed(2)}deg) translateY(-6px) scale(1.01)`
            : 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)',
          transition: tiltStyle.isHovered
            ? 'transform 0.12s ease-out, box-shadow 0.25s ease-out'
            : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.45s ease-out',
          transformStyle: 'preserve-3d',
        }}
        className="educational-level-card relative rounded-3xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] overflow-hidden shadow-xs hover:shadow-2xl flex flex-col group flex-1 will-change-transform text-[#004AAD] dark:text-white min-w-0 w-full max-w-full"
      >
        {/* Dynamic Cursor Glare Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
          style={{
            opacity: tiltStyle.isHovered ? 0.16 : 0,
            background: `radial-gradient(circle at ${tiltStyle.glareX}% ${tiltStyle.glareY}%, rgba(56, 189, 248, 0.55), transparent 60%)`,
          }}
        />

        {/* Card Image */}
        <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-white dark:bg-[#004AAD] text-white">
          <img
            src={resolveBundledAssetUrl(level.image || `/educational-levels/${level.id}.jpg`)}
            alt={level.imageAlt || level.title}
            data-prompt={level.dataPrompt || level.title}
            width={400}
            height={256}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover [object-position:center_20%] group-hover:scale-105 transition-transform duration-500"
            style={{ objectFit: 'cover', objectPosition: 'center 20%' }}
            onError={(e) => {
              const fallback = resolveBundledAssetUrl(`/educational-levels/${level.id}.jpg`);
              if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
            }}
          />

          <div className="absolute top-3.5 left-3.5 max-w-[60%] flex items-center gap-2 min-w-0">
            <span className="px-3 py-1 rounded-full bg-[#004AAD] text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider border border-white shadow-sm break-words [overflow-wrap:anywhere] max-w-full">
              {level.badge}
            </span>
          </div>

          <div className="ador-white-pill absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-white text-xs font-bold text-[#004AAD] border border-[#004AAD] shadow-sm flex items-center gap-1 shrink-0">
            <GoldenStar className="w-3.5 h-3.5" />
            <span>{level.rating.toFixed(1)} / 5.00</span>
          </div>
        </div>

        {/* Card Content */}
        <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between space-y-4 relative z-10 bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white min-w-0 w-full max-w-full overflow-x-hidden">
          <div className="space-y-2 min-w-0 w-full max-w-full">
            <div className="flex flex-wrap items-center justify-between gap-1.5 min-w-0 max-w-full">
              <span className="text-xs sm:text-sm font-extrabold text-[#004AAD] dark:text-white uppercase tracking-wider break-words [overflow-wrap:anywhere] min-w-0 max-w-full">
                {level.badge}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[#004AAD] text-white border border-white text-[10px] sm:text-xs font-extrabold shrink-0">
                1-on-1 Mastery
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-[#004AAD] dark:text-white leading-snug transition-colors break-words [overflow-wrap:anywhere] max-w-full">
              {level.title}
            </h3>
            <p className="text-xs sm:text-sm text-[#004AAD] dark:text-white font-medium leading-relaxed line-clamp-2 break-words [overflow-wrap:anywhere] max-w-full">
              {level.description}
            </p>

            <div className="pt-2 flex flex-wrap gap-1.5 min-w-0 max-w-full">
              {(level.subjects || []).slice(0, 4).map((s) => (
                <span
                  key={s}
                  className="ador-white-pill px-2.5 py-0.5 rounded-lg bg-white text-[#004AAD] border border-[#004AAD] text-xs font-extrabold break-words [overflow-wrap:anywhere] max-w-full min-w-0"
                >
                  {s}
                </span>
              ))}
              {(level.subjects || []).length > 4 && (
                <span className="px-2 py-0.5 rounded-lg bg-[#004AAD] text-white border border-white text-xs font-bold shrink-0">
                  +{(level.subjects || []).length - 4}
                </span>
              )}
            </div>
          </div>

          <div className="pt-3.5 border-t border-[#004AAD] dark:border-white flex items-center justify-between gap-2 min-w-0 max-w-full">
            <button
              type="button"
              onClick={() => onReadMore(level)}
              className="ador-white-btn px-3 py-1.5 rounded-lg bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border border-[#004AAD] dark:border-white hover:bg-[#004AAD] dark:hover:bg-[#004AAD] hover:text-white dark:hover:border-white font-extrabold text-xs sm:text-sm transition-all flex items-center gap-1 cursor-pointer max-w-full min-w-0"
            >
              <span className="break-words [overflow-wrap:anywhere]">{readMoreLabel}</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#004AAD] dark:text-white shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </ScrollAnimation>
  );
};

const HeroSlideRightHeadline: React.FC<{ text: string }> = ({ text }) => {
  return (
    <h1
      className="hero-main-title hero-slide-in-right text-sm sm:text-xl md:text-3xl lg:text-5xl font-black tracking-tight leading-[1.15] text-[#004AAD] text-left text-balance dark:text-white break-words max-w-full"
      style={{
        fontFamily: "'Poppins', sans-serif",
        color: '#FFFFFF',
      }}
    >
      {text}
    </h1>
  );
};

const SplitMissionVisionCanvas: React.FC<{
  principlesLabel: string;
  longTermGoalLabel: string;
  missionTitle: string;
  missionBody: string;
  visionTitle: string;
  visionBody: string;
}> = ({
  principlesLabel,
  longTermGoalLabel,
  missionTitle,
  missionBody,
  visionTitle,
  visionBody,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsOpen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="grid grid-cols-1 md:grid-cols-2 gap-6 relative w-full max-w-full overflow-x-hidden"
      style={{ perspective: '1400px' }}
    >
      {/* Left Page: Our Mission unfolding outward from center spine */}
      <div
        className={`mission-book-left ${
          isOpen ? 'is-open' : 'is-closed'
        } p-6 sm:p-8 rounded-3xl bg-[#004AAD] text-white space-y-3 border-2 border-[#004AAD] dark:border-white relative overflow-hidden min-w-0 w-full max-w-full`}
      >
        <span className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider block break-words [overflow-wrap:anywhere]">
          {principlesLabel}
        </span>
        <h3 className="text-xl sm:text-2xl font-black text-white break-words [overflow-wrap:anywhere]">{missionTitle}</h3>
        <p className="text-xs sm:text-sm text-white leading-relaxed break-words [overflow-wrap:anywhere]">{missionBody}</p>
      </div>

      {/* Right Page: Our Vision unfolding outward from center spine */}
      <div
        className={`vision-book-right ${
          isOpen ? 'is-open' : 'is-closed'
        } p-6 sm:p-8 rounded-3xl bg-[#004AAD] text-white space-y-3 border-2 border-[#004AAD] dark:border-white relative overflow-hidden min-w-0 w-full max-w-full`}
        style={{ transitionDelay: '75ms' }}
      >
        <span className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider block break-words [overflow-wrap:anywhere]">
          {longTermGoalLabel}
        </span>
        <h3 className="text-xl sm:text-2xl font-black text-white break-words [overflow-wrap:anywhere]">{visionTitle}</h3>
        <p className="text-xs sm:text-sm text-white leading-relaxed break-words [overflow-wrap:anywhere]">{visionBody}</p>
      </div>
    </div>
  );
};

const OperationalStandardSunburstRays: React.FC<{
  howWeDoIt: ReturnType<typeof getLocalizedHowWeDoIt>;
}> = ({ howWeDoIt }) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [sunburstTriggered, setSunburstTriggered] = useState(false);

  // Sunburst Radial Ray Emergence when section enters viewport (one-shot to prevent scroll oscillation)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSunburstTriggered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Center-out radial trajectory offsets so all 5 cards originate from the shared central focal point (x: 0, y: 0, scale: 0.3, opacity: 0)
  // and burst outward along radial rays to settle into their final grid coordinates (scale: 1, opacity: 1)
  const radialCenterOrigins = [
    { offsetX: '105%', offsetY: '52%' },   // Card 01 (Top-Left -> bursts from center to top-left)
    { offsetX: '0%', offsetY: '52%' },     // Card 02 (Top-Center -> bursts from center upward)
    { offsetX: '-105%', offsetY: '52%' },  // Card 03 (Top-Right -> bursts from center to top-right)
    { offsetX: '52%', offsetY: '-52%' },   // Card 04 (Bottom-Left -> bursts from center to bottom-left)
    { offsetX: '-52%', offsetY: '-52%' },  // Card 05 (Bottom-Right -> bursts from center to bottom-right)
  ];

  const pillarsToRender = howWeDoIt.pillars.slice(0, 5);

  return (
    <div
      ref={sectionRef}
      dir="ltr"
      className="relative p-5 sm:p-10 rounded-3xl bg-white text-[#004AAD] border-2 border-[#004AAD] space-y-8 overflow-hidden overflow-x-hidden w-full max-w-full text-left"
    >
      {/* Subtle Sunburst Radial Ray Rings Originating from Center Focal Point */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden opacity-15"
      >
        <div
          className={`w-[540px] h-[540px] rounded-full border border-dashed border-[#004AAD] transition-transform duration-700 ${
            sunburstTriggered ? 'scale-100 opacity-100' : 'scale-25 opacity-0'
          }`}
        />
      </div>

      <div className="relative z-10 text-center max-w-2xl mx-auto space-y-2 min-w-0">
        <span className="px-3 py-1 rounded-full bg-[#004AAD] text-white text-xs sm:text-sm font-black uppercase tracking-wider inline-block break-words [overflow-wrap:anywhere] max-w-full">
          {howWeDoIt.tag}
        </span>
        <h3 className="text-xl sm:text-3xl font-black text-[#004AAD] break-words [overflow-wrap:anywhere]">
          {howWeDoIt.title}
        </h3>
        <p className="text-xs sm:text-sm text-[#004AAD] font-medium leading-relaxed break-words [overflow-wrap:anywhere]">
          {howWeDoIt.desc}
        </p>
      </div>

      {/* Cards 01–05: Sun's Ray Center-Out Radial Emergence with uniform #004AAD borders and non-clipping badge layout */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2 w-full max-w-full items-stretch">
        {pillarsToRender.map((pillar, idx) => {
          const isSelected = idx === activeIndex;
          const origin = radialCenterOrigins[idx % radialCenterOrigins.length];
          return (
            <div
              key={pillar.num}
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={() => setActiveIndex(idx)}
              style={{
                transformOrigin: 'center center',
                transform: sunburstTriggered
                  ? isSelected
                    ? 'translate3d(0px, -3px, 0px) scale(1.01)'
                    : 'translate3d(0px, 0px, 0px) scale(1)'
                  : `translate3d(${origin.offsetX}, ${origin.offsetY}, 0px) scale(0.3)`,
                opacity: sunburstTriggered ? 1 : 0,
                transition: `transform 0.76s cubic-bezier(0.34, 1.56, 0.64, 1) ${idx * 65}ms, opacity 0.45s ease-out ${idx * 65}ms`,
              }}
              className={`p-5 rounded-2xl cursor-pointer flex flex-col justify-between gap-3 h-full bg-white text-[#004AAD] border-2 border-[#004AAD] min-w-0 w-full max-w-full overflow-hidden text-left ${
                sunburstTriggered ? '' : 'will-change-transform'
              }`}
            >
              <div className="space-y-3 min-w-0 w-full">
                <div className="flex items-start gap-2.5 min-w-0 max-w-full">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs border border-[#004AAD] transition-colors duration-200 shrink-0 ${
                      isSelected
                        ? 'bg-[#004AAD] text-white'
                        : 'bg-white text-[#004AAD]'
                    }`}
                  >
                    {pillar.num}
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-black uppercase tracking-wider border border-[#004AAD] transition-colors duration-200 text-left break-words [overflow-wrap:anywhere] min-w-0 max-w-full leading-snug ${
                      isSelected
                        ? 'bg-[#004AAD] text-white'
                        : 'bg-white text-[#004AAD]'
                    }`}
                  >
                    {pillar.badge}
                  </span>
                </div>
                <h4 className="text-sm sm:text-base font-black text-[#004AAD] text-left break-words [overflow-wrap:anywhere]">
                  {pillar.title}
                </h4>
                <p className="text-xs sm:text-sm text-[#004AAD] leading-relaxed font-medium text-left break-words [overflow-wrap:anywhere]">
                  {pillar.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface CoreValuePrismItem {
  num: string;
  title: string;
  desc: string;
}

const CORE_PILLAR_LABELS: Record<SupportedLanguage, string> = {
  en: 'Core Pillar',
  am: 'መሰረታዊ ምሰሶ',
  om: 'Utubaa Bu’uuraa',
  ti: 'መሰረታዊ ዓንድ',
  so: 'Tiirka Aasaasiga',
  ar: 'ركيزة أساسية',
  fr: 'Pilier Fondamental',
  es: 'Pilar Fundamental',
  de: 'Grundpfeiler',
  zh: '核心支柱',
  sw: 'Nguzo Kuu',
};

const stripDuplicateLeadingNumber = (rawTitle: string): string => {
  return String(rawTitle || '').replace(/^\s*0?[1-6][\s.\-–—:·•]*/u, '').trim();
};

const CoreValuesBentoPrismGrid: React.FC<{
  badgeLabel: string;
  heading: string;
  subheading: string;
  values: CoreValuePrismItem[];
  language?: SupportedLanguage;
}> = ({ badgeLabel, heading, subheading, values, language = 'en' }) => {
  const corePillarBadgeText = CORE_PILLAR_LABELS[language] || CORE_PILLAR_LABELS.en;
  const gridRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [spotlight, setSpotlight] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const [cardTilts, setCardTilts] = useState<
    Record<string, { rx: number; ry: number; gx: number; gy: number; active: boolean }>
  >({});
  const gridRafRef = useRef<number | null>(null);
  const cardRafRef = useRef<number | null>(null);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (gridRafRef.current !== null) cancelAnimationFrame(gridRafRef.current);
      if (cardRafRef.current !== null) cancelAnimationFrame(cardRafRef.current);
    };
  }, []);

  const handleGridMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!gridRef.current || gridRafRef.current !== null) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    gridRafRef.current = requestAnimationFrame(() => {
      gridRafRef.current = null;
      if (!gridRef.current) return;
      const rect = gridRef.current.getBoundingClientRect();
      setSpotlight({
        x: clientX - rect.left,
        y: clientY - rect.top,
        active: true,
      });
    });
  };

  const handleGridMouseLeave = () => {
    if (gridRafRef.current !== null) {
      cancelAnimationFrame(gridRafRef.current);
      gridRafRef.current = null;
    }
    setSpotlight((prev) => (prev.active ? { ...prev, active: false } : prev));
  };

  const handleCardMouseMove = (num: string, e: React.MouseEvent<HTMLDivElement>) => {
    if (cardRafRef.current !== null) return;
    const target = e.currentTarget;
    const clientX = e.clientX;
    const clientY = e.clientY;
    cardRafRef.current = requestAnimationFrame(() => {
      cardRafRef.current = null;
      const rect = target.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const ox = clientX - rect.left;
      const oy = clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const rx = ((oy - cy) / cy) * -8;
      const ry = ((ox - cx) / cx) * 8;
      setCardTilts((prev) => ({
        ...prev,
        [num]: {
          rx,
          ry,
          gx: (ox / rect.width) * 100,
          gy: (oy / rect.height) * 100,
          active: true,
        },
      }));
    });
  };

  const handleCardMouseLeave = (num: string) => {
    if (cardRafRef.current !== null) {
      cancelAnimationFrame(cardRafRef.current);
      cardRafRef.current = null;
    }
    setCardTilts((prev) => ({
      ...prev,
      [num]: { rx: 0, ry: 0, gx: 50, gy: 50, active: false },
    }));
  };

  return (
    <div className="space-y-6 w-full max-w-full overflow-x-hidden">
      <div className="text-center max-w-xl mx-auto space-y-1 min-w-0">
        <span className="text-xs sm:text-sm font-bold text-[#004AAD] uppercase tracking-wider block dark:text-white break-words [overflow-wrap:anywhere]">
          {badgeLabel}
        </span>
        <h3 className="text-xl sm:text-3xl font-black text-[#004AAD] dark:text-white break-words [overflow-wrap:anywhere]">
          {heading}
        </h3>
        <p className="text-xs sm:text-sm text-[#004AAD] font-medium dark:text-white break-words [overflow-wrap:anywhere]">{subheading}</p>
      </div>

      {/* Strict 2 x 3 Core Values Grid (2 Cards per Row across 3 Equal Rows on Tablet & Desktop) */}
      <div
        ref={gridRef}
        onMouseMove={handleGridMouseMove}
        onMouseLeave={handleGridMouseLeave}
        className="relative grid grid-cols-1 md:grid-cols-2 gap-6 p-1 sm:p-2 rounded-3xl items-stretch w-full max-w-full overflow-x-hidden"
      >
        {/* Ambient #004AAD Radiant Gradient Spotlight Following Mouse Across Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-300 z-0"
          style={{
            opacity: spotlight.active ? 1 : 0,
            background: `radial-gradient(380px circle at ${spotlight.x}px ${spotlight.y}px, rgba(0, 74, 173, 0.24), transparent 75%)`,
          }}
        />

        {values.slice(0, 6).map((v, idx) => {
          const tilt = cardTilts[v.num] || { rx: 0, ry: 0, gx: 50, gy: 50, active: false };

          return (
            <div
              key={v.num}
              onMouseMove={(e) => handleCardMouseMove(v.num, e)}
              onMouseLeave={() => handleCardMouseLeave(v.num)}
              style={{
                animationDelay: `${idx * 80}ms`,
                transform: tilt.active
                  ? `perspective(1000px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(
                      2
                    )}deg) translate3d(0, -4px, 6px)`
                  : 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)',
                transition: tilt.active
                  ? 'transform 0.1s ease-out, box-shadow 0.25s ease, border-color 0.25s ease'
                  : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.45s ease, border-color 0.45s ease',
                boxShadow: tilt.active
                  ? '0 16px 36px rgba(0, 74, 173, 0.22), 0 0 20px rgba(0, 74, 173, 0.28)'
                  : undefined,
              }}
              className={`${
                inView ? 'bento-prism-card-enter' : 'opacity-0'
              } relative z-10 h-full flex flex-col justify-between p-5 sm:p-7 rounded-3xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white shadow-xs group overflow-hidden overflow-x-hidden will-change-transform min-w-0 w-full max-w-full`}
            >
              <div className="space-y-3 min-w-0 max-w-full">
                <div className="relative z-10 flex items-center justify-between gap-2 min-w-0 max-w-full">
                  <span className="text-xs font-black text-white dark:text-[#004AAD] px-3 py-1 rounded-lg bg-[#004AAD] dark:bg-white shadow-xs shrink-0">
                    {v.num}
                  </span>
                  <span className="text-xs font-black text-[#004AAD] dark:text-white uppercase tracking-wider break-words [overflow-wrap:anywhere] max-w-[75%] text-right min-w-0">
                    {corePillarBadgeText}
                  </span>
                </div>
                <h4 className="relative z-10 font-extrabold text-[#004AAD] dark:text-white text-base sm:text-lg leading-snug break-words [overflow-wrap:anywhere]">
                  {stripDuplicateLeadingNumber(v.title)}
                </h4>
              </div>
              <p className="relative z-10 text-xs sm:text-sm text-[#004AAD] dark:text-white font-medium leading-relaxed pt-3 break-words [overflow-wrap:anywhere]">
                {v.desc}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface ScrollDrivenJourneyTimelineProps {
  journey: ReturnType<typeof getLocalizedOurJourney>;
}

const ScrollDrivenJourneyTimeline: React.FC<ScrollDrivenJourneyTimelineProps> = ({ journey }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const lineFillRef = useRef<HTMLDivElement>(null);
  const [visibleCards, setVisibleCards] = useState<Record<string, boolean>>({});
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const defaultFallbackCopy: Record<
    string,
    { title: string; subtitle: string; desc: string; metrics: string[] }
  > = {
    '2020': {
      title: 'Initiation & Institutional Inception',
      subtitle: 'Phase 01 • Founding Charter & Pedagogical Architecture',
      desc: 'Founded Ador Tutorial Center in Addis Ababa with a rigorous 5-stage educator vetting protocol, diagnostic baseline testing, and individualized 1-on-1 home tutoring syllabi for KG through Grade 12 learners.',
      metrics: ['100% Vetted Tutors', '1-on-1 Home Model', 'Diagnostic Intake'],
    },
    '2021': {
      title: 'Metropolitan & Sub-City Expansion',
      subtitle: 'Phase 02 • City-Wide Residential Coverage',
      desc: 'Extended personalized 1-on-1 home tutoring across all Addis Ababa sub-cities and metropolitan neighborhoods (Bole, CMC, Old Airport, Kazanchis, and Ayat) with dedicated zone academic coordinators.',
      metrics: ['All 11 Sub-Cities', 'Zone Coordinators', 'Rapid 24h Matching'],
    },
    '2022': {
      title: 'Mandated Digital & Hardware Standard',
      subtitle: 'Phase 03 • High-Spec Online Tutoring Infrastructure',
      desc: 'Introduced mandatory hardware and connectivity specifications for all virtual educators—including Core-i series workstations, digital stylus math tablets, noise-isolating HD headsets, and high-speed fiber links.',
      metrics: ['Stylus Whiteboard', 'HD Audio/Video', 'Zero-Latency Lab'],
    },
    '2023': {
      title: 'Consistent Pedagogical Evaluation',
      subtitle: 'Phase 04 • Weekly Audits & 7-Page Monthly Reports',
      desc: 'Implemented structured weekly academic milestone tracking, time-stamped daily attendance verification, and comprehensive 7-page monthly parent evaluation dossiers with direct coordinator follow-up calls.',
      metrics: ['7-Page Dossiers', 'Weekly Audits', 'Parent Sign-Off'],
    },
    '2024': {
      title: 'International & National Curricula Mastery',
      subtitle: 'Phase 05 • Cambridge IGCSE, IB Diploma & Ministry Prep',
      desc: 'Integrated comprehensive Ethiopian National Ministry (Grades 6, 8, and 12 ESSLCE) exam preparation with specialized international curricula coaching for British Cambridge IGCSE, AS/A-Level, IB Diploma, and AP courses.',
      metrics: ['Cambridge IGCSE/IB', 'Grade 12 ESSLCE', 'Past-Paper Drills'],
    },
    '2025': {
      title: 'Regional Academic Coordination Hubs',
      subtitle: 'Phase 06 • Multi-City Academic Operations',
      desc: 'Established dedicated regional academic coordination hubs and vetted educator networks in Hawasa, Bishoftu, Bahir Dar, and Adama to serve families across Ethiopia with uniform institutional quality.',
      metrics: ['5 Major Cities', 'Regional Desks', 'Unified Standards'],
    },
    '2026': {
      title: 'Unbroken Operational Excellence',
      subtitle: 'Phase 07 • Role-Isolated Portals & Full Accountability',
      desc: 'Maintained 5+ consecutive years of unbroken academic leadership powered by 100% verified BSc, MSc, and PhD educators, real-time parent-tutor-admin portals, and our 100% complimentary tutor replacement guarantee.',
      metrics: ['5+ Years Excellence', 'Real-Time Portals', '100% Guarantee'],
    },
  };

  useEffect(() => {
    let rafId: number | null = null;
    const updateScrollFill = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        if (!containerRef.current || !lineFillRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const viewportHeight = window.innerHeight || 800;
        const startTrigger = viewportHeight * 0.82;
        const totalDistance = rect.height + viewportHeight * 0.35;
        const traveled = startTrigger - rect.top;
        const rawPct = (traveled / Math.max(totalDistance, 1)) * 100;
        const clamped = Math.round(Math.max(8, Math.min(100, rawPct)));
        lineFillRef.current.style.height = `${clamped}%`;
      });
    };

    updateScrollFill();
    window.addEventListener('scroll', updateScrollFill, { passive: true });
    window.addEventListener('resize', updateScrollFill, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateScrollFill);
      window.removeEventListener('resize', updateScrollFill);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        let changed = false;
        const updates: Record<string, boolean> = {};
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const year = entry.target.getAttribute('data-year');
            if (year) {
              updates[year] = true;
              changed = true;
              observer.unobserve(entry.target);
            }
          }
        });
        if (changed) {
          setVisibleCards((prev) => ({ ...prev, ...updates }));
        }
      },
      { threshold: 0.12, rootMargin: '20px 0px 20px 0px' }
    );

    Object.values(cardRefs.current).forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, [journey.milestones]);

  return (
    <div
      ref={containerRef}
      className="p-5 sm:p-9 rounded-3xl bg-white text-[#004AAD] border-2 border-[#004AAD] shadow-xl space-y-8 relative overflow-hidden overflow-x-hidden w-full max-w-full"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-[#004AAD] pb-5 relative z-10 min-w-0 max-w-full">
        <div className="min-w-0 max-w-full">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#004AAD] text-white text-xs sm:text-sm font-bold border border-white uppercase tracking-wider mb-2 max-w-full break-words [overflow-wrap:anywhere]">
            <span className="break-words [overflow-wrap:anywhere]">{journey.badge}</span>
          </div>
          <h3 className="text-xl sm:text-3xl font-black tracking-tight text-[#004AAD] break-words [overflow-wrap:anywhere]">
            {journey.title}
          </h3>
          <p className="text-xs sm:text-sm text-[#004AAD] max-w-2xl mt-1 leading-relaxed font-medium break-words [overflow-wrap:anywhere]">
            {journey.desc}
          </p>
        </div>
        <div className="shrink-0 text-center p-4 rounded-2xl bg-[#004AAD] text-white border-2 border-white shadow-md max-w-full">
          <span className="text-2xl sm:text-4xl font-black text-white block">2020</span>
          <span className="text-xs font-bold text-white uppercase tracking-wider break-words [overflow-wrap:anywhere]">{journey.yearLabel}</span>
        </div>
      </div>

      {/* Central Vertical Timeline & Alternating Milestone Cards (Strictly #004AAD & White with Harmonized Visual Density) */}
      <div className="relative py-4 w-full max-w-full overflow-x-hidden">
        <div
          aria-hidden="true"
          className="absolute left-4 md:left-1/2 top-0 bottom-0 w-1 -translate-x-1/2 bg-white rounded-full text-[#004AAD]"
        />

        <div
          ref={lineFillRef}
          aria-hidden="true"
          className="absolute left-4 md:left-1/2 top-0 w-1.5 -translate-x-1/2 rounded-full bg-[#004AAD] transition-all duration-150 ease-out text-white"
          style={{
            height: '18%',
            backgroundColor: '#004AAD',
            boxShadow: '0 0 16px rgba(0, 74, 173, 0.85)',
          }}
        />

        <div className="space-y-6 relative z-10 w-full max-w-full">
          {journey.milestones.map((milestone, idx) => {
            const yearKey = milestone.year.replace(/\D/g, '').slice(0, 4) || '2020';
            const fallback = defaultFallbackCopy[yearKey] || defaultFallbackCopy['2020'];
            const cardTitle = milestone.title && milestone.title.trim() ? milestone.title : fallback.title;
            const cardSubtitle =
              milestone.subtitle && milestone.subtitle.trim() ? milestone.subtitle : fallback.subtitle;
            const cardDesc =
              milestone.desc && milestone.desc.trim() ? milestone.desc : fallback.desc;
            const cardMetrics =
              milestone.metrics && milestone.metrics.length > 0 ? milestone.metrics : fallback.metrics;
            const isLeft = idx % 2 === 0;
            const isInFocus = !!visibleCards[milestone.year];

            return (
              <div
                key={milestone.year}
                ref={(el) => {
                  cardRefs.current[milestone.year] = el;
                }}
                data-year={milestone.year}
                className={`relative flex flex-col md:flex-row items-start ${
                  isLeft ? 'md:flex-row' : 'md:flex-row-reverse'
                } pl-8 sm:pl-10 md:pl-0 w-full max-w-full min-w-0`}
              >
                <div
                  aria-hidden="true"
                  style={{
                    backgroundColor: '#004AAD',
                    boxShadow: isInFocus
                      ? '0 0 0 4px rgba(0, 74, 173, 0.25), 0 0 16px rgba(0, 74, 173, 0.9)'
                      : '0 0 6px rgba(0, 74, 173, 0.4)',
                  }}
                  className={`absolute left-4 md:left-1/2 top-6 w-4 h-4 -translate-x-1/2 rounded-full border-2 border-[#004AAD] transition-all duration-500 ${
                    isInFocus ? 'scale-125' : 'scale-100 opacity-80'
                  }`}
                />

                <div className={`w-full max-w-full min-w-0 md:w-[46%] ${isLeft ? 'md:pr-8' : 'md:pl-8'} text-left`}>
                  <div
                    className={`timeline-milestone-card ${
                      isInFocus ? 'in-focus' : isLeft ? 'hidden-left' : 'hidden-right'
                    } p-4 sm:p-6 rounded-2xl bg-[#004AAD] text-white border-2 border-white shadow-lg transition-all space-y-3 min-w-0 w-full max-w-full overflow-x-hidden`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white pb-2.5 min-w-0 max-w-full">
                      <div className="flex items-center gap-2.5 min-w-0 max-w-full">
                        <span className="px-3 py-0.5 rounded-full bg-white text-[#004AAD] text-xs sm:text-sm font-black tracking-wide shrink-0">
                          {milestone.year}
                        </span>
                        <h4 className="text-sm sm:text-base font-extrabold text-white leading-snug break-words [overflow-wrap:anywhere] min-w-0">
                          {cardTitle}
                        </h4>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-md bg-[#004AAD] text-white text-xs font-bold uppercase tracking-wider border border-white break-words [overflow-wrap:anywhere] max-w-full">
                        {cardSubtitle}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-white leading-relaxed font-medium break-words [overflow-wrap:anywhere]">
                      {cardDesc}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1 min-w-0 max-w-full">
                      {cardMetrics.map((metricBadge) => (
                        <span
                          key={metricBadge}
                          className="px-2.5 py-0.5 rounded-lg bg-white text-[#004AAD] text-xs font-extrabold tracking-wide break-words [overflow-wrap:anywhere] max-w-full"
                        >
                          ✓ {metricBadge}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const PublicWebsite: React.FC<PublicWebsiteProps> = React.memo(function PublicWebsite({
  jobs,
  applications = [],
  educationalBlogPosts = [],
  t,
  language = 'en',
  currentUser,
  showToast,
  onNavigateToPortal,
  onNavigateGateway,
  onApplyJob,
  onOpenParentRegistration,
  onOpenTutorRegistration,
  onOpenSignIn,
  selectedServiceSlug = null,
  onSelectServiceSlug,
}) {
  const handleStartParentRegistration = () => {
    if (currentUser && currentUser.role === 'tutor') {
      if (showToast) {
        showToast('error', 'You are currently signed in as a Tutor. Tutors cannot register as parents or access parent registration. Please sign out first.', 'Registration Restricted');
      }
      return;
    }
    if (currentUser && currentUser.role === 'parent') {
      if (showToast) {
        showToast('info', 'You already have an active Parent account. Please sign out first if you wish to register a separate account.', 'Already Signed In');
      }
      return;
    }
    if (currentUser && currentUser.role === 'admin') {
      if (showToast) {
        showToast('info', 'You are currently signed in as Administrator. Please sign out first to register.', 'Administrator Session');
      }
      return;
    }
    onOpenParentRegistration();
  };

  const handleStartTutorRegistration = () => {
    if (currentUser && currentUser.role === 'parent') {
      if (showToast) {
        showToast('error', 'You are currently signed in with a Parent account. Parents cannot register as tutors. Please sign out first if you wish to apply as a tutor.', 'Registration Restricted');
      }
      return;
    }
    if (currentUser && currentUser.role === 'tutor') {
      if (showToast) {
        showToast('info', 'You are already registered and signed in as a Tutor. Please sign out first if you wish to submit a new application.', 'Already Signed In');
      }
      return;
    }
    if (currentUser && currentUser.role === 'admin') {
      if (showToast) {
        showToast('info', 'You are currently signed in as Administrator. Please sign out first to register.', 'Administrator Session');
      }
      return;
    }
    onOpenTutorRegistration();
  };
  const sec = getSectionTranslations(language);
  const gw = useMemo(() => getGatewayTranslations(language), [language]);
  const cardTr = useMemo(() => getDashboardCardTranslations(language), [language]);
  const jobLabels = useMemo(() => getJobCardTranslations(language), [language]);
  const educationalLevels = useMemo(() => getLocalizedEducationalLevels(language), [language]);
  const localizedTestimonials = useMemo(() => getLocalizedTestimonials(language), [language]);
  const journey = useMemo(() => getLocalizedOurJourney(language), [language]);
  const howWeDoIt = useMemo(() => getLocalizedHowWeDoIt(language), [language]);
  // Job Board Search and Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [selectedCurriculum, setSelectedCurriculum] = useState<string>('all');

  // FAQ Accordion State
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-1');

  // Educational Levels Category Filter & Modal State
  const [selectedLevelFilter, setSelectedLevelFilter] = useState<string>('all');
  const [selectedLevelForModal, setSelectedLevelForModal] = useState<EducationalLevelItem | null>(null);

  // Newsletter Email State
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Shareable Deep-Link Copy State (used inside Service Detail modal)
  const [copiedServiceSlug, setCopiedServiceSlug] = useState<string | null>(null);
  const [activeBlogPost, setActiveBlogPost] = useState<EducationalBlogPost | null>(null);
  const blogCopy = EDUCATIONAL_BLOG_COPY[language] || EDUCATIONAL_BLOG_COPY.en;
  const publishedBlogPosts = useMemo(() => {
    return (educationalBlogPosts || [])
      .filter((post) => post && post.published !== false && post.title && post.content)
      .slice()
      .sort((a, b) => {
        const ta = Math.max(Date.parse(a.publishedAt || '') || 0, Number(a.createdAt || 0), Number(a.updatedAt || 0));
        const tb = Math.max(Date.parse(b.publishedAt || '') || 0, Number(b.createdAt || 0), Number(b.updatedAt || 0));
        return tb - ta;
      });
  }, [educationalBlogPosts]);

  // Chrome-Style Floating Section Context Popup State & Viewport Clamping
  const [sectionContextMenu, setSectionContextMenu] = useState<{
    slug: string;
    domId: string;
    label: string;
    x: number;
    y: number;
  } | null>(null);
  const [contextMenuCoords, setContextMenuCoords] = useState<{ left: number; top: number }>({ left: 16, top: 16 });
  const contextMenuRef = useRef<HTMLDivElement | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressOriginRef = useRef<{ x: number; y: number } | null>(null);
  const longPressTriggeredRef = useRef<boolean>(false);
  const dismissedByOutsideDownRef = useRef<boolean>(false);
  const lastTouchOpenTimestampRef = useRef<number>(0);

  const openSectionContextMenuAt = useCallback((sectionEl: HTMLElement, clientX: number, clientY: number, viaTouch = false) => {
    const slug = sectionEl.getAttribute('data-section-slug') || '';
    if (!slug) return;
    const domId = sectionEl.id || slug;
    const label = getSectionDisplayLabel(slug);
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
    const initialLeft = Math.max(12, Math.min(clientX, vw - 276));
    const initialTop = Math.max(12, Math.min(clientY, vh - 236));
    dismissedByOutsideDownRef.current = false;
    if (viaTouch) {
      lastTouchOpenTimestampRef.current = Date.now();
    }
    setContextMenuCoords({ left: initialLeft, top: initialTop });
    setSectionContextMenu({ slug, domId, label, x: clientX, y: clientY });
  }, []);

  useLayoutEffect(() => {
    if (!sectionContextMenu || !contextMenuRef.current || typeof window === 'undefined') return;
    const rect = contextMenuRef.current.getBoundingClientRect();
    const margin = 12;
    const maxLeft = Math.max(margin, window.innerWidth - rect.width - margin);
    const maxTop = Math.max(margin, window.innerHeight - rect.height - margin);
    const clampedLeft = Math.max(margin, Math.min(sectionContextMenu.x, maxLeft));
    const clampedTop = Math.max(margin, Math.min(sectionContextMenu.y, maxTop));
    setContextMenuCoords({ left: clampedLeft, top: clampedTop });
  }, [sectionContextMenu]);

  useEffect(() => {
    if (!sectionContextMenu || typeof window === 'undefined') return;

    const handleOutsidePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (contextMenuRef.current && target && contextMenuRef.current.contains(target)) {
        return;
      }
      // Ignore synthetic mousedown fired immediately after a mobile long-press opens the popup
      if (e.type === 'mousedown' && Date.now() - lastTouchOpenTimestampRef.current < 450) {
        return;
      }
      dismissedByOutsideDownRef.current = true;
      if (typeof window !== 'undefined') {
        window.setTimeout(() => {
          dismissedByOutsideDownRef.current = false;
        }, 350);
      }
      setSectionContextMenu(null);
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSectionContextMenu(null);
      }
    };

    const handleViewportResize = () => {
      if (!contextMenuRef.current) return;
      const rect = contextMenuRef.current.getBoundingClientRect();
      const margin = 12;
      const maxLeft = Math.max(margin, window.innerWidth - rect.width - margin);
      const maxTop = Math.max(margin, window.innerHeight - rect.height - margin);
      setContextMenuCoords((prev) => ({
        left: Math.max(margin, Math.min(prev.left, maxLeft)),
        top: Math.max(margin, Math.min(prev.top, maxTop)),
      }));
    };

    document.addEventListener('mousedown', handleOutsidePointerDown, true);
    document.addEventListener('touchstart', handleOutsidePointerDown, { capture: true, passive: true });
    document.addEventListener('keydown', handleEscape);
    window.addEventListener('resize', handleViewportResize);

    return () => {
      document.removeEventListener('mousedown', handleOutsidePointerDown, true);
      document.removeEventListener('touchstart', handleOutsidePointerDown, true);
      document.removeEventListener('keydown', handleEscape);
      window.removeEventListener('resize', handleViewportResize);
    };
  }, [sectionContextMenu]);

  const cancelLongPressTimer = useCallback(() => {
    if (longPressTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    longPressOriginRef.current = null;
  }, []);

  const handleWebsiteSectionContextMenu = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const rawTarget = e.target as Node | null;
      const target = rawTarget instanceof Element ? rawTarget : rawTarget?.parentElement || null;
      if (!target) return;
      if (target.closest('input, textarea, select, [contenteditable="true"]')) {
        return;
      }
      const sectionEl = target.closest('[data-section-slug]') as HTMLElement | null;
      if (!sectionEl) return;
      e.preventDefault();
      openSectionContextMenuAt(sectionEl, e.clientX, e.clientY);
    },
    [openSectionContextMenuAt]
  );

  const handleWebsiteSectionClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (dismissedByOutsideDownRef.current) {
        dismissedByOutsideDownRef.current = false;
        return;
      }
      if (longPressTriggeredRef.current) {
        longPressTriggeredRef.current = false;
        return;
      }
      if (e.button !== 0) return;
      const rawTarget = e.target as Node | null;
      const target = rawTarget instanceof Element ? rawTarget : rawTarget?.parentElement || null;
      if (!target) return;
      const selectedText = typeof window !== 'undefined' ? window.getSelection()?.toString()?.trim() : '';
      if (selectedText) return;
      const interactiveEl = target.closest(
        'button, a, input, textarea, select, option, label, summary, details, [role="button"], [role="link"], [role="menuitem"], [contenteditable="true"], .service-card, .job-board-card, .faq-trigger-btn, .ador-context-ignore'
      );
      if (interactiveEl) return;
      const sectionEl = target.closest('[data-section-slug]') as HTMLElement | null;
      if (!sectionEl) return;
      openSectionContextMenuAt(sectionEl, e.clientX, e.clientY);
    },
    [openSectionContextMenuAt]
  );

  const handleWebsiteSectionTouchStart = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      cancelLongPressTimer();
      longPressTriggeredRef.current = false;
      if (e.touches.length !== 1) return;
      const rawTarget = e.target as Node | null;
      const target = rawTarget instanceof Element ? rawTarget : rawTarget?.parentElement || null;
      if (!target) return;
      if (target.closest('button, a, input, textarea, select, [role="button"], [contenteditable="true"], .service-card, .job-board-card, .faq-trigger-btn, .ador-context-ignore')) {
        return;
      }
      const sectionEl = target.closest('[data-section-slug]') as HTMLElement | null;
      if (!sectionEl) return;
      const touch = e.touches[0];
      longPressOriginRef.current = { x: touch.clientX, y: touch.clientY };
      if (typeof window !== 'undefined') {
        longPressTimerRef.current = window.setTimeout(() => {
          longPressTriggeredRef.current = true;
          openSectionContextMenuAt(sectionEl, touch.clientX, touch.clientY, true);
        }, 520);
      }
    },
    [cancelLongPressTimer, openSectionContextMenuAt]
  );

  const handleWebsiteSectionTouchMove = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (!longPressOriginRef.current || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const dx = Math.abs(touch.clientX - longPressOriginRef.current.x);
      const dy = Math.abs(touch.clientY - longPressOriginRef.current.y);
      if (dx > 10 || dy > 10) {
        cancelLongPressTimer();
      }
    },
    [cancelLongPressTimer]
  );

  const handleCopyContextSectionLink = async () => {
    if (!sectionContextMenu) return;
    const { slug } = sectionContextMenu;
    const shareUrl = buildCanonicalSectionShareUrl(slug);
    await copyTextToClipboard(shareUrl);
    pushDeepLinkState({ section: slug });
    showToast?.('success', 'Section link copied', 'Section Link Copied');
    setSectionContextMenu(null);
  };

  const handleGoToContextSection = () => {
    if (!sectionContextMenu) return;
    const { slug, domId } = sectionContextMenu;
    pushDeepLinkState({ section: slug });
    setSectionContextMenu(null);
    scrollToWebsiteSection(domId, { highlight: true });
  };

  const handleJumpToTopFromMenu = () => {
    setSectionContextMenu(null);
    pushDeepLinkState({});
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleShareContextSectionLink = async () => {
    if (!sectionContextMenu) return;
    const { slug, label } = sectionContextMenu;
    const shareUrl = buildCanonicalSectionShareUrl(slug);
    pushDeepLinkState({ section: slug });
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${label} — Ador Tutorial Center`,
          url: shareUrl,
        });
        setSectionContextMenu(null);
        return;
      } catch (err: any) {
        if (err && err.name === 'AbortError') {
          setSectionContextMenu(null);
          return;
        }
      }
    }
    await copyTextToClipboard(shareUrl);
    showToast?.('success', 'Section link copied', 'Section Link Copied');
    setSectionContextMenu(null);
  };

  const specializedServicesList = useMemo(() => {
    const lang = language || 'en';
    const techData = getLocalizedProgramChips('tech', lang);
    const langData = getLocalizedProgramChips('lang', lang);

    return [
      {
        id: 'curriculum',
        slug: 'curriculum',
        title: MULTILINGUAL_SERVICES[0]?.title[lang] || MULTILINGUAL_SERVICES[0]?.title.en || 'Educational Curriculum & Pathways',
        desc: lang === 'am' 
          ? 'ከኪንደርጋርተን እስከ ዩኒቨርሲቲ ለመደበኛ የኢትዮጵያ ካሪኩለም እና ለዓለም አቀፍ ካሪኩለም የተሟላ ግላዊ የቤት ውስጥ እና የኦንላይን ትምህርት ድጋፍ።'
          : `${t.kgToUniversity} - Comprehensive personalized tutoring covering Ethiopian National Curriculum and International Curriculum with diagnostic baseline placement.`,
        categoryBadge: lang === 'am' ? 'የተማሪ ካሪኩለም' : 'Curriculum Pathways',
        badgeText: `${t.kgToUniversity} Certified`,
        IconComponent: BookOpen,
        image: 'https://www.gsineducation.com/wp-content/uploads/2023/08/Start-an-Overseas-Education-Consultancy-1-1200x675-1.jpeg',
        fallbackImage: resolveBundledAssetUrl('/hero-library.jpg'),
        tags: ['National Curriculum', 'International Curriculum', t.kgToUniversity],
      },
      {
        id: 'exam_prep',
        slug: 'exam-prep',
        title: MULTILINGUAL_SERVICES[1]?.title[lang] || MULTILINGUAL_SERVICES[1]?.title.en || 'Exam Preparation & Board Testing',
        desc: lang === 'am'
          ? 'ለ6ኛ፣ 8ኛ እና 12ኛ ክፍል ሀገር አቀፍና ክልል አቀፍ ፈተናዎች እንዲሁም ለዓለም አቀፍ ቼክፖይንት ቦርድ ፈተናዎች ጥብቅ የፈተና ዝግጅትና ክለሳ።'
          : 'Rigorous past-paper drills, mock exams, and targeted coaching for Grades 6, 8, and 12 National Exams, ESSLCE, and International Checkpoint board tests.',
        categoryBadge: lang === 'am' ? 'የፈተና ዝግጅት' : 'Exam Excellence',
        badgeText: '98.4% Exam Pass Rate',
        IconComponent: CheckCircle2,
        image: resolveBundledAssetUrl(MULTILINGUAL_SERVICES[1]?.image || SERVICE_CARD_IMAGES.exam_prep.primary),
        fallbackImage: resolveBundledAssetUrl(MULTILINGUAL_SERVICES[1]?.fallbackImage || SERVICE_CARD_IMAGES.exam_prep.fallback),
        tags: ['Grade 12 ESSLCE', 'Grade 8 Ministry', 'Grade 6 Regional', 'Checkpoint Exam'],
      },
      {
        id: 'digital',
        slug: 'digital',
        title: t.serviceComputerTitle || 'Computer & Digital Literacy Training',
        desc: t.serviceComputerDesc || 'Practical training in ICT fundamentals, programming (Python, Scratch, Web Development), Microsoft Office, Google Workspace, Data Literacy, and safe AI tool usage.',
        categoryBadge: t.serviceTagComputer || 'Programming & IT',
        badgeText: techData.badge,
        IconComponent: Laptop,
        image: resolveBundledAssetUrl(MULTILINGUAL_SERVICES[2]?.image || SERVICE_CARD_IMAGES.digital.primary),
        fallbackImage: resolveBundledAssetUrl(MULTILINGUAL_SERVICES[2]?.fallbackImage || SERVICE_CARD_IMAGES.digital.fallback),
        imageAlt: 'Ador Tutorial Center tutor guiding students with a laptop during Digital Literacy and Computer Skills training',
        tags: techData.chips,
      },
      {
        id: 'languages',
        slug: 'languages',
        title: t.serviceLanguageTitle || 'Global Language & Fluency Training',
        desc: t.serviceLanguageDesc || 'Immersive multilingual communication: English Fluency, IELTS/TOEFL Prep, Academic Writing, Conversational French, Arabic, Mandarin, German, and Ethiopian national languages.',
        categoryBadge: t.serviceTagLanguage || 'Language & IELTS',
        badgeText: langData.badge,
        IconComponent: Languages,
        image: 'https://languageadvantage.ca/wp-content/uploads/2025/06/Specific-Language-Qualification-%CE%93Co-Code-P.png',
        fallbackImage: resolveBundledAssetUrl('/service-language.png'),
        tags: langData.chips,
      },
      {
        id: 'special_needs',
        slug: 'special-needs',
        title: MULTILINGUAL_SERVICES[4]?.title[lang] || MULTILINGUAL_SERVICES[4]?.title.en || 'Special Needs Education Support',
        desc: lang === 'am'
          ? 'ለልዩ ፍላጎት ተማሪዎች የተሰጠ አጋዥ፣ ታጋሽ እና ሙያዊ የ1-ለ-1 ትምህርታዊ ድጋፍ (Down\'s syndrome እና ሌሎች የትምህርት ዘርፎች)።'
          : 'Dedicated, compassionate 1-on-1 specialized learning support for children with diverse developmental needs, Down\'s syndrome, and specialized learning accommodations.',
        categoryBadge: lang === 'am' ? 'ልዩ ፍላጎት ትምህርት' : 'Special Needs',
        badgeText: '1-on-1 Inclusive Care',
        IconComponent: HeartHandshake,
        image: resolveBundledAssetUrl(MULTILINGUAL_SERVICES[4]?.image || SERVICE_CARD_IMAGES.special_needs.primary),
        fallbackImage: resolveBundledAssetUrl(MULTILINGUAL_SERVICES[4]?.fallbackImage || SERVICE_CARD_IMAGES.special_needs.fallback),
        imageAlt: 'Ador Tutorial Center instructor supporting a student with educational puzzle pieces and learning blocks during Special Needs Education',
        tags: ['Specialized Support', 'Down\'s Syndrome', 'Inclusive Learning', '1-on-1 Care'],
      },
      {
        id: 'spiritual',
        slug: 'spiritual',
        title: MULTILINGUAL_SERVICES[5]?.title[lang] || MULTILINGUAL_SERVICES[5]?.title.en || 'Spiritual & Religious Studies',
        desc: lang === 'am'
          ? 'ባህላዊ የአብነት ትምህርት (ግዕዝ)፣ ጥልቅ የመፅሐፍ ቅዱስ ጥናት እና የቁርአን (ተጅዊድ) ትምህርት በብቁ ሊቃውንት።'
          : 'Traditional Orthodox Church education (Abnet and Ge\'ez), comprehensive Bible study, and Quranic recitation with Tajweed instruction by qualified scholars.',
        categoryBadge: lang === 'am' ? 'መንፈሳዊ ትምህርት' : 'Spiritual Studies',
        badgeText: 'Qualified Scholars',
        IconComponent: BookOpen,
        image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTFJHN1RhTtOmSGxMUgOzlLZ6YsRdWxyS9a_qgPoww2nUpUejFKe_wbZQOy&s=10',
        fallbackImage: resolveBundledAssetUrl('/service-ethics.png'),
        tags: ['Abnet & Ge\'ez', 'Bible Study', 'Quran & Tajweed', 'Islamic Studies'],
      },
      {
        id: 'arts',
        slug: 'arts',
        title: MULTILINGUAL_SERVICES[6]?.title[lang] || MULTILINGUAL_SERVICES[6]?.title.en || 'Arts, Music & Traditional Instruments',
        desc: lang === 'am'
          ? 'በባህላዊ የሙዚቃ መሳሪያዎች (ክራር፣ መሰንቆ)፣ በዘመናዊ ጊታር እና ፒያኖ እንዲሁም በስዕል እና ጥበብ ባለሙያዎች የሚሰጥ ሙያዊ ስልጠና።'
          : 'Professional coaching in traditional Ethiopian instruments (Kirar, Masinko), modern acoustic/electric guitar, electronic keyboard/piano, drawing, and fine art.',
        categoryBadge: lang === 'am' ? 'እደጥበባት እና ሙዚቃ' : 'Arts & Music',
        badgeText: 'Master Instructors',
        IconComponent: Code2,
        image: 'https://assets.westdean.ac.uk/cdn-cgi/image/fit=crop%2Cformat=jpeg%2Cbackground=%23efefef%2Cquality=85%2Cwidth=800%2Cheight=600%2Ctrim=0%3B71%3B0%3B70/images/original/38123-img-0001.jpg',
        fallbackImage: resolveBundledAssetUrl('/hero-tutor.jpg'),
        tags: ['Kirar Lyre', 'Masinko', 'Guitar & Piano', 'Fine Art & Drawing'],
      },
      {
        id: 'psychological',
        slug: 'psychological',
        title: MULTILINGUAL_SERVICES[7]?.title[lang] || MULTILINGUAL_SERVICES[7]?.title.en || 'Psychological Support & Mentorship',
        desc: lang === 'am'
          ? 'ተማሪዎች በራስ መተማመን እንዲያዳብሩ፣ የትምህርት ተነሳሽነት እንዲኖራቸው እና የፈተና ስጋት/ጭንቀት እንዲቋቋሙ የሚደረግ የስነ-ልቦና ድጋፍ።'
          : 'Fostering self-confidence, academic motivation, time management, emotional intelligence, and specialized exam anxiety counseling for students.',
        categoryBadge: lang === 'am' ? 'ስነ-ልቦና ድጋፍ' : 'Mentorship',
        badgeText: 'Student Wellbeing',
        IconComponent: HeartHandshake,
        image: 'https://images.ctfassets.net/23f90xeuxe4g/5rxX10WQsajiWoThEr4dMf/2903a1efbcef7b9f171346a0e2749a6d/person-in-therapy-session-3.jpg?w=1920&fm=webp&q=90',
        fallbackImage: resolveBundledAssetUrl('/team-advisor.jpg'),
        tags: ['Self-Confidence', 'Academic Motivation', 'Exam Anxiety Counseling', 'Mentorship'],
      },
    ];
  }, [language, t]);

  const activeServiceDetail = useMemo(() => {
    if (!selectedServiceSlug) return null;
    const norm = getServiceSlug(selectedServiceSlug);
    return specializedServicesList.find(s => s.slug === norm || s.id.toLowerCase() === norm) || null;
  }, [selectedServiceSlug, specializedServicesList]);

  const handleCopyServiceDeepLink = async (slug: string, title?: string) => {
    const url = buildDeepLinkUrl({ service: slug });
    await copyTextToClipboard(url);
    setCopiedServiceSlug(slug);
    showToast?.('success', `Shareable link copied for ${title || 'program'}.`, 'Service Link Copied');
    setTimeout(() => setCopiedServiceSlug(prev => (prev === slug ? null : prev)), 2500);
  };

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const registerSectionRef = useRef<HTMLElement | null>(null);
  const [registerInView, setRegisterInView] = useState(false);
  const [gridPhase, setGridPhase] = useState<'scattered' | 'gathering' | 'settled'>('scattered');

  useEffect(() => {
    const regEl = registerSectionRef.current;
    if (!regEl) return;
    if (typeof IntersectionObserver === 'undefined') {
      setRegisterInView(true);
      setGridPhase('settled');
      return;
    }
    let settleTimer: ReturnType<typeof setTimeout> | null = null;
    let wasIntersecting = false;

    const triggerGather = () => {
      setRegisterInView(true);
      setGridPhase('gathering');
      if (settleTimer) clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        setGridPhase('settled');
      }, 120);
    };

    const initialRect = regEl.getBoundingClientRect();
    if (initialRect.top < window.innerHeight - 20 && initialRect.bottom > 0) {
      wasIntersecting = true;
      triggerGather();
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!wasIntersecting) {
            wasIntersecting = true;
            triggerGather();
          }
        } else if (wasIntersecting) {
          wasIntersecting = false;
          if (settleTimer) {
            clearTimeout(settleTimer);
            settleTimer = null;
          }
          setGridPhase('scattered');
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
    );
    obs.observe(regEl);
    return () => {
      if (settleTimer) clearTimeout(settleTimer);
      obs.disconnect();
    };
  }, []);

  // Auto-scrolling horizontal track for Specialized Services (scrolls automatically when user arrives)
  const servicesScrollRef = useRef<HTMLDivElement>(null);
  const isServiceModalOpenRef = useRef(false);
  isServiceModalOpenRef.current = Boolean(activeServiceDetail);
  const isSectionMenuOpenRef = useRef(false);
  isSectionMenuOpenRef.current = Boolean(sectionContextMenu);

  useEffect(() => {
    const el = servicesScrollRef.current;
    if (!el) return;

    let animationFrameId: number | null = null;
    let scrollDirection = 1;
    let isUserHovering = false;
    let autoScrollActive = false;

    const stopLoop = () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    };

    const step = () => {
      animationFrameId = null;
      if (!autoScrollActive || isUserHovering || isServiceModalOpenRef.current || !el) {
        return;
      }
      if (!isSectionMenuOpenRef.current) {
        const maxScroll = el.scrollWidth - el.clientWidth;
        if (maxScroll > 10) {
          el.scrollLeft += scrollDirection * 0.85;
          if (el.scrollLeft >= maxScroll - 2) {
            scrollDirection = -1;
          } else if (el.scrollLeft <= 2) {
            scrollDirection = 1;
          }
        }
      }
      animationFrameId = requestAnimationFrame(step);
    };

    const startLoopIfEligible = () => {
      if (autoScrollActive && !isUserHovering && !isServiceModalOpenRef.current && animationFrameId === null) {
        animationFrameId = requestAnimationFrame(step);
      }
    };

    const onMouseEnter = () => {
      isUserHovering = true;
      stopLoop();
    };
    const onMouseLeave = () => {
      isUserHovering = false;
      startLoopIfEligible();
    };
    const onTouchStart = () => {
      isUserHovering = true;
      stopLoop();
    };
    const onTouchEnd = () => {
      isUserHovering = false;
      startLoopIfEligible();
    };

    el.addEventListener('mouseenter', onMouseEnter, { passive: true });
    el.addEventListener('mouseleave', onMouseLeave, { passive: true });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchend', onTouchEnd, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          autoScrollActive = entry.isIntersecting;
          if (autoScrollActive) {
            startLoopIfEligible();
          } else {
            stopLoop();
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      stopLoop();
      el.removeEventListener('mouseenter', onMouseEnter);
      el.removeEventListener('mouseleave', onMouseLeave);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchend', onTouchEnd);
    };
  }, []);

  // Scroll Specialized Service card horizontally into view when deep-linked via ?service=<slug>
  useEffect(() => {
    if (!selectedServiceSlug) return;
    const normSlug = getServiceSlug(selectedServiceSlug);
    const servicesEl = document.getElementById('services');
    if (servicesEl) {
      scrollToWebsiteSection('services', { highlight: true });
    }
    const timer = setTimeout(() => {
      const track = servicesScrollRef.current;
      if (!track) return;
      const targetCard = track.querySelector(`[data-service-slug="${normSlug}"]`) as HTMLElement | null;
      if (targetCard) {
        const leftOffset = Math.max(0, targetCard.offsetLeft - (track.clientWidth - targetCard.clientWidth) / 2);
        track.scrollTo({ left: leftOffset, behavior: 'smooth' });
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [selectedServiceSlug]);

  const scrollServices = (direction: 'left' | 'right') => {
    if (servicesScrollRef.current) {
      const scrollAmount = servicesScrollRef.current.clientWidth * 0.75;
      servicesScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Extract unique subjects, locations, grades & curriculums for filter dropdowns
  const availableSubjects = useMemo(() => {
    const set = new Set<string>();
    jobs.forEach(j => {
      (j.subject || '').split(/[,&/]/).forEach(s => {
        const trimmed = s.trim();
        if (trimmed) set.add(trimmed);
      });
    });
    return Array.from(set);
  }, [jobs]);

  const availableLocations = useMemo(() => {
    const set = new Set<string>();
    jobs.forEach(j => {
      const locJob = getLocalizedJob(j, language);
      const loc = (locJob.location || j.location || '').split(',')[0].trim();
      if (loc) set.add(loc);
    });
    return Array.from(set);
  }, [jobs, language]);

  const availableGrades = useMemo(() => {
    const set = new Set<string>();
    jobs.forEach(j => {
      const g = (j.grade || '').trim();
      if (g) set.add(g);
    });
    return Array.from(set);
  }, [jobs]);

  const availableCurriculums = useMemo(() => {
    return [
      'Ethiopian National Curriculum',
      'Cambridge IGCSE',
      'International Baccalaureate (IB)',
      'American Curriculum / AP / SAT',
    ];
  }, []);

  // Filtered Jobs (Only display active 'open' jobs on the live public job board; assigned/closed jobs are archived immediately)
  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const seenIds = new Set<string>();
    return jobs.filter(j => {
      if (!j || !j.id || seenIds.has(String(j.id))) return false;
      seenIds.add(String(j.id));
      const normJobStatus = j.status ? String(j.status).trim().toLowerCase() : 'open';
      if (j.isClosed === true || !['published', 'open', 'active'].includes(normJobStatus)) return false;
      const locJob = getLocalizedJob(j, language);
      const combinedText = [
        j.title,
        j.subject,
        j.grade,
        j.location,
        j.deliveryMode,
        j.description,
        j.requirements,
        j.experience,
        j.paymentModel,
        j.statusBadge,
        j.schedule,
        j.curriculum,
        locJob.title,
        locJob.subject,
        locJob.grade,
        locJob.location,
        locJob.description,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const matchesSearch = !q || combinedText.includes(q);

      const matchesSubject =
        selectedSubject === 'all' ||
        (j.subject || '').toLowerCase().includes(selectedSubject.toLowerCase()) ||
        (locJob.subject || '').toLowerCase().includes(selectedSubject.toLowerCase()) ||
        combinedText.includes(selectedSubject.toLowerCase());

      const matchesLocation =
        selectedLocation === 'all' ||
        (j.location || '').toLowerCase().includes(selectedLocation.toLowerCase()) ||
        (locJob.location || '').toLowerCase().includes(selectedLocation.toLowerCase());

      const matchesGrade =
        selectedGrade === 'all' ||
        (j.grade || '').toLowerCase().includes(selectedGrade.toLowerCase()) ||
        (locJob.grade || '').toLowerCase().includes(selectedGrade.toLowerCase());

      const inferredCurr = (
        j.curriculum ||
        (combinedText.includes('igcse') || combinedText.includes('cambridge') || combinedText.includes('british')
          ? 'Cambridge IGCSE'
          : combinedText.includes('ib ') || combinedText.includes('baccalaureate')
          ? 'International Baccalaureate (IB)'
          : combinedText.includes('american') || combinedText.includes('sat') || combinedText.includes('ap ')
          ? 'American Curriculum / AP / SAT'
          : 'Ethiopian National Curriculum')
      ).toLowerCase();

      const matchesCurriculum =
        selectedCurriculum === 'all' ||
        (() => {
          const cLower = selectedCurriculum.toLowerCase();
          if (cLower.includes('cambridge') || cLower.includes('igcse')) {
            return inferredCurr.includes('cambridge') || inferredCurr.includes('igcse') || combinedText.includes('cambridge') || combinedText.includes('igcse');
          }
          if (cLower.includes('ib') || cLower.includes('baccalaureate')) {
            return inferredCurr.includes('ib') || inferredCurr.includes('baccalaureate') || combinedText.includes('baccalaureate');
          }
          if (cLower.includes('american') || cLower.includes('sat')) {
            return inferredCurr.includes('american') || combinedText.includes('american') || combinedText.includes('sat') || combinedText.includes('ap ');
          }
          if (cLower.includes('ethiopian') || cLower.includes('national')) {
            return (
              inferredCurr.includes('ethiopian') ||
              inferredCurr.includes('national') ||
              combinedText.includes('ethiopian') ||
              combinedText.includes('national') ||
              combinedText.includes('ministry') ||
              (/grade\s*([1-9]|1[0-2])\b/i.test(combinedText) &&
                !inferredCurr.includes('cambridge') &&
                !inferredCurr.includes('igcse') &&
                !inferredCurr.includes('baccalaureate'))
            );
          }
          return inferredCurr.includes(cLower) || combinedText.includes(cLower);
        })();

      return matchesSearch && matchesSubject && matchesLocation && matchesGrade && matchesCurriculum;
    });
  }, [jobs, applications, searchQuery, selectedSubject, selectedLocation, selectedGrade, selectedCurriculum, language]);

  // Filtered Educational Levels
  const filteredLevels = useMemo(() => {
    if (selectedLevelFilter === 'all') return educationalLevels;
    const filter = selectedLevelFilter.toLowerCase();
    return educationalLevels.filter(l => {
      if (filter === 'foundations') return l.id === 'early-years';
      if (filter === 'ministry') return l.id === 'grade-6-prep' || l.id === 'grade-7-8-prep';
      if (filter === 'secondary') return l.id === 'secondary-9-10';
      if (filter === 'university') return l.id === 'university-prep-11-12';
      if (filter === 'international') return l.id === 'international-curricula';
      return l.badge.toLowerCase().includes(filter);
    });
  }, [educationalLevels, selectedLevelFilter]);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubscribed(true);
      setTimeout(() => setNewsletterSubscribed(false), 5000);
      setNewsletterEmail('');
    }
  };

  // Helper to retrieve translated FAQ item
  const getFaqQ = (faq: typeof OFFICIAL_FAQS[0]) => {
    const key = faq.questionKey as keyof TranslationDictionary;
    return (t[key] as string) || faq.question;
  };

  const getFaqA = (faq: typeof OFFICIAL_FAQS[0]) => {
    const key = faq.answerKey as keyof TranslationDictionary;
    return (t[key] as string) || faq.answer;
  };

  // Helper to retrieve translated testimonial text
  const getTestimonialText = (item: LocalizedTestimonial | typeof TESTIMONIALS[0]) => {
    if ('quote' in item && item.quote) {
      return item.quote;
    }
    const key = item.textKey as keyof TranslationDictionary;
    return (t[key] as string) || ('text' in item ? (item as any).text : '');
  };

  return (
    <div
      className="space-y-16 pb-12 w-full max-w-full overflow-x-hidden"
      onContextMenu={handleWebsiteSectionContextMenu}
      onClick={handleWebsiteSectionClick}
      onTouchStart={handleWebsiteSectionTouchStart}
      onTouchMove={handleWebsiteSectionTouchMove}
      onTouchEnd={cancelLongPressTimer}
      onTouchCancel={cancelLongPressTimer}
    >
      {/* 1. HERO SECTION: Photographic Subject on the Left & Clean Non-Overlapping Text, Pill Badges & CTA Container (Side-by-Side on Mobile & Desktop) */}
      <section 
        id="home"
        data-section-slug="hero"
        ref={heroSectionRef}
        className="hero-fullbleed-banner relative rounded-2xl md:rounded-3xl scroll-mt-24 bg-[#004AAD] text-white grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-stretch md:flex md:flex-row md:items-stretch md:min-h-[540px] lg:min-h-[580px] overflow-hidden overflow-x-hidden border-2 border-white dark:border-white gpu-accelerated w-full max-w-full"
      >
        {/* 1. Left Photographic Subject Container (Side-by-Side on Mobile & Desktop — Zero Text Overlap on Tutor's Face) */}
        <div className="hero-portrait-col relative w-full h-full min-h-[215px] md:w-5/12 lg:w-5/12 md:h-auto overflow-hidden shrink-0 z-0 bg-[#004AAD] text-white min-w-0">
          <img
            src="https://images.pexels.com/photos/12902926/pexels-photo-12902926.jpeg?auto=compress&cs=tinysrgb&w=1280&fm=webp"
            srcSet="https://images.pexels.com/photos/12902926/pexels-photo-12902926.jpeg?auto=compress&cs=tinysrgb&w=640&fm=webp 640w, https://images.pexels.com/photos/12902926/pexels-photo-12902926.jpeg?auto=compress&cs=tinysrgb&w=960&fm=webp 960w, https://images.pexels.com/photos/12902926/pexels-photo-12902926.jpeg?auto=compress&cs=tinysrgb&w=1280&fm=webp 1280w"
            sizes="(max-width: 767px) 42vw, 45vw"
            alt="Ador Tutorial Center Certified Educator"
            width={1280}
            height={960}
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover object-[center_14%] md:object-[center_18%] block"
          />
          {/* Subtle Right Seam Feather Across Mobile & Desktop Side-by-Side Split */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-5 md:w-12 bg-gradient-to-l from-[#004AAD] to-transparent"
          />
        </div>

        {/* 2. Content, Pill Badges & CTA Container (Right Column on Mobile & Desktop — Never Overlaps Tutor's Face) */}
        <div className="hero-overlay-content relative z-10 w-full max-w-full md:w-7/12 lg:w-7/12 bg-[#004AAD] px-2.5 py-3 sm:px-5 sm:py-5 md:py-10 md:px-8 lg:py-12 lg:px-10 flex flex-col justify-center items-start gap-y-2 sm:gap-y-3 md:gap-y-4 text-white min-w-0 overflow-x-hidden">
          {/* Pill Badge */}
          <div className="ador-white-pill hero-slide-in-right inline-flex items-center max-w-full min-w-0 px-2 py-1 md:px-3.5 md:py-1.5 rounded-md md:rounded-lg bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white text-[10px] sm:text-xs md:text-sm font-extrabold border border-white md:border-2 tracking-wide self-start text-balance break-words">
            <span className="break-words min-w-0">{t.heroBadge}</span>
          </div>

          {/* Hero Typography Sliding In From the Right */}
          <div className="hero-title-group space-y-1 sm:space-y-1.5 md:space-y-2.5 text-left w-full max-w-full min-w-0">
            <HeroSlideRightHeadline text={t.heroMainTitle} />
            <div className="border-t border-white md:border-t-2 pt-1.5 md:pt-2 min-w-0 max-w-full">
              <h2 
                className="hero-sub-title hero-slide-in-right-delay-1 text-[11px] sm:text-sm md:text-lg lg:text-xl font-extrabold text-white leading-snug tracking-normal text-left break-words max-w-full"
                style={{ fontFamily: "'Plus Jakarta Sans', 'Poppins', sans-serif", color: '#FFFFFF' }}
              >
                {t.heroSecondaryTitle}
              </h2>
            </div>
          </div>

          {/* Hero Tagline / Description */}
          <p 
            className="hero-desc-text hero-slide-in-right-delay-2 text-[10px] sm:text-xs md:text-sm font-semibold leading-snug md:leading-relaxed text-left text-white break-words max-w-full"
            style={{ color: '#FFFFFF' }}
          >
            {t.heroSubtitle}
          </p>

          {/* Call-to-Action Buttons */}
          <div className="hero-btn-group hero-slide-in-right-delay-2 grid grid-cols-2 md:flex md:flex-wrap items-center justify-start gap-1.5 sm:gap-2 md:gap-3 pt-0.5 md:pt-1 w-full max-w-full min-w-0">
            <button
              id="hero-request-tutor-btn"
              onClick={handleStartParentRegistration}
              className="hero-action-btn group px-2 md:px-4 rounded-lg md:rounded-xl bg-white dark:bg-[#004AAD] hover:bg-[#004AAD] dark:hover:bg-[#004AAD] text-[#004AAD] dark:text-white hover:text-white font-extrabold text-[10px] sm:text-xs md:text-sm transition-all duration-200 cursor-pointer flex items-center justify-center gap-1 md:gap-2 border border-white md:border-2 max-w-full min-w-0"
              title={t.requestTutorBtn || 'Request a Tutor'}
              aria-label={t.requestTutorBtn || 'Request a Tutor'}
            >
              <UserPlus className="w-3 h-3 md:w-4 md:h-4 shrink-0" />
              <span className="break-words">{t.requestTutorBtn || 'Request a Tutor'}</span>
            </button>

            <button
              id="hero-apply-educator-btn"
              onClick={handleStartTutorRegistration}
              className="hero-action-btn group px-2 md:px-4 rounded-lg md:rounded-xl bg-[#004AAD] dark:bg-[#004AAD] hover:bg-[#004AAD] dark:hover:bg-[#004AAD] text-white dark:text-white font-extrabold text-[10px] sm:text-xs md:text-sm transition-all duration-200 cursor-pointer flex items-center justify-center gap-1 md:gap-2 border border-white md:border-2 max-w-full min-w-0"
              title={t.applyTutorBtn || 'Apply as an Educator'}
              aria-label={t.applyTutorBtn || 'Apply as an Educator'}
            >
              <Briefcase className="w-3 h-3 md:w-4 md:h-4 shrink-0" />
              <span className="break-words">{t.applyTutorBtn || 'Apply as an Educator'}</span>
            </button>

            <a
              id="hero-specialized-services-btn"
              href={buildDeepLinkRelativePath({ section: 'specialized-services' })}
              onClick={(e) => {
                e.preventDefault();
                pushDeepLinkState({ section: 'specialized-services' });
                scrollToWebsiteSection('services', { highlight: true });
              }}
              className="hero-action-btn group px-2 md:px-4 rounded-lg md:rounded-xl bg-[#004AAD] dark:bg-[#004AAD] hover:bg-[#004AAD] dark:hover:bg-[#004AAD] text-white dark:text-white font-extrabold text-[10px] sm:text-xs md:text-sm transition-all duration-200 flex items-center justify-center gap-1 md:gap-2 border border-white md:border-2 max-w-full min-w-0"
              aria-label={t.servicesSectionHeading}
            >
              <span className="break-words">{t.servicesSectionHeading}</span>
            </a>

            <button
              id="hero-unified-signin-btn"
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (currentUser && currentUser.role !== 'guest') {
                  onNavigateToPortal(currentUser.role as 'parent' | 'tutor' | 'admin');
                } else if (onOpenSignIn) {
                  onOpenSignIn();
                } else if (onNavigateGateway) {
                  onNavigateGateway('parent-portal');
                }
              }}
              className="hero-action-btn group px-2 md:px-4 rounded-lg md:rounded-xl bg-white dark:bg-[#004AAD] hover:bg-[#004AAD] dark:hover:bg-[#004AAD] text-[#004AAD] dark:text-white hover:text-white font-extrabold text-[10px] sm:text-xs md:text-sm transition-all duration-200 cursor-pointer flex items-center justify-center gap-1 md:gap-2 border border-white md:border-2 max-w-full min-w-0"
              title={t.signIn}
              aria-label={t.signIn}
            >
              <LogIn className="w-3 h-3 md:w-4 md:h-4 shrink-0" />
              <span className="break-words">{t.signIn}</span>
            </button>
          </div>

          {/* 4 Statistics Metrics (100%, KG - University, 98.4%, 1-on-1) — 2x2 Grid on Mobile, 4-Across on Desktop */}
          <div className="hero-stats-bar hero-slide-in-right-delay-3 pt-2 md:pt-3.5 border-t border-white md:border-t-2 grid grid-cols-2 md:grid-cols-4 gap-1.5 md:gap-3 text-xs !text-white w-full max-w-full text-left min-w-0">
            <div className="hero-stat-tile p-1.5 md:p-2.5 rounded-lg md:rounded-xl border border-white/80 bg-[#004AAD] !text-white min-w-0 max-w-full overflow-hidden">
              <p className="hero-stat-num text-[11px] sm:text-xs md:text-base lg:text-lg font-black !text-white leading-tight break-words" style={{ color: '#FFFFFF' }}>100%</p>
              <p className="hero-stat-desc text-[9px] sm:text-xs md:text-sm font-bold !text-white mt-0.5 leading-snug break-words" style={{ color: '#FFFFFF' }}>{t.statVetted}</p>
            </div>

            <div className="hero-stat-tile p-1.5 md:p-2.5 rounded-lg md:rounded-xl border border-white/80 bg-[#004AAD] !text-white min-w-0 max-w-full overflow-hidden">
              <p className="hero-stat-num text-[11px] sm:text-xs md:text-base lg:text-lg font-black !text-white leading-tight break-words" style={{ color: '#FFFFFF' }}>{t.statKgUniversity || 'KG - University'}</p>
              <p className="hero-stat-desc text-[9px] sm:text-xs md:text-sm font-bold !text-white mt-0.5 leading-snug break-words" style={{ color: '#FFFFFF' }}>{t.statLevels}</p>
            </div>

            <div className="hero-stat-tile p-1.5 md:p-2.5 rounded-lg md:rounded-xl border border-white/80 bg-[#004AAD] !text-white min-w-0 max-w-full overflow-hidden">
              <p className="hero-stat-num text-[11px] sm:text-xs md:text-base lg:text-lg font-black !text-white leading-tight break-words" style={{ color: '#FFFFFF' }}>98.4%</p>
              <p className="hero-stat-desc text-[9px] sm:text-xs md:text-sm font-bold !text-white mt-0.5 leading-snug break-words" style={{ color: '#FFFFFF' }}>{t.statRetention || t.statPassRate}</p>
            </div>
            <div className="hero-stat-tile p-1.5 md:p-2.5 rounded-lg md:rounded-xl border border-white md:border-2 bg-[#004AAD] dark:bg-[#004AAD] !text-white shadow-xs min-w-0 max-w-full overflow-hidden">
              <p className="hero-stat-num text-[11px] sm:text-xs md:text-base lg:text-lg font-black !text-white leading-tight break-words" style={{ color: '#FFFFFF' }}>1-on-1</p>
              <p className="hero-stat-desc text-[9px] sm:text-xs md:text-sm font-bold !text-white mt-0.5 leading-snug break-words" style={{ color: '#FFFFFF' }}>{t.statMethod || t.statReports}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SPECIALIZED SERVICES (Automatic Continuous Horizontal Auto-Scroll Marquee & High-Contrast Two-Tone Legibility) */}
      <section id="services" data-section-slug="specialized-services" className="space-y-6 scroll-mt-28 animate-multi-up w-full max-w-full overflow-x-hidden">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-[#004AAD] dark:border-white pb-5 min-w-0 max-w-full">
          <div className="space-y-1 min-w-0 max-w-full">
            <h2 className="text-xl sm:text-3xl font-black text-[#004AAD] dark:text-white tracking-tight break-words [overflow-wrap:anywhere]">
              {t.servicesSectionHeading}
            </h2>
            <p className="text-xs sm:text-sm text-[#004AAD] dark:text-white font-medium max-w-2xl leading-relaxed break-words [overflow-wrap:anywhere]">
              {t.servicesSectionSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 min-w-0 max-w-full">
            <button
              type="button"
              onClick={() => scrollServices('left')}
              aria-label="Scroll Specialized Services Left"
              className="ador-white-btn w-10 h-10 rounded-xl bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border-2 border-[#004AAD] dark:border dark:border-white hover:bg-[#004AAD] dark:hover:bg-[#004AAD] hover:text-white dark:hover:border-white flex items-center justify-center transition-colors shadow-xs cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollServices('right')}
              aria-label="Scroll Specialized Services Right"
              className="ador-white-btn w-10 h-10 rounded-xl bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border-2 border-[#004AAD] dark:border dark:border-white hover:bg-[#004AAD] dark:hover:bg-[#004AAD] hover:text-white dark:hover:border-white flex items-center justify-center transition-colors shadow-xs cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              onClick={handleStartParentRegistration}
              className="px-4 py-2.5 rounded-xl bg-[#004AAD] dark:bg-[#004AAD] hover:bg-[#004AAD] dark:hover:bg-[#004AAD] text-white dark:text-white font-bold text-xs sm:text-sm transition-colors shadow-xs shrink-0 cursor-pointer border-2 border-white dark:border dark:border-white dark:hover:border-white break-words [overflow-wrap:anywhere]"
            >
              {t.serviceEnrollBtn}
            </button>
          </div>
        </div>

        {/* Continuous Horizontal Auto-Scrolling Marquee Track */}
        <div
          ref={servicesScrollRef}
          className="flex items-stretch gap-6 overflow-x-auto pb-4 pt-1 no-scrollbar select-none"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {[0, 1].map((passIdx) => (
            <React.Fragment key={passIdx}>
              {specializedServicesList.map((service) => {
                const IconComp = service.IconComponent;
                const isSelected = activeServiceDetail?.slug === service.slug;
                return (
                  <div 
                    key={`${passIdx}-${service.id}`}
                    id={passIdx === 0 ? `service-${service.slug}` : undefined}
                    data-service-slug={service.slug}
                    onClick={() => {
                      pushDeepLinkState({ service: service.slug });
                      onSelectServiceSlug?.(service.slug);
                    }}
                    className={`service-card min-w-[300px] sm:min-w-[360px] md:min-w-[390px] max-w-[390px] shrink-0 p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border-2 ${
                      isSelected
                        ? 'border-[#004AAD] dark:border-white ring-4 ring-[#004AAD] dark:ring-white shadow-xl'
                        : 'border-[#004AAD] dark:border-white shadow-sm hover:shadow-xl hover:-translate-y-1'
                    } transition-all duration-300 flex flex-col justify-between group cursor-pointer`}
                  >
                    <div className="space-y-4">
                      <div className="w-full h-52 sm:h-60 rounded-2xl overflow-hidden bg-[#004AAD] border-2 border-white dark:border-white flex items-center justify-center text-white">
                        <img 
                          src={service.image} 
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const img = e.currentTarget as HTMLImageElement;
                            if (img.dataset.fallbackApplied === '1') return;
                            img.dataset.fallbackApplied = '1';
                            img.src = resolveBundledAssetUrl(service.fallbackImage || '/service-computer.png');
                          }}
                          alt={(service as any).imageAlt || `${service.title} - Ador Tutorial Center`}
                          width={390}
                          height={240}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300" 
                        />
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#004AAD] border border-white flex items-center justify-center text-white shrink-0">
                          <IconComp className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <span className="px-2.5 py-0.5 rounded-md bg-[#004AAD] text-white border border-white text-[10px] font-bold uppercase tracking-wider inline-block">
                            {service.categoryBadge}
                          </span>
                          <h3 className="text-base sm:text-lg font-black text-[#004AAD] dark:text-white mt-1 leading-snug">
                            {service.title}
                          </h3>
                        </div>
                      </div>

                      <p className="text-xs text-[#004AAD] dark:text-white font-medium leading-relaxed">
                        {service.desc}
                      </p>

                      <div className="pt-2 border-t border-[#004AAD] dark:border-white flex flex-wrap gap-1.5">
                        {service.tags.map(chip => (
                          <span key={chip} className="ador-white-pill px-2.5 py-0.5 rounded bg-white text-[#004AAD] text-[10px] font-extrabold border border-[#004AAD]">
                            {chip}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-5 mt-4 border-t border-[#004AAD] dark:border-white flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[11px] font-bold text-[#004AAD] dark:text-white flex items-center gap-1.5 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#004AAD] dark:text-white" />
                        <span>{service.badgeText}</span>
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartParentRegistration();
                        }}
                        className="ador-white-btn px-3 py-1.5 rounded-lg bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border border-[#004AAD] dark:border-white text-xs font-extrabold transition-colors shrink-0 cursor-pointer"
                      >
                        <span>{t.serviceEnrollBtn || 'Enroll in Program'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* 3. EDUCATIONAL LEVELS SECTION */}
      <section id="educational-levels" data-section-slug="educational-levels" className="space-y-8 scroll-mt-28 w-full max-w-full overflow-x-hidden">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-[#004AAD] dark:border-white pb-5 min-w-0 max-w-full">
          <div className="space-y-1 min-w-0 max-w-full">
            <span className="text-xs sm:text-sm font-bold text-[#004AAD] dark:text-white tracking-wider uppercase block break-words [overflow-wrap:anywhere]">
              {t.curriculumPathwaysLabel}
            </span>
            <h2 className="text-xl sm:text-3xl font-black text-[#004AAD] dark:text-white tracking-tight break-words [overflow-wrap:anywhere]">
              {t.educationalLevelsHeading}
            </h2>
            <p className="text-xs sm:text-sm text-[#004AAD] dark:text-white font-medium max-w-xl break-words [overflow-wrap:anywhere]">
              {t.educationalLevelsSubtitle}
            </p>
          </div>

          {/* Level Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-white dark:bg-[#004AAD] border-2 border-[#004AAD] dark:border-white text-xs sm:text-sm text-[#004AAD] dark:text-white max-w-full min-w-0">
            {[
              { id: 'all', label: t.filterAll },
              { id: 'Foundations', label: t.filterEarly },
              { id: 'Ministry', label: t.filterMinistry },
              { id: 'Secondary', label: t.filterSecondary },
              { id: 'University', label: t.filterUniversity },
              { id: 'International', label: t.filterInternational },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedLevelFilter(tab.id)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer break-words [overflow-wrap:anywhere] max-w-full min-w-0 ${
                  selectedLevelFilter === tab.id
                    ? 'bg-[#004AAD] dark:bg-[#004AAD] text-white dark:text-white border border-white shadow-xs'
                    : 'ador-white-btn bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border border-[#004AAD] dark:border-white hover:bg-[#004AAD] dark:hover:bg-[#004AAD] hover:text-white dark:hover:border-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Bento Matrix with 3D Cursor Tilt */}
        <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-5 sm:gap-6 w-full max-w-full overflow-x-hidden">
          {filteredLevels.map((level, idx) => (
            <BentoEducationalLevelCard
              key={`${selectedLevelFilter}-${level.id}`}
              level={level}
              idx={idx}
              readMoreLabel={t.readMoreBtn}
              requestTutorLabel={t.requestTutorLevelBtn}
              onReadMore={(lvl) => setSelectedLevelForModal(lvl)}
              onRequestTutor={handleStartParentRegistration}
            />
          ))}
        </div>
      </section>

      {/* 4. OUR MISSION AND OUR VISION (Split Cinematic Canvas Reveal + Horizontal Shutter Snap + Core Values) */}
      <section id="mission-vision" data-section-slug="mission-vision" className="space-y-12 scroll-mt-28 w-full max-w-full overflow-x-hidden">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-[#004AAD] pb-5 dark:border-white min-w-0 max-w-full">
          <div className="space-y-1 min-w-0 max-w-full">
            <span className="text-xs sm:text-sm font-bold text-[#004AAD] uppercase tracking-wider block dark:text-white break-words [overflow-wrap:anywhere]">
              {sec.adorPrinciplesLabel || 'Ador Principles & Purpose'}
            </span>
            <h2 className="text-xl sm:text-3xl font-black text-[#004AAD] tracking-tight dark:text-white break-words [overflow-wrap:anywhere]">
              {language === 'am' ? 'ተልዕኳችን እና ራዕያችን' : `${t.missionTitle || 'Our Mission'} & ${t.visionTitle || 'Our Vision'}`}
            </h2>
          </div>
        </div>

        {/* Split Cinematic Canvas Reveal (Book Unfolding Outward from Center with Elastic Spring Physics) */}
        <SplitMissionVisionCanvas
          principlesLabel={sec.adorPrinciplesLabel || 'Ador Principles'}
          longTermGoalLabel={sec.longTermGoalLabel || 'Long-Term Goal'}
          missionTitle={t.missionTitle}
          missionBody={t.missionBody}
          visionTitle={t.visionTitle}
          visionBody={t.visionBody}
        />

        {/* "HOW WE DO IT: THE ADOR OPERATIONAL STANDARD" - Sunburst Radial Ray Emergence */}
        <OperationalStandardSunburstRays howWeDoIt={howWeDoIt} />

        {/* OUR 6 CORE VALUES - Interactive Glowing Bento Prism Grid */}
        <CoreValuesBentoPrismGrid
          badgeLabel={
            sec.ethicalFoundationLabel ||
            (language === 'am'
              ? 'የስነ-ምግባር መሰረት'
              : language === 'om'
              ? "Bu'uura Naamusaa"
              : language === 'ti'
              ? 'መሰረት ስነ-ምግባር'
              : 'Ethical Foundation')
          }
          heading={t.coreValuesHeading}
          subheading={t.coreValuesSubheading}
          language={language}
          values={[
            { num: '01', title: t.val1Title, desc: t.val1Desc },
            { num: '02', title: t.val2Title, desc: t.val2Desc },
            { num: '03', title: t.val3Title, desc: t.val3Desc },
            { num: '04', title: t.val4Title, desc: t.val4Desc },
            { num: '05', title: t.val5Title, desc: t.val5Desc },
            { num: '06', title: t.val6Title, desc: t.val6Desc },
          ]}
        />
      </section>

      {/* 5. ABOUT US / OUR JOURNEY & LEGACY SECTION (#004AAD Brand Background) */}
      <section id="about-us" data-section-slug="about-us" className="space-y-12 scroll-mt-28 p-6 sm:p-10 lg:p-12 rounded-3xl bg-[#004AAD] text-white shadow-2xl border border-white">

        {/* Scroll-Driven Glowing Timeline (2020 - 2026) with Alternating Blur-to-Sharp Focus Cards */}
        <ScrollDrivenJourneyTimeline journey={journey} />

        {/* Direct Academic Consultation Section - Stacked Call Hotline + Direct Line (100% width) with Telegram & WhatsApp Sub-Row */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#004AAD] text-white border-2 border-white shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6 max-w-full overflow-hidden">
          <div className="space-y-1 text-center lg:text-left">
            <span className="text-xs font-bold text-white uppercase tracking-wider block">
              {t.colContactUs || 'CONTACT US'} &bull; {sec.directConsultationTag || 'DIRECT ACADEMIC CONSULTATION'}
            </span>
            <h4 className="text-base sm:text-lg font-black text-white">
              {t.faqOrCall || 'Speak Directly With Our Academic Coordination Team'}
            </h4>
            <p className="text-xs text-white">
              {sec.directConsultationSubtitle || 'Call directly or connect instantly via your preferred channel.'}
            </p>
          </div>
          <div className="w-full lg:w-[420px] max-w-full overflow-hidden flex flex-col gap-2.5 shrink-0">
            {/* Primary Top Row: Call Hotline Button Spanning Full Width (#004AAD background fill + solid white text & icon) */}
            <a
              href="tel:+251912629431"
              className="w-full px-5 py-2.5 rounded-xl bg-[#004AAD] dark:bg-[#004AAD] hover:bg-[#004AAD] dark:hover:bg-[#004AAD] text-white dark:text-white transition-all border border-white dark:border-white hover:border-white flex items-center justify-center gap-2 font-extrabold text-xs sm:text-sm cursor-pointer shadow-sm"
              title="Call Hotline +251 912 629 431"
              aria-label="Call Hotline +251 912 629 431"
            >
              <Phone className="w-4 h-4 text-white shrink-0" />
              <span className="truncate text-white">
                {language === 'am' ? 'ቀጥታ የስልክ መስመር፡ +251 912 629 431' : 'Call Hotline: +251 912 629 431'}
              </span>
            </a>

            {/* Direct Line: Call +251 961 173 718 Spanning Full Width */}
            <a
              href="tel:+251961173718"
              className="w-full px-5 py-2.5 rounded-xl bg-[#004AAD] dark:bg-[#004AAD] hover:bg-[#004AAD] dark:hover:bg-[#004AAD] text-white dark:text-white transition-all border border-white dark:border-white hover:border-white flex items-center justify-center gap-2 font-extrabold text-xs sm:text-sm cursor-pointer shadow-sm"
              title="Call +251 961 173 718"
              aria-label="Call +251 961 173 718"
            >
              <Phone className="w-4 h-4 text-white shrink-0" />
              <span className="truncate text-white">
                {language === 'am' ? 'ይደውሉ፡ +251 961 173 718' : 'Call: +251 961 173 718'}
              </span>
            </a>

            {/* Sub-Row: Telegram & WhatsApp neatly arranged in a 2-column grid without overflowing */}
            <div className="grid grid-cols-2 gap-2.5 w-full px-2 min-w-0 overflow-hidden mt-0.5">
              <a
                href="https://t.me/adortutors"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 w-full py-2.5 px-2 h-11 rounded-xl bg-[#004AAD] dark:bg-[#004AAD] hover:bg-[#004AAD] dark:hover:bg-[#004AAD] text-white dark:text-white transition-all border border-white hover:border-white font-semibold text-xs truncate cursor-pointer shadow-sm"
                title="Telegram @adortutors"
                aria-label="Telegram @adortutors"
              >
                <TelegramIcon className="w-4 h-4 text-white shrink-0" />
                <span className="truncate text-xs font-semibold text-white">
                  {language === 'am' ? 'ቴሌግራም (Telegram)' : 'Telegram'}
                </span>
              </a>

              <a
                href="https://wa.me/251912629431"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1.5 w-full py-2.5 px-2 h-11 rounded-xl bg-[#004AAD] dark:bg-[#004AAD] hover:bg-[#004AAD] dark:hover:bg-[#004AAD] text-white dark:text-white transition-all border border-white hover:border-white font-semibold text-xs truncate cursor-pointer shadow-sm"
                title="WhatsApp"
                aria-label="WhatsApp"
              >
                <WhatsAppIcon className="w-4 h-4 text-white shrink-0" />
                <span className="truncate text-xs font-semibold text-white">
                  {language === 'am' ? 'ዋትስአፕ (WhatsApp)' : 'WhatsApp'}
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 5. LIVE TUTORING JOB BOARD (#004AAD Primary Theme/Background Color) */}
      <section id="jobs" data-section-slug="job-board" data-section-title={t.jobBoardHeading} className="p-5 sm:p-10 rounded-3xl bg-[#004AAD] text-white space-y-6 shadow-2xl border border-white scroll-mt-28 w-full max-w-full overflow-x-hidden">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white pb-4 transition-colors min-w-0 max-w-full">
          <div className="min-w-0 max-w-full">
            <span className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider block mb-1 break-words [overflow-wrap:anywhere]">
              {getActivePlacementsLabel(language)}
            </span>
            <h2 className="text-xl sm:text-3xl font-black text-white break-words [overflow-wrap:anywhere]">{t.jobBoardHeading}</h2>
            <p className="text-xs sm:text-sm text-white break-words [overflow-wrap:anywhere]">{t.jobBoardSubheading}</p>
          </div>

          <button
            onClick={handleStartTutorRegistration}
            className="px-4 py-2 rounded-xl bg-[#004AAD] dark:bg-[#004AAD] hover:bg-[#004AAD] dark:hover:bg-[#004AAD] text-white dark:text-white border border-white dark:border-white hover:border-white font-bold text-xs sm:text-sm shadow-md shrink-0 cursor-pointer transition-all max-w-full break-words [overflow-wrap:anywhere]"
          >
            {t.applyTutorBtn}
          </button>
        </div>

        {/* Search & Filters (Keyword, Subject, Location, Grade Level, Curriculum) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-3 rounded-2xl bg-[#004AAD] border border-white transition-colors text-white w-full max-w-full overflow-x-hidden">
          <div className="min-w-0 max-w-full">
            <input
              type="text"
              aria-label={jobLabels.searchPlaceholder || t.jobSearchPlaceholder || 'Search tutoring jobs by subject, grade, or location'}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={jobLabels.searchPlaceholder || t.jobSearchPlaceholder}
              className="w-full max-w-full min-w-0 px-3 py-2 text-xs sm:text-sm font-semibold bg-white rounded-xl border border-[#004AAD] text-[#004AAD] placeholder:text-[#004AAD] focus:outline-none focus:ring-2 focus:ring-white"
            />
          </div>

          <div className="min-w-0 max-w-full">
            <select
              aria-label={jobLabels.allSubjects || t.jobFilterAllSubjects || 'Filter jobs by subject'}
              value={selectedSubject}
              onChange={e => setSelectedSubject(e.target.value)}
              className="w-full max-w-full min-w-0 px-3 py-2 text-xs sm:text-sm font-semibold bg-white rounded-xl border border-[#004AAD] text-[#004AAD] focus:outline-none focus:ring-2 focus:ring-white truncate break-words [overflow-wrap:anywhere]"
            >
              <option value="all">{jobLabels.allSubjects || t.jobFilterAllSubjects}</option>
              {availableSubjects.map(s => (
                <option key={s} value={s}>
                  {getLocalizedSubject(s, language)}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0 max-w-full">
            <select
              aria-label={jobLabels.allLocations || t.jobFilterAllLocations || 'Filter jobs by location'}
              value={selectedLocation}
              onChange={e => setSelectedLocation(e.target.value)}
              className="w-full max-w-full min-w-0 px-3 py-2 text-xs sm:text-sm font-semibold bg-white rounded-xl border border-[#004AAD] text-[#004AAD] focus:outline-none focus:ring-2 focus:ring-white truncate break-words [overflow-wrap:anywhere]"
            >
              <option value="all">{jobLabels.allLocations || t.jobFilterAllLocations}</option>
              {availableLocations.map(l => (
                <option key={l} value={l}>
                  {getLocalizedLocation(l, language)}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0 max-w-full">
            <select
              aria-label={jobLabels.allGrades || 'Filter jobs by grade level'}
              value={selectedGrade}
              onChange={e => setSelectedGrade(e.target.value)}
              className="w-full max-w-full min-w-0 px-3 py-2 text-xs sm:text-sm font-semibold bg-white rounded-xl border border-[#004AAD] text-[#004AAD] focus:outline-none focus:ring-2 focus:ring-white truncate break-words [overflow-wrap:anywhere]"
            >
              <option value="all">{jobLabels.allGrades}</option>
              {availableGrades.map(g => (
                <option key={g} value={g}>
                  {getLocalizedGrade(g, language)}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0 max-w-full">
            <select
              aria-label={jobLabels.allCurriculums || 'Filter jobs by curriculum'}
              value={selectedCurriculum}
              onChange={e => setSelectedCurriculum(e.target.value)}
              className="w-full max-w-full min-w-0 px-3 py-2 text-xs sm:text-sm font-semibold bg-white rounded-xl border border-[#004AAD] text-[#004AAD] focus:outline-none focus:ring-2 focus:ring-white truncate break-words [overflow-wrap:anywhere]"
            >
              <option value="all">{jobLabels.allCurriculums}</option>
              {availableCurriculums.map(c => (
                <option key={c} value={c}>
                  {getLocalizedCurriculum(c, language)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Jobs List */}
        {filteredJobs.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border-2 border-[#004AAD] dark:border-white text-center space-y-3 min-w-0 max-w-full overflow-x-hidden">
            <p className="text-sm font-extrabold break-words [overflow-wrap:anywhere]">{jobLabels.emptyStateText}</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedSubject('all');
                setSelectedLocation('all');
                setSelectedGrade('all');
                setSelectedCurriculum('all');
              }}
              className="px-4 py-2 rounded-xl bg-[#004AAD] text-white border border-white text-xs sm:text-sm font-bold cursor-pointer break-words [overflow-wrap:anywhere]"
            >
              {jobLabels.resetFiltersBtn}
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-full overflow-x-hidden">
          {filteredJobs.map((job, idx) => {
            const locJob = getLocalizedJob(job, language);
            const jobDeepRel = buildDeepLinkRelativePath({ job: job.id });
            const shortJobId = formatShortJobId(job.id, idx);
            const rawGender = String(job.genderPreference || '').trim();
            const displayGender = rawGender ? getLocalizedGenderPreference(rawGender, language) : '';
            const displayRate = String(locJob.rate || job.rate || '').trim();
            const rawPaymentModel = String(job.paymentModel || '').trim();
            const showPaymentModel =
              rawPaymentModel !== '' &&
              rawPaymentModel.toLowerCase() !== displayRate.toLowerCase() &&
              !(rawPaymentModel.toLowerCase() === 'company scale' && displayRate.toLowerCase().includes('company scale'));
            const monthlyEstNum = Number(job.monthlyEstimate || 0);
            const rawCurriculum = String(job.curriculum || '').trim();
            const localizedCurriculum = rawCurriculum
              ? getLocalizedCurriculum(rawCurriculum, language)
              : '';
            const rawDeliveryMode = String(job.deliveryMode || '').trim();
            const localizedDeliveryMode = rawDeliveryMode
              ? getLocalizedDeliveryMode(rawDeliveryMode, language)
              : '';
            const rawExperience = String(job.experience || '').trim();
            const rawStatusBadge = String(job.statusBadge || '').trim();
            const tutorsNeededCount = Number(job.tutorsNeeded || job.capacity || 0);
            const displayDeadline = job.deadline ? getLocalizedDate(job.deadline, language) : '';
            const displayStatus =
              job.status === 'assigned'
                ? jobLabels.statusAssigned
                : job.status === 'closed'
                  ? jobLabels.statusClosed
                  : jobLabels.statusOpen || t.jobStatusOpen;

            return (
              <ScrollAnimation
                key={job.id}
                animation={idx % 3 === 0 ? 'flip-3d' : idx % 3 === 1 ? 'split-y' : 'multi-right'}
                delay={idx * 80}
                className="h-full flex flex-col min-w-0 w-full max-w-full"
              >
                <div
                  id={`job-card-${job.id}`}
                  className="job-board-card p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border-2 border-[#004AAD] dark:border-white shadow-lg space-y-3.5 transition-all flex flex-col justify-between flex-1 h-full gpu-accelerated min-w-0 w-full max-w-full"
                >
                  <div className="space-y-3 min-w-0 max-w-full">
                    {/* Top Row: ID, Custom Badge, Status & Rate */}
                    <div className="flex flex-wrap items-center justify-between gap-2 min-w-0 max-w-full">
                      <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
                        <span className="job-card-badge px-2.5 py-0.5 rounded-md bg-[#004AAD] text-white text-xs font-black uppercase border border-white whitespace-nowrap">
                          {shortJobId}
                        </span>
                        <span className="job-card-badge px-2.5 py-0.5 rounded-full bg-[#004AAD] text-white text-xs font-bold uppercase border border-white whitespace-nowrap">
                          {displayStatus}
                        </span>
                        {rawStatusBadge && (
                          <span className="job-card-badge px-2.5 py-0.5 rounded-md bg-white text-[#004AAD] text-xs font-black border-2 border-[#004AAD] break-words">
                            {rawStatusBadge}
                          </span>
                        )}
                      </div>
                      {displayRate && (
                        <span className="job-card-badge px-2.5 py-0.5 rounded-full bg-white text-[#004AAD] text-xs font-extrabold border border-[#004AAD] break-words">
                          {displayRate}
                        </span>
                      )}
                    </div>

                    {/* Full Job Title */}
                    <h4 className="job-card-title font-extrabold text-[#004AAD] dark:text-white text-base sm:text-lg leading-snug break-words max-w-full">
                      <a
                        href={jobDeepRel}
                        onClick={(e) => {
                          e.preventDefault();
                          pushDeepLinkState({ job: job.id });
                          onApplyJob(job);
                        }}
                        className="hover:underline break-words"
                      >
                        {locJob.title}
                      </a>
                    </h4>

                    {/* Structured Specifications Grid (Single column on mobile to prevent squeezing/clipping, 2 columns on sm+) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-xs sm:text-[13px] text-[#004AAD] dark:text-white pt-1 min-w-0 max-w-full">
                      {locJob.subject && (
                        <div className="sm:col-span-2 min-w-0 max-w-full">
                          <span className="text-[10px] text-[#004AAD] dark:text-white block uppercase font-bold opacity-80">{jobLabels.subject || 'Subject(s)'}</span>
                          <span className="font-extrabold text-[#004AAD] dark:text-white break-words block mt-0.5">{locJob.subject}</span>
                        </div>
                      )}
                      {locJob.grade && (
                        <div className="min-w-0 max-w-full">
                          <span className="text-[10px] text-[#004AAD] dark:text-white block uppercase font-bold opacity-80">{jobLabels.grade || 'Grade Level'}</span>
                          <span className="font-bold text-[#004AAD] dark:text-white break-words block mt-0.5">{locJob.grade}</span>
                        </div>
                      )}
                      {localizedCurriculum && (
                        <div className="min-w-0 max-w-full">
                          <span className="text-[10px] text-[#004AAD] dark:text-white block uppercase font-bold opacity-80">{jobLabels.curriculum || 'Curriculum'}</span>
                          <span className="font-bold text-[#004AAD] dark:text-white break-words block mt-0.5">{localizedCurriculum}</span>
                        </div>
                      )}
                      {locJob.location && (
                        <div className="min-w-0 max-w-full">
                          <span className="text-[10px] text-[#004AAD] dark:text-white block uppercase font-bold opacity-80">{jobLabels.location}</span>
                          <span className="font-bold text-[#004AAD] dark:text-white break-words block mt-0.5">{locJob.location}</span>
                        </div>
                      )}
                      {localizedDeliveryMode && (
                        <div className="min-w-0 max-w-full">
                          <span className="text-[10px] text-[#004AAD] dark:text-white block uppercase font-bold opacity-80">{jobLabels.deliveryMode || 'Tutoring Mode'}</span>
                          <span className="font-bold text-[#004AAD] dark:text-white break-words block mt-0.5">{localizedDeliveryMode}</span>
                        </div>
                      )}
                      {locJob.schedule && (
                        <div className="sm:col-span-2 min-w-0 max-w-full">
                          <span className="text-[10px] text-[#004AAD] dark:text-white block uppercase font-bold opacity-80">{jobLabels.schedule}</span>
                          <span className="font-bold text-[#004AAD] dark:text-white break-words block mt-0.5">{locJob.schedule}</span>
                        </div>
                      )}
                      {displayRate && (
                        <div className="min-w-0 max-w-full">
                          <span className="text-[10px] text-[#004AAD] dark:text-white block uppercase font-bold opacity-80">{jobLabels.rate}</span>
                          <span className="font-bold text-[#004AAD] dark:text-white break-words block mt-0.5">{displayRate}</span>
                        </div>
                      )}
                      {showPaymentModel && (
                        <div className="min-w-0 max-w-full">
                          <span className="text-[10px] text-[#004AAD] dark:text-white block uppercase font-bold opacity-80">{jobLabels.paymentModel || 'Payment Model'}</span>
                          <span className="font-bold text-[#004AAD] dark:text-white break-words block mt-0.5">{rawPaymentModel}</span>
                        </div>
                      )}
                      {monthlyEstNum > 0 && (
                        <div className="min-w-0 max-w-full">
                          <span className="text-[10px] text-[#004AAD] dark:text-white block uppercase font-bold opacity-80">{jobLabels.monthlyEst}</span>
                          <span className="font-black text-[#004AAD] dark:text-white break-words block mt-0.5">{monthlyEstNum.toLocaleString()} ETB</span>
                        </div>
                      )}
                      {displayGender && (
                        <div className="min-w-0 max-w-full">
                          <span className="text-[10px] text-[#004AAD] dark:text-white block uppercase font-bold opacity-80">{jobLabels.preferredGender || 'Preferred Gender'}</span>
                          <span className="font-bold text-[#004AAD] dark:text-white break-words block mt-0.5">{displayGender}</span>
                        </div>
                      )}
                      {rawExperience && (
                        <div className="min-w-0 max-w-full">
                          <span className="text-[10px] text-[#004AAD] dark:text-white block uppercase font-bold opacity-80">{jobLabels.experience || 'Preferred Experience'}</span>
                          <span className="font-bold text-[#004AAD] dark:text-white break-words block mt-0.5">{rawExperience}</span>
                        </div>
                      )}
                      {tutorsNeededCount > 0 && (
                        <div className="min-w-0 max-w-full">
                          <span className="text-[10px] text-[#004AAD] dark:text-white block uppercase font-bold opacity-80">{jobLabels.tutorsNeeded || 'Tutors Needed'}</span>
                          <span className="font-bold text-[#004AAD] dark:text-white block mt-0.5">{tutorsNeededCount}</span>
                        </div>
                      )}
                      {displayDeadline && (
                        <div className="min-w-0 max-w-full">
                          <span className="text-[10px] text-[#004AAD] dark:text-white block uppercase font-bold opacity-80">{jobLabels.deadline || 'Application Deadline'}</span>
                          <span className="font-bold text-[#004AAD] dark:text-white break-words block mt-0.5">{displayDeadline}</span>
                        </div>
                      )}
                    </div>

                    {locJob.requirements && (
                      <div className="text-xs sm:text-[13px] text-[#004AAD] dark:text-white bg-white dark:bg-[#003b8c] p-3 rounded-xl border border-[#004AAD]/40 dark:border-white/40 min-w-0 max-w-full">
                        <span className="text-[10px] uppercase font-extrabold opacity-80 block">{jobLabels.requirements}</span>
                        <p className="font-semibold leading-relaxed break-words mt-0.5">{locJob.requirements}</p>
                      </div>
                    )}

                    {locJob.description && (
                      <div className="pt-1 min-w-0 max-w-full">
                        <span className="text-[10px] uppercase font-extrabold text-[#004AAD] dark:text-white opacity-80 block">{jobLabels.description || 'Job Description'}</span>
                        <p className="text-xs sm:text-sm text-[#004AAD] dark:text-white leading-relaxed whitespace-pre-line break-words max-w-full mt-0.5">
                          {locJob.description}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#004AAD] dark:border-white flex flex-wrap items-center justify-between gap-2 min-w-0 max-w-full">
                    {locJob.postedDate ? (
                      <span className="text-xs text-[#004AAD] dark:text-white font-semibold break-words">{jobLabels.posted}: {locJob.postedDate}</span>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        pushDeepLinkState({ job: job.id });
                        onApplyJob(job);
                      }}
                      className="px-4 py-2 rounded-lg bg-[#004AAD] hover:bg-[#004AAD] text-white font-bold text-xs sm:text-sm transition-colors shadow-xs cursor-pointer border border-white whitespace-nowrap"
                    >
                      {jobLabels.applyNow || t.jobApplyButton}
                    </button>
                  </div>
                </div>
              </ScrollAnimation>
            );
          })}
        </div>
        )}
      </section>

      {/* 6. REGISTER NOW SECTION (#004AAD Brand Background with Ultra-Fast Sub-120ms 256-Tile Grid Gathering) */}
      <section
        id="register"
        data-section-slug="registration"
        ref={registerSectionRef}
        style={{
          transform: registerInView ? 'translate3d(0, 0, 0) scale(1)' : 'translate3d(0, 6px, 0) scale(0.996)',
          opacity: 1,
          transition: 'transform 100ms cubic-bezier(0.22, 1, 0.36, 1)',
          willChange: gridPhase === 'gathering' ? 'transform, opacity' : 'auto',
        }}
        className="p-6 sm:p-10 rounded-3xl bg-[#004AAD] text-white space-y-6 shadow-2xl border-2 border-white scroll-mt-28 relative overflow-hidden overflow-x-hidden w-full max-w-full"
      >
        {/* 16x16 White Rectangular Grid in Front of Section */}
        <div
          aria-hidden="true"
          className={`register-grid-overlay pointer-events-none absolute inset-0 z-20 overflow-hidden ${
            gridPhase === 'gathering' ? 'is-gathering' : 'is-settled'
          }`}
        >
          <RegisterWhiteGridTiles />
        </div>

        <div
          style={{
            transform: registerInView ? 'translate3d(0, 0, 0) scale(1)' : 'translate3d(0, 6px, 0) scale(0.992)',
            opacity: registerInView ? 1 : 0.01,
            transition: 'transform 95ms cubic-bezier(0.22, 1, 0.36, 1), opacity 90ms ease-out',
            willChange: gridPhase === 'gathering' ? 'transform, opacity' : 'auto',
          }}
          className="text-center max-w-xl mx-auto space-y-1 relative z-10 min-w-0"
        >
          <span className="px-3 py-0.5 rounded-full bg-white text-[#004AAD] text-xs sm:text-sm font-bold uppercase tracking-wider inline-block break-words [overflow-wrap:anywhere] max-w-full">
            {t.brandTitle}
          </span>
          <h2 className="text-xl sm:text-3xl font-black tracking-tight text-white break-words [overflow-wrap:anywhere]">
            {t.registerNowHeading}
          </h2>
          <p className="text-xs sm:text-sm text-white font-medium leading-relaxed break-words [overflow-wrap:anywhere]">
            {t.registerNowSubtitle}
          </p>
        </div>

        {/* Group 1: New Account Registration (Parent First, Tutor Second) */}
        <div className="space-y-3 pt-2 relative z-10 w-full max-w-full overflow-x-hidden">
          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-black uppercase tracking-wider text-white">
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>{gw.groupRegistrationHeading}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-full overflow-x-hidden">
            {/* Parent Registration Card (First) */}
            <div
              style={{
                transform: registerInView ? 'translate3d(0, 0, 0) scale(1)' : 'translate3d(-8px, -4px, 0) scale(0.99)',
                opacity: registerInView ? 1 : 0.01,
                transition: 'transform 95ms cubic-bezier(0.22, 1, 0.36, 1) 0ms, opacity 90ms ease-out 0ms',
                willChange: gridPhase === 'gathering' ? 'transform, opacity' : 'auto',
              }}
              className="h-full flex flex-col relative overflow-hidden rounded-2xl min-w-0 w-full max-w-full"
            >
              <div
                className="p-5 sm:p-6 rounded-2xl bg-[#004AAD] text-white border-2 border-white space-y-4 flex flex-col justify-between transition-all duration-100 ease-out h-full flex-1 min-w-0 w-full max-w-full overflow-x-hidden"
              >
                <div className="space-y-2.5 min-w-0 max-w-full">
                  <span className="px-2.5 py-0.5 rounded bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border border-white text-xs sm:text-sm font-bold uppercase tracking-wide inline-block shadow-xs break-words [overflow-wrap:anywhere] max-w-full">
                    {gw.routes['parent-registration'].kicker}
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-white break-words [overflow-wrap:anywhere]">
                    {gw.routes['parent-registration'].title}
                  </h3>
                  <p className="text-xs sm:text-sm text-white leading-relaxed font-medium break-words [overflow-wrap:anywhere]">
                    {gw.routes['parent-registration'].description}
                  </p>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-white font-medium pt-1 min-w-0 max-w-full">
                    <li className="leading-snug break-words [overflow-wrap:anywhere]">• {t.parentBullet1}</li>
                    <li className="leading-snug break-words [overflow-wrap:anywhere]">• {t.parentBullet2}</li>
                  </ul>
                </div>

                <a
                  href={buildGatewayRelativePath('parent-registration')}
                  onClick={(e) => {
                    e.preventDefault();
                    if (onNavigateGateway) {
                      onNavigateGateway('parent-registration');
                    } else {
                      handleStartParentRegistration();
                    }
                  }}
                  className="w-full max-w-full px-3 py-3 rounded-xl bg-white dark:bg-[#004AAD] hover:bg-[#004AAD] dark:hover:bg-[#004AAD] text-[#004AAD] dark:text-white hover:text-white font-extrabold text-xs sm:text-sm transition-all duration-100 ease-out active:scale-[0.98] shadow-md uppercase tracking-wide cursor-pointer border-2 border-white dark:border dark:border-white dark:hover:border-white break-words [overflow-wrap:anywhere] text-center block"
                  title={gw.routes['parent-registration'].primaryCtaLabel}
                  aria-label={gw.routes['parent-registration'].primaryCtaLabel}
                >
                  <span className="break-words [overflow-wrap:anywhere]">{gw.routes['parent-registration'].primaryCtaLabel}</span>
                </a>
              </div>
            </div>

            {/* Tutor Registration Card (Second) */}
            <div
              style={{
                transform: registerInView ? 'translate3d(0, 0, 0) scale(1)' : 'translate3d(8px, 4px, 0) scale(0.99)',
                opacity: registerInView ? 1 : 0.01,
                transition: 'transform 95ms cubic-bezier(0.22, 1, 0.36, 1) 15ms, opacity 90ms ease-out 15ms',
                willChange: gridPhase === 'gathering' ? 'transform, opacity' : 'auto',
              }}
              className="h-full flex flex-col relative overflow-hidden rounded-2xl min-w-0 w-full max-w-full"
            >
              <div
                className="p-5 sm:p-6 rounded-2xl bg-[#004AAD] text-white border-2 border-white space-y-4 flex flex-col justify-between transition-all duration-100 ease-out h-full flex-1 min-w-0 w-full max-w-full overflow-x-hidden"
              >
                <div className="space-y-2.5 min-w-0 max-w-full">
                  <span className="px-2.5 py-0.5 rounded bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border border-white text-xs sm:text-sm font-bold uppercase tracking-wide inline-block shadow-xs break-words [overflow-wrap:anywhere] max-w-full">
                    {gw.routes['tutor-registration'].kicker}
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-white break-words [overflow-wrap:anywhere]">
                    {gw.routes['tutor-registration'].title}
                  </h3>
                  <p className="text-xs sm:text-sm text-white leading-relaxed font-medium break-words [overflow-wrap:anywhere]">
                    {gw.routes['tutor-registration'].description}
                  </p>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-white font-medium pt-1 min-w-0 max-w-full">
                    <li className="leading-snug break-words [overflow-wrap:anywhere]">• {t.tutorBullet1}</li>
                    <li className="leading-snug break-words [overflow-wrap:anywhere]">• {t.tutorBullet2}</li>
                  </ul>
                </div>

                <a
                  href={buildGatewayRelativePath('tutor-registration')}
                  onClick={(e) => {
                    e.preventDefault();
                    if (onNavigateGateway) {
                      onNavigateGateway('tutor-registration');
                    } else {
                      handleStartTutorRegistration();
                    }
                  }}
                  className="w-full max-w-full px-3 py-3 rounded-xl bg-white dark:bg-[#004AAD] hover:bg-[#004AAD] dark:hover:bg-[#004AAD] text-[#004AAD] dark:text-white hover:text-white font-extrabold text-xs sm:text-sm transition-all duration-100 ease-out active:scale-[0.98] shadow-md uppercase tracking-wide cursor-pointer border-2 border-white dark:border dark:border-white dark:hover:border-white break-words [overflow-wrap:anywhere] text-center block"
                  title={gw.routes['tutor-registration'].primaryCtaLabel}
                  aria-label={gw.routes['tutor-registration'].primaryCtaLabel}
                >
                  <span className="break-words [overflow-wrap:anywhere]">{gw.routes['tutor-registration'].primaryCtaLabel}</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Group 2: Direct Portal Access for Existing Accounts (Parent Portal First, Tutor Portal Second) */}
        <div className="space-y-3 pt-4 border-t-2 border-white/40 relative z-10 w-full max-w-full overflow-x-hidden">
          <div className="text-center space-y-1">
            <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-black uppercase tracking-wider text-white">
              <LogIn className="w-4 h-4 shrink-0" />
              <span>{gw.groupPortalsHeading}</span>
            </div>
            <p className="text-xs text-white/95 font-medium max-w-xl mx-auto">
              {gw.chooseDestinationSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-full overflow-x-hidden">
            {/* Parent Portal Card (Always Positioned First / Above Tutor Portal) */}
            <div className="h-full flex flex-col relative overflow-hidden rounded-2xl min-w-0 w-full max-w-full">
              <div className="p-5 sm:p-6 rounded-2xl bg-white text-[#004AAD] border-2 border-white space-y-4 flex flex-col justify-between h-full flex-1 min-w-0 w-full max-w-full overflow-x-hidden shadow-lg">
                <div className="space-y-2.5 min-w-0 max-w-full">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded bg-[#004AAD] text-white border border-[#004AAD] text-xs font-bold uppercase tracking-wide inline-block break-words [overflow-wrap:anywhere] max-w-full">
                      {gw.routes['parent-portal'].kicker}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-black text-[#004AAD] flex items-center gap-2 break-words [overflow-wrap:anywhere]">
                    <Users className="w-5 h-5 shrink-0" />
                    <span>{gw.routes['parent-portal'].title}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-[#004AAD] leading-relaxed font-medium break-words [overflow-wrap:anywhere]">
                    {gw.routes['parent-portal'].description}
                  </p>
                </div>

                <div className="space-y-1.5 min-w-0 max-w-full">
                  <a
                    href={buildGatewayRelativePath('parent-portal')}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (onNavigateGateway) {
                        onNavigateGateway('parent-portal');
                      } else {
                        onNavigateToPortal('parent');
                      }
                    }}
                    className="w-full max-w-full px-3 py-3 rounded-xl bg-[#004AAD] hover:bg-white text-white hover:text-[#004AAD] font-extrabold text-xs sm:text-sm transition-all duration-100 ease-out active:scale-[0.98] shadow-md uppercase tracking-wide cursor-pointer border-2 border-[#004AAD] break-words [overflow-wrap:anywhere] text-center flex items-center justify-center gap-2"
                    title={gw.routes['parent-portal'].primaryCtaLabel}
                    aria-label={gw.routes['parent-portal'].primaryCtaLabel}
                  >
                    <LogIn className="w-4 h-4 shrink-0" />
                    <span className="break-words [overflow-wrap:anywhere]">{gw.routes['parent-portal'].primaryCtaLabel}</span>
                  </a>
                  <p className="text-[11px] text-[#004AAD] font-semibold text-center leading-snug break-words [overflow-wrap:anywhere]">
                    {gw.routes['parent-portal'].destinationSummary}
                  </p>
                </div>
              </div>
            </div>

            {/* Tutor Portal Card (Always Positioned Second / Below Parent Portal) */}
            <div className="h-full flex flex-col relative overflow-hidden rounded-2xl min-w-0 w-full max-w-full">
              <div className="p-5 sm:p-6 rounded-2xl bg-white text-[#004AAD] border-2 border-white space-y-4 flex flex-col justify-between h-full flex-1 min-w-0 w-full max-w-full overflow-x-hidden shadow-lg">
                <div className="space-y-2.5 min-w-0 max-w-full">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded bg-[#004AAD] text-white border border-[#004AAD] text-xs font-bold uppercase tracking-wide inline-block break-words [overflow-wrap:anywhere] max-w-full">
                      {gw.routes['tutor-portal'].kicker}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-black text-[#004AAD] flex items-center gap-2 break-words [overflow-wrap:anywhere]">
                    <GraduationCap className="w-5 h-5 shrink-0" />
                    <span>{gw.routes['tutor-portal'].title}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-[#004AAD] leading-relaxed font-medium break-words [overflow-wrap:anywhere]">
                    {gw.routes['tutor-portal'].description}
                  </p>
                </div>

                <div className="space-y-1.5 min-w-0 max-w-full">
                  <a
                    href={buildGatewayRelativePath('tutor-portal')}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (onNavigateGateway) {
                        onNavigateGateway('tutor-portal');
                      } else {
                        onNavigateToPortal('tutor');
                      }
                    }}
                    className="w-full max-w-full px-3 py-3 rounded-xl bg-[#004AAD] hover:bg-white text-white hover:text-[#004AAD] font-extrabold text-xs sm:text-sm transition-all duration-100 ease-out active:scale-[0.98] shadow-md uppercase tracking-wide cursor-pointer border-2 border-[#004AAD] break-words [overflow-wrap:anywhere] text-center flex items-center justify-center gap-2"
                    title={gw.routes['tutor-portal'].primaryCtaLabel}
                    aria-label={gw.routes['tutor-portal'].primaryCtaLabel}
                  >
                    <LogIn className="w-4 h-4 shrink-0" />
                    <span className="break-words [overflow-wrap:anywhere]">{gw.routes['tutor-portal'].primaryCtaLabel}</span>
                  </a>
                  <p className="text-[11px] text-[#004AAD] font-semibold text-center leading-snug break-words [overflow-wrap:anywhere]">
                    {gw.routes['tutor-portal'].destinationSummary}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQ SECTION (High-Contrast #004AAD on #FFFFFF) */}
      <section id="faq" data-section-slug="faq" className="p-6 sm:p-12 rounded-3xl bg-white text-[#004AAD] border-2 border-[#004AAD] space-y-8 scroll-mt-28 w-full max-w-full overflow-x-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full max-w-full">
          
          {/* Left: Branding & Introductory Info with African Educators Image */}
          <div className="lg:col-span-5 space-y-4 min-w-0 max-w-full">
            <span className="text-xs sm:text-sm font-bold text-[#004AAD] uppercase tracking-wider block break-words [overflow-wrap:anywhere]">
              {cardTr.inquiriesAndGuidance || (language === 'am' ? 'ጥያቄዎች እና መመሪያዎች' : 'Inquiries & Guidance')}
            </span>

            <h2 className="text-xl sm:text-3xl font-black text-[#004AAD] tracking-tight leading-tight break-words [overflow-wrap:anywhere]">
              {t.faqSectionHeading}
            </h2>

            <p className="text-xs sm:text-sm text-[#004AAD] font-medium leading-relaxed break-words [overflow-wrap:anywhere]">
              {t.faqSectionSubtitle}
            </p>

            {/* African Educators & Tutoring Team */}
            <div className="relative rounded-2xl overflow-hidden shadow-sm border-2 border-[#004AAD] mt-4 max-w-full">
              <img
                src="https://i.pinimg.com/originals/19/97/a2/1997a25f6d58edf9580029d4f96e57d8.jpg"
                alt="Ador Tutorial Center Academic Advisory & Coordination Team of experienced Black educators (ተደጋግመው የሚጠየቁ ጥያቄዎች)"
                data-prompt="Ador Tutorial Center Academic Advisory and Coordination Team of experienced Black educators in a bright study setting, warm natural light, Pinterest editorial aesthetic"
                width={600}
                height={208}
                loading="lazy"
                decoding="async"
                className="w-full h-52 object-cover [object-position:center_20%]"
                style={{ objectFit: 'cover', objectPosition: 'center 20%' }}
                onError={(e) => {
                  const fallback = resolveBundledAssetUrl('/team-advisor.jpg');
                  if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                }}
              />
              <div className="p-3 bg-[#004AAD] text-white border-t-2 border-white min-w-0 max-w-full">
                <p className="text-xs sm:text-sm font-bold text-white break-words [overflow-wrap:anywhere]">{t.faqTeamBanner}</p>
                <p className="text-xs text-white break-words [overflow-wrap:anywhere]">{t.faqTeamSubtitle}</p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs min-w-0 max-w-full">
              <a
                href="https://t.me/adortutors"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Contact Telegram Coordinator @adortutors"
                title="Telegram Coordinator @adortutors"
                className="px-4 py-2 rounded-xl bg-[#004AAD] text-white font-bold transition-colors flex items-center gap-2 shadow-xs border-2 border-white cursor-pointer max-w-full min-w-0"
              >
                <TelegramIcon className="w-4 h-4 text-white shrink-0" />
                <span className="break-words [overflow-wrap:anywhere]">{t.faqTelegramBtn}</span>
              </a>
              <a
                href="https://wa.me/251912629431"
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl bg-[#004AAD] text-white font-bold transition-colors flex items-center gap-2 shadow-xs border-2 border-white cursor-pointer max-w-full min-w-0"
              >
                <WhatsAppIcon className="w-4 h-4 text-white shrink-0" />
                <span className="break-words [overflow-wrap:anywhere]">WhatsApp</span>
              </a>
              <a
                href="tel:+251961173718"
                className="px-4 py-2 rounded-xl bg-[#004AAD] text-white font-bold text-xs transition-colors flex items-center gap-2 shadow-md border-2 border-white cursor-pointer max-w-full min-w-0"
                title="Call +251 961 173 718"
                aria-label="Call +251 961 173 718"
              >
                <Phone className="w-4 h-4 text-white shrink-0" />
                <span className="break-words [overflow-wrap:anywhere]">Call: +251 961 173 718</span>
              </a>
              <a
                href="tel:+251912629431"
                className="px-4 py-2 rounded-xl bg-[#004AAD] dark:bg-[#004AAD] hover:bg-[#004AAD] text-white dark:text-white border border-white font-bold text-xs transition-colors flex items-center gap-2 shadow-md cursor-pointer max-w-full min-w-0"
                title="Call Hotline +251 912 629 431"
                aria-label="Call Hotline +251 912 629 431"
              >
                <Phone className="w-4 h-4 text-white shrink-0" />
                <span className="break-words [overflow-wrap:anywhere]">Call Hotline: +251 912 629 431</span>
              </a>
            </div>
          </div>

          {/* Right: Accordion Items with Unified Rounded-2xl Curvature & Overflow-Hidden Clipping */}
          <div className="lg:col-span-7 space-y-3 min-w-0 w-full max-w-full">
            {OFFICIAL_FAQS.map((faq, idx) => {
              const isOpen = openFaqId === faq.id;
              const question = getFaqQ(faq);
              const answer = getFaqA(faq);

              return (
                <ScrollAnimation
                  key={faq.id}
                  animation={idx % 2 === 0 ? 'multi-up' : 'split-y'}
                  delay={idx * 45}
                >
                  <div
                    className={`faq-item-card rounded-2xl border border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] overflow-hidden mb-3 transition-all duration-300 text-[#004AAD] dark:text-white min-w-0 w-full max-w-full ${
                      isOpen ? 'shadow-md' : 'shadow-2xs'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="faq-trigger-btn w-full max-w-full min-w-0 flex items-center justify-between gap-3 p-4 sm:p-5 text-left font-semibold text-[#004AAD] dark:text-white cursor-pointer"
                    >
                      <span className="text-xs sm:text-sm font-extrabold text-[#004AAD] dark:text-white leading-snug break-words [overflow-wrap:anywhere] min-w-0">
                        {question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`faq-icon-morph w-7 h-7 p-1 rounded-full flex items-center justify-center shrink-0 select-none border border-[#004AAD] dark:border-white ${
                          isOpen
                            ? 'is-open bg-[#004AAD] dark:bg-[#004AAD] text-white shadow-xs'
                            : 'bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white'
                        }`}
                      >
                        <svg
                          viewBox="0 0 16 16"
                          className="w-3.5 h-3.5 stroke-current"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        >
                          <line x1="3" y1="8" x2="13" y2="8" />
                          <line
                            x1="8"
                            y1="3"
                            x2="8"
                            y2="13"
                            className="origin-center transition-transform duration-300"
                            style={{
                              transform: isOpen ? 'scaleY(0)' : 'scaleY(1)',
                            }}
                          />
                        </svg>
                      </span>
                    </button>

                    {isOpen && (
                      <div className="faq-answer-body p-4 sm:px-5 sm:pb-5 pt-3.5 text-[#004AAD] dark:text-white text-xs sm:text-sm font-medium leading-relaxed border-t border-[#004AAD] dark:border-white break-words [overflow-wrap:anywhere]">
                        {answer}
                      </div>
                    )}
                  </div>
                </ScrollAnimation>
              );
            })}
          </div>

        </div>
      </section>

      {/* 8. TESTIMONIALS SECTION (High-Contrast #004AAD on #FFFFFF) */}
      <section id="testimonials" data-section-slug="testimonials" className="space-y-8 scroll-mt-28 w-full max-w-full overflow-x-hidden">
        <div className="text-center max-w-xl mx-auto space-y-1 min-w-0">
          <h2 className="text-xl sm:text-3xl font-black text-[#004AAD] tracking-tight dark:text-white break-words [overflow-wrap:anywhere]">
            {t.testimonialsHeading}
          </h2>
          <p className="text-xs sm:text-sm text-[#004AAD] font-medium dark:text-white break-words [overflow-wrap:anywhere]">
            {t.testimonialsSubtitle}
          </p>
        </div>

        {/* Dynamic & Adaptable Testimonial Grid with Solid #004AAD on #FFFFFF */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-full overflow-x-hidden">
          {localizedTestimonials.map((item, index) => (
            <ScrollAnimation
              key={item.id}
              animation={index % 3 === 0 ? 'flip-3d' : index % 3 === 1 ? 'split-y' : 'multi-left'}
              delay={index * 90}
              className="h-full flex flex-col min-w-0 w-full max-w-full overflow-x-hidden"
            >
              <div className="p-5 sm:p-6 rounded-3xl bg-white text-[#004AAD] border-2 border-[#004AAD] shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 space-y-4 flex flex-col justify-between group h-full flex-1 min-w-0 w-full max-w-full overflow-x-hidden">
                <div className="space-y-3 min-w-0 max-w-full">
                  <div className="flex items-center justify-between gap-2 min-w-0 max-w-full">
                    <div className="flex items-center gap-1 shrink-0">
                      <GoldenStarGroup count={item.rating || 5} />
                    </div>
                    <span className="text-xs font-bold text-white bg-[#004AAD] px-2 py-0.5 rounded-md border border-white flex items-center gap-1 shrink-0">
                      <span>★</span>
                      <span>{(item.rating || 5).toFixed(1)} / 5.0</span>
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#004AAD] font-medium leading-relaxed italic pt-1 break-words [overflow-wrap:anywhere]">
                    "{getTestimonialText(item)}"
                  </p>
                </div>

                {/* Profile Card with Ethiopian Parent Photo & Location */}
                <div className="pt-3 border-t border-[#004AAD] flex flex-wrap items-center justify-between gap-3 min-w-0 max-w-full">
                  <div className="flex items-center gap-3 min-w-0 max-w-full">
                    <img
                      src={resolveBundledAssetUrl(item.avatarUrl || '/parents/addis.jpg')}
                      alt={`Parent ${item.name || ''} testimonial for Ador Tutorial Center`}
                      data-prompt="Warm, candid portrait of Ethiopian Black parent with natural warm smile, stylish modern casual clothes, Pinterest editorial aesthetic"
                      width={44}
                      height={44}
                      loading="lazy"
                      decoding="async"
                      className="w-11 h-11 rounded-full object-cover [object-position:center_20%] border-2 border-[#004AAD] shadow-xs group-hover:scale-105 transition-transform shrink-0"
                      style={{ objectFit: 'cover', objectPosition: 'center 20%' }}
                      onError={(e) => {
                        const fallback = resolveBundledAssetUrl('/parents/addis.jpg');
                        if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                      }}
                    />
                    <div className="min-w-0 max-w-full">
                      <h4 className="text-xs sm:text-sm font-black text-[#004AAD] break-words [overflow-wrap:anywhere]">
                        {item.name || getLocalizedPersonName(item.name, language)}
                      </h4>
                      <p className="text-xs font-semibold text-[#004AAD] break-words [overflow-wrap:anywhere]">{item.role}</p>
                    </div>
                  </div>

                  {/* Location Badge */}
                  <div className="shrink-0 text-right max-w-full">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#004AAD] text-xs font-bold text-white border border-white break-words [overflow-wrap:anywhere]">
                      <span>{item.location}</span>
                    </span>
                  </div>
                </div>
              </div>
            </ScrollAnimation>
          ))}
        </div>
      </section>

      {/* 8.5 EDUCATIONAL BLOG SECTION (Directly Above Footer) */}
      <section
        id="blog"
        data-section-slug="educational-blog"
        className="p-6 sm:p-10 rounded-3xl bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border-2 border-[#004AAD] dark:border-white space-y-6 scroll-mt-28 w-full max-w-full overflow-x-hidden"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-[#004AAD] dark:border-white pb-5 min-w-0 max-w-full">
          <div className="space-y-1.5 min-w-0 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] text-xs font-black uppercase tracking-wider">
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>{blogCopy.tag}</span>
            </span>
            <h2 className="text-xl sm:text-3xl font-black text-[#004AAD] dark:text-white tracking-tight break-words [overflow-wrap:anywhere]">
              {blogCopy.heading}
            </h2>
            <p className="text-xs sm:text-sm text-[#004AAD] dark:text-white font-medium leading-relaxed break-words [overflow-wrap:anywhere]">
              {blogCopy.subtitle}
            </p>
          </div>
        </div>

        {publishedBlogPosts.length === 0 ? (
          <div className="p-6 sm:p-8 rounded-2xl border-2 border-dashed border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] text-center space-y-2 min-w-0 max-w-full">
            <BookOpen className="w-8 h-8 text-[#004AAD] dark:text-white mx-auto" />
            <h3 className="text-base sm:text-lg font-black text-[#004AAD] dark:text-white break-words [overflow-wrap:anywhere]">
              {blogCopy.emptyTitle}
            </h3>
            <p className="text-xs sm:text-sm text-[#004AAD] dark:text-white font-medium max-w-lg mx-auto break-words [overflow-wrap:anywhere]">
              {blogCopy.emptyDesc}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-full">
            {publishedBlogPosts.map((post) => {
              const rawCover = post.coverImageUrl || post.imageUrl;
              const safeCover = isSafePublicImageUrl(rawCover) ? rawCover!.trim() : '';
              const displayDate = post.publishedAt
                ? new Date(post.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                : '';
              const cleanExcerpt = (post.excerpt || '').trim();
              const cleanContent = (post.content || '').trim();
              const isDistinctExcerpt =
                Boolean(cleanExcerpt) &&
                cleanExcerpt !== cleanContent &&
                !cleanContent.startsWith(cleanExcerpt.replace(/\.{3}$/, '').trim());
              const paragraphs = cleanContent
                .split(/\n{2,}|\n/)
                .map((p) => p.trim())
                .filter(Boolean);
              return (
                <article
                  key={post.id}
                  className="p-5 sm:p-6 rounded-2xl bg-white text-[#004AAD] border-2 border-[#004AAD] shadow-sm hover:shadow-lg transition-all duration-200 flex flex-col justify-between gap-4 min-w-0 w-full max-w-full overflow-hidden"
                >
                  <div className="space-y-3 min-w-0">
                    {safeCover && (
                      <div className="w-full h-48 sm:h-56 rounded-xl overflow-hidden border border-[#004AAD]">
                        <img
                          src={safeCover}
                          alt={post.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#004AAD] text-white font-black uppercase tracking-wide break-words [overflow-wrap:anywhere] max-w-full">
                        {post.category || blogCopy.tag}
                      </span>
                      {displayDate && (
                        <span className="font-bold text-[#004AAD] break-words [overflow-wrap:anywhere]">
                          {displayDate}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base sm:text-xl font-black text-[#004AAD] leading-snug break-words [overflow-wrap:anywhere]">
                      {post.title}
                    </h3>
                    {isDistinctExcerpt && (
                      <p className="text-xs sm:text-sm font-bold text-[#004AAD] italic leading-relaxed break-words [overflow-wrap:anywhere] border-l-2 border-[#004AAD] pl-3">
                        {cleanExcerpt}
                      </p>
                    )}
                    <div className="space-y-2.5 text-xs sm:text-sm text-[#004AAD] font-medium leading-relaxed break-words [overflow-wrap:anywhere]">
                      {paragraphs.length > 0 ? (
                        paragraphs.map((para, idx) => <p key={idx}>{para}</p>)
                      ) : (
                        <p className="whitespace-pre-line">{cleanContent}</p>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#004AAD] flex flex-wrap items-center justify-between gap-2 min-w-0">
                    <span className="text-xs font-bold text-[#004AAD] break-words [overflow-wrap:anywhere] min-w-0">
                      {post.authorName ? `${blogCopy.byLabel} ${post.authorName}` : 'Ador Academic Desk'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveBlogPost(post)}
                      className="px-3 py-1.5 rounded-xl bg-[#004AAD] hover:bg-white text-white hover:text-[#004AAD] border-2 border-[#004AAD] text-xs font-extrabold transition-colors cursor-pointer shrink-0"
                    >
                      {blogCopy.readArticle}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Blog Article Reader Modal */}
      {activeBlogPost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs"
          onClick={() => setActiveBlogPost(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white text-[#004AAD] border-2 border-[#004AAD] shadow-2xl p-5 sm:p-8 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b-2 border-[#004AAD] pb-4 min-w-0">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded-md bg-[#004AAD] text-white font-black uppercase tracking-wide">
                    {activeBlogPost.category || blogCopy.tag}
                  </span>
                  {activeBlogPost.publishedAt && (
                    <span className="font-bold text-[#004AAD]">
                      {blogCopy.publishedLabel}: {new Date(activeBlogPost.publishedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
                <h3 className="text-lg sm:text-2xl font-black text-[#004AAD] leading-snug break-words [overflow-wrap:anywhere]">
                  {activeBlogPost.title}
                </h3>
                {activeBlogPost.authorName && (
                  <p className="text-xs font-bold text-[#004AAD]">
                    {blogCopy.byLabel} {activeBlogPost.authorName}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveBlogPost(null)}
                aria-label={blogCopy.closeBtn}
                className="w-9 h-9 rounded-xl bg-white hover:bg-[#004AAD] text-[#004AAD] hover:text-white border-2 border-[#004AAD] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isSafePublicImageUrl(activeBlogPost.coverImageUrl || activeBlogPost.imageUrl) && (
              <div className="w-full max-h-72 rounded-2xl overflow-hidden border-2 border-[#004AAD]">
                <img
                  src={(activeBlogPost.coverImageUrl || activeBlogPost.imageUrl)!.trim()}
                  alt={activeBlogPost.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full max-h-72 object-cover"
                />
              </div>
            )}

            <div className="space-y-3 text-sm sm:text-base text-[#004AAD] font-medium leading-relaxed break-words [overflow-wrap:anywhere]">
              {activeBlogPost.content.split(/\n{2,}|\n/).map((para, idx) =>
                para.trim() ? <p key={idx}>{para.trim()}</p> : null
              )}
            </div>

            <div className="pt-4 border-t border-[#004AAD] flex justify-end">
              <button
                type="button"
                onClick={() => setActiveBlogPost(null)}
                className="px-5 py-2.5 rounded-xl bg-[#004AAD] text-white font-extrabold text-xs sm:text-sm border-2 border-[#004AAD] hover:bg-white hover:text-[#004AAD] transition-colors cursor-pointer"
              >
                {blogCopy.closeBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 9. FOOTER WITH OFFICIAL SOCIAL LINKS & NEWSLETTER (#004AAD Background, White Logo Container & Exact Slogan) */}
      <footer id="contact" data-section-slug="contact" className="rounded-3xl bg-[#004AAD] text-white p-6 sm:p-12 space-y-10 border border-white shadow-2xl scroll-mt-28 w-full max-w-full overflow-x-hidden">
        
        {/* Newsletter Callout (Strict #004AAD & White) */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#004AAD] backdrop-blur-xs border border-white flex flex-col md:flex-row items-center justify-between gap-6 text-white min-w-0 w-full max-w-full overflow-x-hidden">
          <div className="space-y-1 max-w-md w-full md:w-auto text-center md:text-left min-w-0">
            <h3 className="text-base sm:text-lg font-black text-white break-words [overflow-wrap:anywhere]">
              {t.newsletterHeading}
            </h3>
            <p className="text-xs sm:text-sm text-white break-words [overflow-wrap:anywhere]">
              {t.newsletterSubtitle}
            </p>
          </div>

          <form onSubmit={handleNewsletterSubmit} className="w-full md:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 min-w-0 max-w-full">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={e => setNewsletterEmail(e.target.value)}
              placeholder={t.newsletterPlaceholder}
              className="w-full md:w-64 min-w-0 max-w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl bg-white text-[#004AAD] font-semibold placeholder:text-[#004AAD] border border-[#004AAD] focus:outline-none focus:ring-2 focus:ring-white shadow-inner"
            />
            <button
              type="submit"
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#004AAD] dark:bg-[#004AAD] hover:bg-white text-white hover:text-[#004AAD] font-bold text-xs sm:text-sm transition-colors shrink-0 shadow-sm border border-white cursor-pointer break-words [overflow-wrap:anywhere]"
            >
              {newsletterSubscribed ? t.newsletterSuccess : t.newsletterSubscribeBtn}
            </button>
          </form>
        </div>

        {/* 4 Footer Columns (Strict #004AAD & White Palette) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-xs sm:text-sm text-white text-center sm:text-left min-w-0 w-full max-w-full">
          
          {/* Column 1: Talk To Us */}
          <div className="space-y-3 min-w-0 max-w-full">
            <h4 className="font-extrabold text-white text-sm tracking-wide break-words [overflow-wrap:anywhere]">
              {t.colTalkToUs}
            </h4>
            <ul className="flex flex-col items-center sm:items-start space-y-2.5 min-w-0 max-w-full">
              <li className="w-full">
                <a
                  href={buildGatewayRelativePath('parent-registration')}
                  onClick={(e) => {
                    e.preventDefault();
                    if (onNavigateGateway) {
                      onNavigateGateway('parent-registration');
                    } else {
                      handleStartParentRegistration();
                    }
                  }}
                  className="footer-inline-link block hover:text-white transition-colors cursor-pointer text-center sm:text-left break-words [overflow-wrap:anywhere]"
                >
                  <span className="font-extrabold block">{gw.routes['parent-registration'].title}</span>
                  <span className="text-[11px] text-white/85 block leading-snug">{gw.routes['parent-registration'].destinationSummary}</span>
                </a>
              </li>
              <li className="w-full">
                <a
                  href={buildGatewayRelativePath('tutor-registration')}
                  onClick={(e) => {
                    e.preventDefault();
                    if (onNavigateGateway) {
                      onNavigateGateway('tutor-registration');
                    } else {
                      handleStartTutorRegistration();
                    }
                  }}
                  className="footer-inline-link block hover:text-white transition-colors cursor-pointer text-center sm:text-left break-words [overflow-wrap:anywhere]"
                >
                  <span className="font-extrabold block">{gw.routes['tutor-registration'].title}</span>
                  <span className="text-[11px] text-white/85 block leading-snug">{gw.routes['tutor-registration'].destinationSummary}</span>
                </a>
              </li>
              <li className="w-full pt-1 border-t border-white/25">
                <a
                  href={buildGatewayRelativePath('parent-portal')}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (onNavigateGateway) {
                      onNavigateGateway('parent-portal');
                    } else {
                      onNavigateToPortal('parent');
                    }
                  }}
                  className="footer-inline-link block hover:text-white transition-colors cursor-pointer text-center sm:text-left break-words [overflow-wrap:anywhere]"
                >
                  <span className="font-extrabold block">{gw.routes['parent-portal'].title}</span>
                  <span className="text-[11px] text-white/85 block leading-snug">{gw.routes['parent-portal'].destinationSummary}</span>
                </a>
              </li>
              <li className="w-full">
                <a
                  href={buildGatewayRelativePath('tutor-portal')}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (onNavigateGateway) {
                      onNavigateGateway('tutor-portal');
                    } else {
                      onNavigateToPortal('tutor');
                    }
                  }}
                  className="footer-inline-link block hover:text-white transition-colors cursor-pointer text-center sm:text-left break-words [overflow-wrap:anywhere]"
                >
                  <span className="font-extrabold block">{gw.routes['tutor-portal'].title}</span>
                  <span className="text-[11px] text-white/85 block leading-snug">{gw.routes['tutor-portal'].destinationSummary}</span>
                </a>
              </li>
              <li><a href={buildDeepLinkRelativePath({ section: 'educational-levels' })} onClick={(e) => { e.preventDefault(); pushDeepLinkState({ section: 'educational-levels' }); scrollToWebsiteSection('educational-levels', { highlight: true }); }} className="hover:text-white transition-colors break-words [overflow-wrap:anywhere]">{t.educationalLevelsHeading}</a></li>
              <li><a href="https://t.me/adortutorialacademy" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors break-words [overflow-wrap:anywhere]">{sec.contactTelegramChannel}</a></li>
            </ul>
          </div>

          {/* Column 2: Information */}
          <div className="space-y-3 min-w-0 max-w-full">
            <h4 className="font-extrabold text-white text-sm tracking-wide break-words [overflow-wrap:anywhere]">
              {t.colInformation}
            </h4>
            <ul className="flex flex-col items-center sm:items-start space-y-2 min-w-0 max-w-full">
              <li><span className="hover:text-white transition-colors cursor-pointer break-words [overflow-wrap:anywhere]">{sec.infoMembershipPlans}</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer break-words [overflow-wrap:anywhere]">{sec.infoTutoringRates}</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer break-words [overflow-wrap:anywhere]">{sec.infoTutorVetting}</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer break-words [overflow-wrap:anywhere]">{sec.infoPrivacySecurity}</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer break-words [overflow-wrap:anywhere]">{sec.infoTermsOfService}</span></li>
            </ul>
          </div>

          {/* Column 3: Support */}
          <div className="space-y-3 min-w-0 max-w-full">
            <h4 className="font-extrabold text-white text-sm tracking-wide break-words [overflow-wrap:anywhere]">
              {t.colSupport}
            </h4>
            <ul className="flex flex-col items-center sm:items-start space-y-2 min-w-0 max-w-full">
              <li><a href={buildDeepLinkRelativePath({ section: 'faq' })} onClick={(e) => { e.preventDefault(); pushDeepLinkState({ section: 'faq' }); scrollToWebsiteSection('faq', { highlight: true }); }} className="hover:text-white transition-colors break-words [overflow-wrap:anywhere]">{t.faqSectionHeading}</a></li>
              <li><span className="hover:text-white transition-colors cursor-pointer break-words [overflow-wrap:anywhere]">{sec.supportDisputeResolution}</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer break-words [overflow-wrap:anywhere]">{sec.supportCbeAccount}</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer break-words [overflow-wrap:anywhere]">{sec.supportCodeOfConduct}</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer break-words [overflow-wrap:anywhere]">{sec.supportReleaseStatus}</span></li>
            </ul>
          </div>

          {/* Column 4: Contact Us */}
          <div className="space-y-3 min-w-0 max-w-full">
            <h4 className="font-extrabold text-white text-sm tracking-wide break-words [overflow-wrap:anywhere]">
              {t.colContactUs}
            </h4>
            <ul className="flex flex-col items-center sm:items-start space-y-2 min-w-0 max-w-full">
              <li className="flex items-center justify-center sm:justify-start gap-2.5 pt-0.5 flex-wrap">
                <a 
                  href="tel:+251912629431" 
                  className="inline-flex items-center justify-center p-2.5 rounded-xl bg-[#004AAD] dark:bg-[#004AAD] text-white dark:text-white hover:bg-white hover:text-[#004AAD] border border-white transition-all shadow-sm cursor-pointer hover:scale-105 active:scale-95"
                  title="Call Hotline: +251 912 629 431"
                  aria-label="Call Hotline +251 912 629 431"
                >
                  <Phone className="w-4 h-4 text-current" />
                </a>
                <a 
                  href="tel:+251961173718" 
                  className="inline-flex items-center justify-center p-2.5 rounded-xl bg-[#004AAD] dark:bg-[#004AAD] text-white dark:text-white hover:bg-white hover:text-[#004AAD] border border-white transition-all shadow-sm cursor-pointer hover:scale-105 active:scale-95"
                  title="Call: +251 961 173 718"
                  aria-label="Call +251 961 173 718"
                >
                  <Phone className="w-4 h-4 text-current" />
                </a>
              </li>
              <li className="min-w-0 max-w-full">
                <a href="mailto:info@adortutorial.com" className="hover:text-white transition-colors text-xs sm:text-sm break-words [overflow-wrap:anywhere] block">
                  {sec.contactEmailLabel}: <span className="break-all sm:break-words [overflow-wrap:anywhere]">info@adortutorial.com</span>
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Brand Bottom Bar with Official Social Media Links & Logo/Slogan Container */}
        <div className="pt-8 border-t border-white flex flex-col md:flex-row items-center justify-between gap-6 min-w-0 max-w-full">
          
          {/* Logo & Slogan Container */}
          <div className="ador-logo-pill bg-white dark:bg-[#004AAD] dark:backdrop-blur-md rounded-2xl p-4 sm:p-5 shadow-lg border-2 border-[#004AAD] dark:border dark:border-white flex flex-col gap-2 max-w-md w-full md:w-auto text-[#004AAD] dark:text-white min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              <span className="ador-logo-icon-wrap w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 text-[#004AAD]">
                <img
                  src={resolveBundledAssetUrl('/ador-logo-mark.png')}
                  alt="Ador Logo Emblem"
                  width={44}
                  height={44}
                  className="w-full h-full object-contain shrink-0 block"
                  loading="lazy"
                />
              </span>
              <div className="flex flex-col text-left justify-center min-w-0">
                <span className="ador-logo-wordmark font-extrabold text-lg sm:text-xl tracking-tight text-[#004AAD] dark:text-white leading-none break-words [overflow-wrap:anywhere]">
                  Ador
                </span>
                <span className="ador-logo-wordmark font-extrabold text-xs sm:text-sm tracking-tight text-[#004AAD] dark:text-white mt-0.5 break-words [overflow-wrap:anywhere]">
                  Tutorial Center
                </span>
              </div>
            </div>
            <p className="ador-logo-wordmark text-xs sm:text-sm font-black text-[#004AAD] dark:text-white tracking-wide mt-0.5 break-words [overflow-wrap:anywhere]">
              {t.heroSecondaryTitle}
            </p>
          </div>

          {/* Official Social Media Accounts (Strict #004AAD & White Palette) */}
          <div className="w-full md:w-auto flex flex-wrap items-center justify-center md:justify-end gap-2.5 min-w-0 max-w-full">
            {OFFICIAL_SOCIAL_LINKS.map(s => (
              <a
                key={s.name}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.ariaLabel || `Ador Tutorial Center on ${s.name}`}
                className="group inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-white bg-[#004AAD] dark:bg-[#004AAD] text-white hover:bg-white hover:text-[#004AAD] transition-all text-xs font-semibold shadow-xs shrink-0"
                title={`${s.name} (${s.handle})`}
              >
                <span className="transition-transform group-hover:scale-110 shrink-0">
                  <SocialMediaIcon name={s.name} className="w-3.5 h-3.5" />
                </span>
                <span>{s.name}</span>
              </a>
            ))}
          </div>

        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white pt-3 border-t border-white min-w-0 max-w-full">
          <div className="break-words [overflow-wrap:anywhere] text-center sm:text-left">
            {t.footerCopyright}
          </div>
          <div className="flex justify-center">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onNavigateToPortal('admin');
              }}
              className="inline-flex items-center justify-center gap-1.5 text-white hover:text-[#004AAD] transition-colors py-1.5 px-3 rounded-md hover:bg-white text-xs font-medium cursor-pointer"
              title="Secure Staff & Executive Administration Access"
            >
              <Lock className="w-3 h-3 text-current shrink-0" />
              <span className="break-words [overflow-wrap:anywhere]">{sec.signInTagAdmin}</span>
            </button>
          </div>
        </div>

      </footer>

      {/* Educational Level Detail Modal */}
      <EducationalLevelModal
        level={selectedLevelForModal}
        onClose={() => setSelectedLevelForModal(null)}
        onRequestTutor={(lvl) => {
          setSelectedLevelForModal(null);
          handleStartParentRegistration();
        }}
        t={t}
        language={language}
      />

      {/* Specialized Service Deep-Link Detail Modal (Strict #004AAD & #FFFFFF Palette) */}
      {activeServiceDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#004AAD]/80 backdrop-blur-xs overflow-y-auto animate-fade-in"
          onClick={() => {
            onSelectServiceSlug?.(null);
            pushDeepLinkState({ section: 'specialized-services' });
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border-2 border-white shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="px-5 py-4 bg-[#004AAD] text-white border-b-2 border-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="px-2.5 py-0.5 rounded bg-white text-[#004AAD] text-[10px] font-black uppercase tracking-wider inline-block">
                  {activeServiceDetail.categoryBadge}
                </span>
                <h3 className="text-base sm:text-lg font-black text-white mt-1 leading-snug">
                  {activeServiceDetail.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectServiceSlug?.(null);
                  pushDeepLinkState({ section: 'specialized-services' });
                }}
                aria-label="Close Service Details"
                className="w-8 h-8 rounded-full bg-[#004AAD] hover:bg-white text-white hover:text-[#004AAD] border-2 border-white flex items-center justify-center transition shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4 text-current" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="w-full h-52 sm:h-60 rounded-2xl overflow-hidden bg-[#004AAD] border-2 border-[#004AAD] dark:border-white">
                <img
                  src={activeServiceDetail.image}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const img = e.currentTarget as HTMLImageElement;
                    if (img.dataset.fallbackApplied === '1') return;
                    img.dataset.fallbackApplied = '1';
                    img.src = resolveBundledAssetUrl(activeServiceDetail.fallbackImage || '/service-computer.png');
                  }}
                  alt={(activeServiceDetail as any).imageAlt || `${activeServiceDetail.title} - Ador Tutorial Center`}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <p className="text-xs sm:text-sm text-[#004AAD] dark:text-white font-medium leading-relaxed">
                {activeServiceDetail.desc}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#004AAD] dark:border-white">
                {activeServiceDetail.tags.map((chip) => (
                  <span
                    key={chip}
                    className="px-2.5 py-1 rounded-md bg-white text-[#004AAD] border border-[#004AAD] text-xs font-extrabold"
                  >
                    {chip}
                  </span>
                ))}
              </div>

              <div className="pt-3 border-t border-[#004AAD] dark:border-white flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleCopyServiceDeepLink(activeServiceDetail.slug, activeServiceDetail.title)}
                  className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border-2 border-[#004AAD] dark:border-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedServiceSlug === activeServiceDetail.slug ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>
                    {copiedServiceSlug === activeServiceDetail.slug ? 'Link Copied' : 'Copy Service Link'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSelectServiceSlug?.(null);
                    handleStartParentRegistration();
                  }}
                  className="px-4 py-2 rounded-xl bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border-2 border-[#004AAD] dark:border-white text-xs sm:text-sm font-black cursor-pointer"
                >
                  {t.serviceEnrollBtn || 'Enroll in Program'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Chrome-Style Floating Section Context Popup Menu (Strict #004AAD & #FFFFFF Monochrome Palette) */}
      {sectionContextMenu && (() => {
        const contextPopup = (
          <div
            ref={contextMenuRef}
            role="menu"
            aria-label={`${sectionContextMenu.label} section actions`}
            style={{
              left: `${contextMenuCoords.left}px`,
              top: `${contextMenuCoords.top}px`,
            }}
            onClick={(e) => e.stopPropagation()}
            onContextMenu={(e) => e.preventDefault()}
            className="fixed z-[9999] w-64 rounded-xl bg-white text-[#004AAD] border border-[#004AAD] shadow-[0_12px_32px_rgba(0,74,173,0.18)] overflow-hidden select-none animate-fade-in"
          >
            <div className="px-3.5 py-2 bg-white border-b border-[#004AAD] flex items-center justify-between gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#004AAD] truncate">
                {sectionContextMenu.label}
              </span>
              <button
                type="button"
                onClick={() => setSectionContextMenu(null)}
                aria-label="Close section menu"
                className="w-6 h-6 rounded-md bg-white text-[#004AAD] hover:bg-[#004AAD] hover:text-white border border-[#004AAD] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5 text-current" />
              </button>
            </div>

            <div className="p-1.5 flex flex-col gap-0.5 bg-white">
              <button
                type="button"
                role="menuitem"
                onClick={handleCopyContextSectionLink}
                className="w-full px-3 py-2 rounded-lg text-left text-xs font-bold text-[#004AAD] bg-white hover:bg-[#004AAD] hover:text-white focus:bg-[#004AAD] focus:text-white focus:outline-none flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5 shrink-0 text-current" />
                <span className="truncate">{`Copy "${sectionContextMenu.label}" Link`}</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={handleGoToContextSection}
                className="w-full px-3 py-2 rounded-lg text-left text-xs font-bold text-[#004AAD] bg-white hover:bg-[#004AAD] hover:text-white focus:bg-[#004AAD] focus:text-white focus:outline-none flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5 shrink-0 text-current" />
                <span className="truncate">{`Go to "${sectionContextMenu.label}"`}</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={handleShareContextSectionLink}
                className="w-full px-3 py-2 rounded-lg text-left text-xs font-bold text-[#004AAD] bg-white hover:bg-[#004AAD] hover:text-white focus:bg-[#004AAD] focus:text-white focus:outline-none flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 shrink-0 text-current" />
                <span className="truncate">Share Link</span>
              </button>

              <div className="my-0.5 border-t border-[#004AAD]" />

              <button
                type="button"
                role="menuitem"
                onClick={handleJumpToTopFromMenu}
                className="w-full px-3 py-2 rounded-lg text-left text-xs font-bold text-[#004AAD] bg-white hover:bg-[#004AAD] hover:text-white focus:bg-[#004AAD] focus:text-white focus:outline-none flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5 shrink-0 text-current" />
                <span className="truncate">Jump to Top</span>
              </button>
            </div>
          </div>
        );
        return typeof document !== 'undefined' && document.body
          ? createPortal(contextPopup, document.body)
          : contextPopup;
      })()}

    </div>
  );
});

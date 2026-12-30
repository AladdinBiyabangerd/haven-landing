import type { Locale } from '@/i18n/config'
import type { GuideCopy, VendorFact } from './types'
import { biliardo } from './biliardoKzAlternativeGuide'

const PUBLISHED = '2026-10-17'
const MODIFIED = '2026-12-30'
const relatedSolutions: GuideCopy['relatedSolutions'] = ['billiards', 'reservations', 'pos']

const cueDesk: VendorFact = {
  vendor: 'CueDesk',
  source: 'https://cuedesk.app/pricing',
  checked: '2026-12-30',
  price: null,
  currency: null,
  trialDays: 7,
  details: {
    az: {
      unit: '50 masayadək paket / 30 gün',
      hardware: null,
      features: '2 filialadək satış, çeklər və maliyyə hesabatları',
    },
    en: {
      unit: 'Up to 50 tables / 30 days',
      hardware: null,
      features: 'Retail, receipts and financial reports for up to 2 branches',
    },
    ru: {
      unit: 'Пакет до 50 столов на 30 дней',
      hardware: null,
      features: 'Продажи, чеки и финансовые отчёты для двух филиалов',
    },
  },
}

const billiardPos: VendorFact = {
  vendor: 'BilliardPOS',
  source: 'https://billiardpos.net/en/',
  checked: '2026-12-30',
  price: '39 / 69 / 99',
  currency: 'USD',
  trialDays: 7,
  details: {
    az: {
      unit: '8 / 16 / 24 masayadək aylıq paket',
      hardware: 'İşıq relesi ayrıca satılır',
      features: 'Masa tarifləri, satış və kassa növbələri',
    },
    en: {
      unit: 'Monthly plans for up to 8 / 16 / 24 tables',
      hardware: 'Optional lighting relay sold separately',
      features: 'Table rates, sales and cash shifts',
    },
    ru: {
      unit: 'Пакеты до 8 / 16 / 24 столов в месяц',
      hardware: 'Реле освещения продаётся отдельно',
      features: 'Тарифы столов, продажи и кассовые смены',
    },
  },
}

const bcms: VendorFact = {
  vendor: 'BCMS',
  source: 'https://appagg.com/windows/utilitiesandtools/bcms-billiards-club-management-system-31406588.html?hl=en',
  checked: '2026-12-30',
  price: null,
  currency: null,
  trialDays: null,
  details: {
    az: {
      unit: null,
      hardware: 'Windows kompüteri',
      features: 'AppAgg kataloquna görə masa, menyu və gəlir uçotu. Bron barədə məlumat yoxdur',
    },
    en: {
      unit: null,
      hardware: 'Windows PC',
      features: 'AppAgg lists table, menu and revenue management. Booking is not specified',
    },
    ru: {
      unit: null,
      hardware: 'ПК с Windows',
      features: 'По данным каталога AppAgg, есть учёт столов, меню и выручки. Бронь не указана',
    },
  },
}

const guides: Record<
  Locale,
  Omit<GuideCopy, 'slug' | 'datePublished' | 'dateModified' | 'relatedSolutions'>
> = {
  az: {
    shortTitle: 'Bilyard proqramları müqayisə',
    h1: 'Bilyard klubu proqramları — müqayisə',
    seoTitle: 'Bilyard klubu proqramı müqayisəsi | Heselo',
    seoDescription:
      'Heselo, CueDesk, BilliardPOS, BCMS və Biliardo.kz: masa taymeri, rezerv, bar, işıq relye, platforma və qiymət. Dürüst cədvəl — affiliate yox.',
    keywords: [
      'bilyard klubu proqramı',
      'bilyard proqramı müqayisə',
      'ən yaxşı bilyard proqramı',
      'bilyard idarəetmə sistemi',
      'CueDesk BilliardPOS',
    ],
    intro:
      'Bilyard klubu üçün proqram axtarışı adətən eyni suallara gətirir: masa taymeri varmı, gecə tarifi qurmaq olurmu, bar hesabı sessiyaya düşürmü, işıq relye lazımdırmı? Bu səhifə tez adı çəkilən beynəlxalq və regional həlləri bir cədvəldə toplayır. Affiliate link yoxdur; rəqiblərin güclü tərəflərini gizlətmirik. Heselo öz panelimizdir — boşluqlar (relye yox, QR üzvlük yox) açıq yazılıb.',
    sections: [
      {
        id: 'how-to-read',
        title: 'Cədvəli necə oxumaq',
        paragraphs: [
          'Məlum deyil qeydi açıq mənbədə həmin şərtin təsdiqlənmədiyini bildirir. Funksiyanı demo zamanı yoxlayın.',
        ],
      },
      {
        id: 'market',
        title: 'AZ və RU/CIS bazarında əlavə adlar',
        paragraphs: [
          'Cədvəldəki adlar (CueDesk, BilliardPOS, BCMS, Biliardo.kz) beynəlxalq və regional axtarışlarda tez çıxır. Azərbaycanda isə klublar çox vaxt Club Timer / Akinsoft quraşdırması, Menyum, Clopos və ya Excel ilə müqayisə edir — otaq-vaxt paneli vs restoran kassası. Rusiya/CIS-də SoftBilling, Smartbit, Paloma365, Smart BALL, Devpark və ClubSystem tez müzakirə olunur; onların paket hədlərini birbaşa vendor-dan yoxlayın. Bu hubda yalnız açıq mənbə ilə təsdiqlənən sətrlər var.',
        ],
      },
      {
        id: 'table',
        title: 'Əsas funksiyaların müqayisəsi',
        paragraphs: [
          'Aylıq məbləği müqayisə edərkən paketdəki masa sayını və işıq avadanlığının xərcini nəzərə alın.',
        ],
        comparison: { venue: 'billiards', vendors: [cueDesk, billiardPos, bcms, biliardo] },
      },
      {
        id: 'notes',
        title: 'Cədvəl qeydləri',
        paragraphs: [
          'BilliardPOS və Biliardo.kz işıq avadanlığını ayrıca satır. Heselo işıq relesini idarə etmir.',
        ],
      },
      {
        id: 'sources',
        title: 'Mənbələr',
        paragraphs: [
          'Məhsul adları yoxlanmış səhifələrə aparır. BCMS üçün ikinci mənbə olan AppAgg kataloqundan istifadə etdik.',
        ],
      },
      {
        id: 'choose',
        title: 'Necə seçmək',
        paragraphs: [
          'Əvvəl işıq relyesinin mütləq olub-olmadığına qərar verin — lazımdırsa BilliardPOS, Biliardo.kz və ya digər relye həllərinə baxın. Sonra platformanı (Windows oflayn vs bulud vs native mobil) seçin. Axırda dil və növbə axını: AZ/RU panel, rezervasiya → canlı sessiya → bar → kassa bir yerdə olmalıdırsa, Heselo bu boşluğu doldurur. «Açıq qiymət» tək fərq deyil — CueDesk, BilliardPOS və Biliardo.kz də tariflərini açıq yazır.',
        ],
      },
    ],
    faq: [
      {
        q: 'Hansı proqram «ən yaxşıdır»?',
        a: 'Universal qalib yoxdur. Kiçik AZ klubunda AZ/RU bulud panel kifayət edə bilər; relye və ya native mobil app başqa shortlist tələb edir. SoftBilling / Smartbit / Club Timer kimi yerli adları da eyni ssenari ilə müqayisə edin.',
      },
      {
        q: 'Heselo işıq relyesini dəstəkləyir?',
        a: 'Xeyr. Planşet/kompüter paneli kimi işləyir; lampa avtomatlaşdırması ayrıca avadanlıqdır. Relye lazımdırsa BilliardPOS və ya Biliardo.kz kateqoriyasına baxın.',
      },
      {
        q: 'Ətraflı müqayisələr haradadır?',
        a: 'CueDesk, BilliardPOS, BCMS və Biliardo.kz üçün ayrı bələdçilərimiz var. Saat tarifləri üçün «bilyard saat tarifi» bələdçisinə baxın.',
      },
    ],
    ctaTitle: 'Heselo-nu cədvəldəki öz sətirinizlə yoxlayın',
    ctaBody: 'Masa sayınızı yazın — bron, tarif və kassanı sizin ssenari ilə göstərək.',
  },
  en: {
    shortTitle: 'Billiards software comparison',
    h1: 'Billiards club software — comparison',
    seoTitle: 'Billiards Club Software Comparison | Heselo',
    seoDescription:
      'Heselo, CueDesk, BilliardPOS, BCMS and Biliardo.kz: timers, booking, bar, light relay, platform and price. Honest table — no affiliate links.',
    keywords: [
      'billiards club software',
      'billiards software comparison',
      'best billiards management software',
      'CueDesk BilliardPOS',
    ],
    intro:
      'Searching for billiards club software usually lands on the same questions: is there a table timer, can you set night rates, does the bar land on the session bill, and do you need a light relay? This page puts commonly named international and regional options in one table. No affiliate links; we do not hide competitor strengths. Heselo is our own panel — gaps (no relay, no QR membership) are stated openly.',
    sections: [
      {
        id: 'how-to-read',
        title: 'How to read the table',
        paragraphs: [
          'Not specified means the linked source did not confirm the detail. Check it during a demo.',
        ],
      },
      {
        id: 'market',
        title: 'Extra names in AZ and RU/CIS',
        paragraphs: [
          'Names in the table (CueDesk, BilliardPOS, BCMS, Biliardo.kz) show up often in global search. In Azerbaijan, clubs more often compare Club Timer / Akinsoft installs, Menyum, Clopos, or Excel — room-time panel vs restaurant till. In Russia/CIS, SoftBilling, Smartbit, Paloma365, Smart BALL, Devpark and ClubSystem are frequently discussed; confirm packages with each vendor. This hub only keeps rows we can source publicly.',
        ],
      },
      {
        id: 'table',
        title: 'Feature comparison',
        paragraphs: [
          'Compare monthly fees for the same table count and include any lighting hardware.',
        ],
        comparison: { venue: 'billiards', vendors: [cueDesk, billiardPos, bcms, biliardo] },
      },
      {
        id: 'notes',
        title: 'Table notes',
        paragraphs: [
          'BilliardPOS and Biliardo.kz sell lighting hardware separately. Heselo does not control table lights.',
        ],
      },
      {
        id: 'sources',
        title: 'Sources',
        paragraphs: [
          'Product names link to the checked pages. The BCMS listing on AppAgg is a secondary source.',
        ],
      },
      {
        id: 'choose',
        title: 'How to choose',
        paragraphs: [
          'First decide whether a light relay is mandatory — if yes, look at BilliardPOS, Biliardo.kz, or other relay products. Then pick the platform (offline Windows vs cloud vs native mobile). Finally weigh language and shift flow: if you need AZ/RU UI and booking → live session → bar → cash in one place, Heselo fills that gap. “Open pricing” alone is not a differentiator — CueDesk, BilliardPOS, and Biliardo.kz also publish rates.',
        ],
      },
    ],
    faq: [
      {
        q: 'Which software is “the best”?',
        a: 'There is no universal winner. A small AZ club may be fine with an AZ/RU cloud panel; a relay or native mobile app needs a different shortlist. Also compare local names such as SoftBilling, Smartbit, or Club Timer on the same scenario.',
      },
      {
        q: 'Does Heselo support light relays?',
        a: 'No. It runs as a tablet/computer panel; lamp automation is separate hardware. If a relay is mandatory, look at BilliardPOS or Biliardo.kz-class tools.',
      },
      {
        q: 'Where are deeper comparisons?',
        a: 'We publish separate guides for CueDesk, BilliardPOS, BCMS, and Biliardo.kz. For hourly rates, see the billiards hourly rates guide.',
      },
    ],
    ctaTitle: 'Validate Heselo against your row in the table',
    ctaBody: 'Share your table count — we will show booking, rates, and cash on your scenario.',
  },
  ru: {
    shortTitle: 'Сравнение программ для бильярда',
    h1: 'Программы для бильярдного клуба — сравнение',
    seoTitle: 'Сравнение программ для бильярда | Heselo',
    seoDescription:
      'Heselo, CueDesk, BilliardPOS, BCMS и Biliardo.kz: таймер, бронь, бар, реле света, платформа и цена. Честная таблица — без affiliate.',
    keywords: [
      'программа для бильярдного клуба',
      'сравнение программ для бильярда',
      'лучшая программа для бильярда',
      'CueDesk BilliardPOS',
    ],
    intro:
      'Поиск программы для бильярдного клуба обычно сводится к одним вопросам: есть ли таймер стола, можно ли задать ночной тариф, попадает ли бар в счёт сеанса, нужно ли реле света? На этой странице собраны часто называемые международные и региональные варианты. Affiliate-ссылок нет; сильные стороны конкурентов не прячем. Heselo — наша панель: ограничения (нет реле, нет QR-членства) указаны открыто.',
    sections: [
      {
        id: 'how-to-read',
        title: 'Как читать таблицу',
        paragraphs: [
          'Пометка «Не указано» означает, что источник не подтверждает условие. Уточните его на демонстрации.',
        ],
      },
      {
        id: 'market',
        title: 'Другие имена на рынке AZ и RU/СНГ',
        paragraphs: [
          'Имена в таблице (CueDesk, BilliardPOS, BCMS, Biliardo.kz) часто встречаются в глобальном поиске. В Азербайджане клубы чаще сравнивают Club Timer / Akinsoft, Menyum, Clopos или Excel — панель времени vs ресторанная касса. В России/СНГ часто обсуждают SoftBilling, Smartbit, Paloma365, Smart BALL, Devpark и ClubSystem; пакеты уточняйте у вендоров. В этом хабе только строки с публичным источником.',
        ],
      },
      {
        id: 'table',
        title: 'Сравнение возможностей',
        paragraphs: [
          'Сравнивайте месячную стоимость для одинакового числа столов с учётом затрат на оборудование для света.',
        ],
        comparison: { venue: 'billiards', vendors: [cueDesk, billiardPos, bcms, biliardo] },
      },
      {
        id: 'notes',
        title: 'Пояснения к таблице',
        paragraphs: [
          'BilliardPOS и Biliardo.kz продают оборудование для света отдельно. Heselo не управляет реле освещения.',
        ],
      },
      {
        id: 'sources',
        title: 'Источники',
        paragraphs: [
          'Названия программ ведут на проверенные страницы. Для BCMS использован вторичный источник — каталог AppAgg.',
        ],
      },
      {
        id: 'choose',
        title: 'Как выбрать',
        paragraphs: [
          'Сначала решите, обязательно ли реле света — если да, смотрите BilliardPOS, Biliardo.kz и другие реле-решения. Затем выберите платформу (офлайн Windows, облако или нативное мобильное). В конце — язык и смена: если нужны AZ/RU и цепочка бронь → живой сеанс → бар → касса в одном месте, Heselo закрывает этот пробел. «Открытая цена» сама по себе не дифференциатор — CueDesk, BilliardPOS и Biliardo.kz тоже публикуют тарифы.',
        ],
      },
    ],
    faq: [
      {
        q: 'Какая программа «лучшая»?',
        a: 'Универсального победителя нет. Небольшому клубу в AZ может хватить облачной панели на AZ/RU; реле или нативное мобильное приложение требуют другого shortlist. Локальные имена вроде SoftBilling, Smartbit или Club Timer сравнивайте по тому же сценарию.',
      },
      {
        q: 'Поддерживает ли Heselo реле света?',
        a: 'Нет. Это панель на планшете/компьютере; автоматизация ламп — отдельное оборудование. Если реле обязательно — смотрите класс BilliardPOS или Biliardo.kz.',
      },
      {
        q: 'Где более подробные сравнения?',
        a: 'Отдельные статьи есть по CueDesk, BilliardPOS, BCMS и Biliardo.kz. По часовым тарифам — статья про почасовые ставки бильярда.',
      },
    ],
    ctaTitle: 'Проверьте Heselo по своей строке в таблице',
    ctaBody: 'Напишите число столов — покажем бронь, тарифы и кассу на вашем сценарии.',
  },
}

export function billiardsSoftwareComparisonGuide(locale: Locale): GuideCopy {
  return {
    slug: 'billiards-software-comparison',
    datePublished: PUBLISHED,
    dateModified: MODIFIED,
    relatedSolutions,
    ...guides[locale],
  }
}

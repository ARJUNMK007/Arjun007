/**
 * Single source of truth for clinic content.
 * Everything here comes from the official Ibn Sina Pro Care Clinic profile.
 * Items the profile does not contain are marked `null` / `pending` and rendered as clearly-labelled placeholders.
 */

export const clinic = {
  name: "Ibn Sina Pro Care Clinic",
  nameAr: "مجمع ابن سينا بروكير الطبي",
  shortName: "ISPC",
  phoneDisplay: "05 06 07 15 55",
  phoneTel: "0506071555",
  // Assumed to be the same as the phone line – confirm with the clinic.
  whatsappIntl: "966506071555",
  address: "Al Oudabaa St, Aziziyah, Jeddah",
  addressAr: "جدة - حي العزيزية، شارع الأدباء",
  shortAddress: "JCZA2875",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Ibn+Sina+Pro+Care+Clinic+Aziziyah+Jeddah",
  social: [
    { label: "Instagram", handle: "ibnsinaclinicjed" },
    { label: "Facebook", handle: "Ibn Sina Pro Care Clinic" },
    { label: "Snapchat", handle: "ibn_sinaclinic" },
    { label: "TikTok", handle: "ibnsipgsu00" },
  ],
  intro:
    "For over four decades, Ibn Sina Pro Care Medical Complex has led the way in delivering integrated healthcare where quality meets comfort, ensuring the health and safety of your family.",
  introAr:
    "على مدار أربعة عقود، يسير مجمع ابن سينا برو كير الطبي بخطى رائدة في تقديم رعاية صحية تتكامل فيها الجودة مع الراحة، لضمان صحة عائلتك وسلامتها.",
  intro2:
    "We constantly strive to achieve the best clinical outcomes through a distinguished team of leading physicians and specialists who place the patient at the heart of their care — attending to both their physical and emotional needs with utmost precision.",
  intro3:
    "Reflecting the deep-rooted trust in our services, we have proudly become our clients’ first and trusted choice for healthcare, built on streamlined procedures, exceptional patient experiences, and the highest standards of physical and emotional care.",
  vision: "To be nationally recognized as a model for an integrated healthcare system.",
  visionAr: "أن يتم الاعتراف بنا على المستوى الوطني كنموذج للنظام الصحي المتكامل",
  goal: "Empowering a healthier community by delivering exceptional medical services that prioritize patient safety and comfort.",
  goalAr: "تمكين مجتمع صحي من خلال تقديم خدمات طبية متميزة تضع سلامة المريض وراحته في مقدمة الأولويات",
  sustainable: [
    "At Ibn Sina Pro Care Complex we are committed to delivering integrated healthcare that preserves our patients’ long-term well-being. Our specialized physicians treat every patient with utmost care and dedication, moving beyond mere symptom management to deliver effective treatments that achieve sustainable health outcomes.",
    "Guided by a personalized care philosophy, we honor the dignity and unique needs of every patient — far beyond transactional care. We strive to build lasting relationships with our patients and their families, founded on trust, reliability, and continuous support.",
  ],
} as const;

export const values = [
  { key: "hospitality", en: "Hospitality", ar: "الترحيب", icon: "home" },
  { key: "inclusivity", en: "Inclusivity", ar: "الشمولية", icon: "users" },
  { key: "compassion", en: "Compassion", ar: "التعاطف", icon: "heart" },
  { key: "excellence", en: "Excellence", ar: "التميز", icon: "award" },
  { key: "creativity", en: "Creativity", ar: "الإبداع", icon: "sparkles" },
  { key: "responsibility", en: "Responsibility", ar: "المسؤولية", icon: "shield" },
] as const;

export const hospitalityQuote =
  "Welcoming and serving our guests is our top priority, creating an exceptional and memorable experience.";

/** Figures supported by the clinic profile. */
export const stats = [
  { value: 40, suffix: "+", label: "Years of healthcare", note: "Over four decades serving families in Jeddah." },
  { value: 13, suffix: "", label: "Physicians & dentists", note: "Medical and dental specialists in one complex." },
  { value: 8, suffix: "", label: "Departments & services", note: "From emergency care to residency screening." },
  { value: 24, suffix: "/7", label: "Emergency readiness", note: "Integrated with our stat lab and radiology." },
] as const;

export type IconKey =
  | "pulse" | "stethoscope" | "baby" | "tooth" | "bone" | "scan" | "flask" | "idcard";

export type Service = { title: string; description: string };
export type Department = {
  slug: string;
  name: string;
  short: string;
  nameAr: string;
  tagline: string;
  taglineAr: string;
  intro: string;
  image: string;
  imageAlt: string;
  icon: IconKey;
  services: Service[];
};

export const departments: Department[] = [
  {
    slug: "general-medicine-emergency",
    name: "General Medicine & Emergency",
    short: "Emergency",
    nameAr: "الطب العام والطوارئ",
    tagline: "Rapid, precise emergency care with round-the-clock readiness.",
    taglineAr: "رعاية طارئة شاملة تتسم بالسرعة والدقة والجاهزية على مدار الساعة.",
    intro:
      "We recognize that time is critical during emergencies — so we provide comprehensive, rapid and precise emergency care with maximum readiness, around the clock.",
    image: "/images/values.jpg",
    imageAlt: "Patient monitoring equipment",
    icon: "pulse",
    services: [
      { title: "Immediate Response & Urgent Care", description: "Prompt medical intervention for acute and sudden conditions, minimizing waiting times and ensuring timely, effective treatment." },
      { title: "Rapid Diagnosis & Precise Assessment", description: "Advanced equipment for instant vital-sign monitoring, enabling swift, life-saving clinical decisions." },
      { title: "24/7 Emergency Readiness", description: "Our emergency department operates around the clock with fully equipped medical and nursing teams." },
      { title: "Seamless Specialist Referrals", description: "Immediate coordination with in-house specialists and consultants to guarantee uninterrupted care." },
      { title: "Stabilization & Immediate Follow-up", description: "Stabilizing the patient’s condition and providing guidance for recovery or ongoing treatment." },
      { title: "Integrated Care & Facilities", description: "Directly integrated with our stat lab and radiology for rapid turnaround of results." },
    ],
  },
  {
    slug: "internal-medicine",
    name: "Internal Medicine",
    short: "Internal Medicine",
    nameAr: "عيادة الأمراض الباطنية",
    tagline: "Diagnosis and long-term management of internal and chronic conditions.",
    taglineAr: "تشخيص وعلاج ومتابعة الأمراض الباطنية والمزمنة وفق أحدث البروتوكولات.",
    intro:
      "An integrated spectrum of services to diagnose, treat and manage internal and chronic conditions — following the latest international protocols, with precision and compassion.",
    image: "/images/internal.jpg",
    imageAlt: "Physician with stethoscope and clipboard",
    icon: "stethoscope",
    services: [
      { title: "Chronic Disease Management", description: "Customized treatment plans and regular monitoring for hypertension and diabetes to prevent complications." },
      { title: "Gastrointestinal & Digestive Health", description: "Diagnosing and treating digestive disorders, IBS, GERD and H. pylori infections." },
      { title: "Respiratory & Chest Care", description: "Management of respiratory diseases, with control of asthma attacks and chronic chest pain." },
      { title: "Hematology & Lipid Profile Management", description: "Managing anemia and controlling cholesterol and triglycerides to preserve cardiovascular health." },
      { title: "Endocrine & Internal Organ Health", description: "Thyroid disorders and vital organs including the liver, gallbladder and pancreas." },
      { title: "Preventive Health & Comprehensive Checkups", description: "Wellness packages and routine screenings for early detection and prevention." },
    ],
  },
  {
    slug: "obstetrics-gynecology",
    name: "Obstetrics & Gynecology",
    short: "OB / GYN",
    nameAr: "عيادة النساء والتوليد",
    tagline: "Care tailored to every woman’s needs across all stages of life.",
    taglineAr: "رعاية متكاملة تلبي احتياجات المرأة في كافة مراحل حياتها.",
    intro:
      "We are proud to offer an integrated healthcare system tailored to meet every woman’s needs across all stages of life — utilizing advanced medical technologies delivered by a specialized team that puts patient comfort and safety first.",
    image: "/images/goal-hand.jpg",
    imageAlt: "Physician offering an open hand",
    icon: "baby",
    services: [
      { title: "Maternity Care & Fetal Monitoring", description: "Comprehensive, regular prenatal checkups to monitor fetal growth and maternal well-being, with continuous support through labor and postpartum care." },
      { title: "High-Risk Pregnancy Management", description: "Specialized, high-level care protocols guaranteeing optimal safety and health outcomes for both mother and baby." },
      { title: "Fertility & Infertility Treatments", description: "Advanced diagnostic and therapeutic solutions for delayed conception, with tailored plans to help couples fulfill their dream of parenthood." },
      { title: "Early Detection & Preventive Care", description: "Early screening programs including cervical cancer screening, PAP smears and detection of gynecological tumors." },
      { title: "Hormonal Imbalance & PCOS Treatment", description: "Expert management of menstrual disorders, Polycystic Ovary Syndrome (PCOS) and hormonal imbalances using modern therapies." },
      { title: "Advanced Ultrasound Diagnostics", description: "State-of-the-art ultrasound for accurate imaging, fetal development tracking and precise diagnosis — safely and non-invasively." },
      { title: "Gynecological Infection & Cervical Care", description: "Effective, specialized treatments for vaginal infections and cervical erosion to prevent complications and restore comfort." },
    ],
  },
  {
    slug: "dental",
    name: "Dental Clinic",
    short: "Dental",
    nameAr: "عيادة الأسنان",
    tagline: "Therapeutic and cosmetic dentistry for a healthy, confident smile.",
    taglineAr: "أحدث التقنيات العلاجية والتجميلية لابتسامة صحية وجذابة.",
    intro:
      "Advanced therapeutic and cosmetic techniques combined with the highest quality standards, for a comfortable experience and precise results that restore your confidence.",
    image: "/images/dental.jpg",
    imageAlt: "Close-up of a healthy smile",
    icon: "tooth",
    services: [
      { title: "Diagnosis & Dental Care", description: "Advanced diagnostic tools and customized treatment plans for optimal outcomes." },
      { title: "Orthodontics & Bite Alignment", description: "Traditional braces and clear aligners to correct crowding, misalignment and bite." },
      { title: "Periodontal Care & Gum Health", description: "Programs to manage gum inflammation and maintain long-term tooth stability." },
      { title: "Endodontics & Root Canal Therapy", description: "Modern root canal techniques that relieve pain and preserve the natural tooth." },
      { title: "Painless Tooth & Molar Extraction", description: "Simple and surgical extractions, including impacted molars, with utmost gentleness." },
    ],
  },
  {
    slug: "orthopedics",
    name: "Orthopedic Clinic",
    short: "Orthopedics",
    nameAr: "عيادة العظام",
    tagline: "Restoring pain-free movement for bones, joints and spine.",
    taglineAr: "استعادة حريتك في الحركة بدون ألم، لعظام ومفاصل سليمة.",
    intro:
      "We believe in restoring your freedom of movement without pain, with a comprehensive range of services for the health of your bones and joints.",
    image: "/images/ortho.jpg",
    imageAlt: "Illustration of a knee joint",
    icon: "bone",
    services: [
      { title: "Advanced & Accurate Diagnosis", description: "The latest diagnostic tools and imaging to tailor an optimal plan for every patient." },
      { title: "Joint & Spine Pain Management", description: "Non-invasive approaches for osteoarthritis, back pain and tendonitis." },
      { title: "Fracture & Trauma Care", description: "Immediate care for fractures and dislocations, with close monitoring of healing." },
      { title: "Sports Injuries & Rehabilitation", description: "Treatment plans for ligament tears, cartilage injuries and muscle strains." },
      { title: "Follow-up & Physical Rehabilitation", description: "Integrated rehab plans with physical therapy experts." },
    ],
  },
  {
    slug: "radiology-imaging",
    name: "Advanced Radiology & Imaging",
    short: "Radiology",
    nameAr: "التصوير الإشعاعي",
    tagline: "Digital X-ray, ultrasound and CT for fast, accurate diagnosis.",
    taglineAr: "تشخيص دقيق وسريع بالأشعة السينية والسونار والتصوير الطبقي.",
    intro:
      "Diagnostic imaging and CT services using digital X-ray and ultrasound technology — delivering fast, accurate diagnoses that guide effective treatment planning.",
    image: "/images/radiology.jpg",
    imageAlt: "Radiologist reviewing digital X-ray images",
    icon: "scan",
    services: [
      { title: "Maximum Safety & High Precision", description: "Modern systems that minimize radiation exposure while maintaining image clarity." },
      { title: "Specialized Expertise", description: "Qualified radiologists and technologists skilled in advanced protocols." },
      { title: "Patient Comfort & Privacy", description: "A safe, seamless and dignified experience with complete privacy." },
      { title: "Seamless Medical Integration", description: "High-resolution imaging and detailed reports delivered promptly to your physician." },
    ],
  },
  {
    slug: "laboratory",
    name: "Laboratory Tests",
    short: "Laboratory",
    nameAr: "التحاليل المخبرية",
    tagline: "Automated testing to international standards of quality.",
    taglineAr: "نتائج سريعة ودقيقة وفق أعلى معايير الجودة العالمية.",
    intro:
      "Fully integrated diagnostic services to the highest international standards, with automated testing technology for fast, precise results.",
    image: "/images/lab.jpg",
    imageAlt: "Laboratory technician handling samples",
    icon: "flask",
    services: [
      { title: "Comprehensive Blood Tests", description: "Organ functions, hemoglobin, blood glucose and lipid profiles." },
      { title: "Hormonal & Endocrine Testing", description: "Evaluating glandular functions and hormonal balance." },
      { title: "Immunology & Serology", description: "Detecting antibodies, infectious agents and autoimmune disorders." },
      { title: "Preventive Health Packages", description: "Customized screenings for early disease detection and wellness." },
    ],
  },
  {
    slug: "residency-medical-test",
    name: "Residency Medical Test",
    short: "Residency Test",
    nameAr: "فحص العمالة الوافدة",
    tagline: "MOH-compliant expatriate screening, linked to Efada.",
    taglineAr: "فحص طبي شامل وفق اشتراطات وزارة الصحة، مع الربط عبر منصة إفادة.",
    intro:
      "Comprehensive screening for expatriate workers in full compliance with Ministry of Health standards — assessing medical fitness and safeguarding public health.",
    image: "/images/residency.jpg",
    imageAlt: "Medical form being completed",
    icon: "idcard",
    services: [
      { title: "Laboratory Testing", description: "Blood panels for viral infections, tropical diseases and mandatory safety screenings." },
      { title: "Radiology & Clinical Examination", description: "Chest X-ray for respiratory conditions and tuberculosis, with a thorough clinical evaluation." },
      { title: "Instant Digital Integration", description: "Automated result submission through Efada, linked with Absher / Muqeem." },
      { title: "Individuals & Corporate Clients", description: "An expedited, dedicated workflow with strict data confidentiality." },
    ],
  },
];

export type Doctor = {
  slug: string;
  name: string;
  nameAr: string;
  role: string;
  department: string; // department slug
  nationality: string;
  team: "medical" | "dental";
  image: string;
  /** Not provided in the clinic profile – to be collected from each doctor. */
  qualifications: string[];
  bio: string | null;
};

const doc = (
  slug: string, name: string, nameAr: string, role: string, department: string, nationality: string, team: "medical" | "dental",
): Doctor => ({ slug, name, nameAr, role, department, nationality, team, image: `/images/doctors/${slug.split("-")[0]}.jpg`, qualifications: [], bio: null });

export const doctors: Doctor[] = [
  doc("adel-abdulaty", "Dr. Adel Abdulaty", "د. عادل عبد العاطي", "Internal Medicine Specialist", "internal-medicine", "Egyptian", "medical"),
  doc("mervat-abdulsalam", "Dr. Mervat Abdulsalam", "د. ميرفت عبد السلام", "Obstetrics & Gynecologist", "obstetrics-gynecology", "Egyptian", "medical"),
  doc("muhammed-ali", "Dr. Muhammed Ali", "د. محمد علي", "Senior Orthopedic Surgeon", "orthopedics", "Indian", "medical"),
  doc("maryam-mueez", "Dr. Maryam Mueez", "د. مريم معيز", "Internal Medicine Specialist", "internal-medicine", "Pakistani", "medical"),
  doc("saba-kanwal", "Dr. Saba Kanwal", "د. صبا كنول", "Obstetrics & Gynecologist", "obstetrics-gynecology", "Pakistani", "medical"),
  // Department mapping for the four below is an assumption – confirm with the clinic.
  doc("essam-dahab", "Dr. Essam Dahab", "د. عصام دهب", "General Surgeon", "general-medicine-emergency", "Egyptian", "medical"),
  doc("mahmoud-faraj", "Dr. Mahmoud Mohamed Faraj", "د. محمود محمد فرج", "Pediatrician", "general-medicine-emergency", "Egyptian", "medical"),
  doc("ibrahim-salama", "Dr. Ibrahim Abdelsalam Salama", "د. إبراهيم عبد السلام سلامة", "General Practitioner", "general-medicine-emergency", "Egyptian", "medical"),
  doc("haifa-yousif", "Dr. Haifa Yousif", "د. هيفاء يوسف", "General Practitioner", "general-medicine-emergency", "Sudanese", "medical"),
  doc("ayaz", "Dr. Mohammad Ayaz", "د. محمد أياز", "Orthodontist", "dental", "Indian", "dental"),
  doc("rakhshinda-nahid", "Dr. Rakhshinda Nahid", "د. راخشيندا ناهد", "Periodontist & Implantologist", "dental", "Indian", "dental"),
  doc("abdulaziz-bobah", "Dr. Abdulaziz Awad Bobah", "د. عبدالعزيز عوض بوبا", "General Dentist", "dental", "Yemeni", "dental"),
  doc("farhan-hashmi", "Dr. Farhan Hashmi", "د. فرحان هاشمي", "General Dentist", "dental", "Indian", "dental"),
];

export const getDepartment = (slug: string) => departments.find((d) => d.slug === slug);
export const getDoctor = (slug: string) => doctors.find((d) => d.slug === slug);
export const doctorsIn = (deptSlug: string) => doctors.filter((d) => d.department === deptSlug);

export type HealthPackage = {
  slug: string;
  tag: string;
  title: string;
  description: string;
  items: string[];
  price: number | null; // null = to be confirmed by clinic
  featured?: boolean;
  cta: string;
};

export const packages: HealthPackage[] = [
  {
    slug: "preventive-checkup",
    tag: "Preventive",
    title: "Preventive Health Checkup",
    description: "Routine screenings for early detection, drawing on our internal medicine clinic and laboratory.",
    items: ["Internal medicine consultation", "Comprehensive blood tests (organ function, glucose, lipids)", "Hormonal & endocrine testing where indicated", "Inclusions tailored and confirmed by the clinic"],
    price: null,
    cta: "Enquire & book",
  },
  {
    slug: "residency-individual",
    tag: "For individuals",
    title: "Residency Medical Test",
    description: "MOH-compliant screening for expatriate workers, with results submitted via Efada.",
    items: ["Viral & tropical disease blood panels", "Chest X-ray screening", "Thorough clinical evaluation", "Results linked to Absher / Muqeem"],
    price: null,
    featured: true,
    cta: "Book residency test",
  },
  {
    slug: "residency-corporate",
    tag: "For companies",
    title: "Corporate Residency Screening",
    description: "A dedicated, expedited workflow for employers, with strict data confidentiality.",
    items: ["Same MOH-approved test protocol", "Expedited processing for groups", "Digital submission via Efada", "Volume terms set by the clinic"],
    price: null,
    cta: "Request a quote",
  },
];

export type GalleryItem = { src: string; alt: string; category: "facilities" | "team" | "care" };
export const gallery: GalleryItem[] = [
  { src: "/images/team-corridor.jpg", alt: "Our medical team", category: "team" },
  { src: "/images/radiology.jpg", alt: "Radiology image review", category: "facilities" },
  { src: "/images/lab.jpg", alt: "Laboratory sample handling", category: "facilities" },
  { src: "/images/values.jpg", alt: "Patient monitoring", category: "facilities" },
  { src: "/images/dental.jpg", alt: "Dental care", category: "care" },
  { src: "/images/doctors/mervat.jpg", alt: "Dr. Mervat Abdulsalam", category: "team" },
  { src: "/images/corridor.jpg", alt: "Clinic corridor", category: "facilities" },
  { src: "/images/internal.jpg", alt: "Consultation", category: "care" },
  { src: "/images/vision-lungs.jpg", alt: "Digital diagnostics", category: "facilities" },
  { src: "/images/doctors/muhammed.jpg", alt: "Dr. Muhammed Ali", category: "team" },
  { src: "/images/residency.jpg", alt: "Residency medical test paperwork", category: "care" },
  { src: "/images/goal-hand.jpg", alt: "Patient-centred care", category: "care" },
];

/** Draft topics only – articles must be written and medically reviewed by the clinic before publishing. */
export type Article = { slug: string; category: string; title: string; image: string; status: "draft" | "published"; date: string | null };
export const articles: Article[] = [
  { slug: "routine-screenings", category: "Preventive Care", title: "Why routine screenings matter: a guide to early detection", image: "/images/vision-lungs.jpg", status: "draft", date: null },
  { slug: "understanding-pcos", category: "Women’s Health", title: "Understanding PCOS: signs, diagnosis and modern treatment options", image: "/images/goal-hand.jpg", status: "draft", date: null },
  { slug: "diabetes-hypertension", category: "Chronic Care", title: "Living well with diabetes and hypertension: why monitoring matters", image: "/images/internal.jpg", status: "draft", date: null },
  { slug: "aligners-or-braces", category: "Dental", title: "Clear aligners or traditional braces? Choosing your orthodontic path", image: "/images/dental.jpg", status: "draft", date: null },
  { slug: "sport-after-ligament-injury", category: "Orthopedics", title: "Returning to sport safely after a ligament injury", image: "/images/ortho.jpg", status: "draft", date: null },
  { slug: "lipid-profile", category: "Diagnostics", title: "What your lipid profile tells you about heart health", image: "/images/lab.jpg", status: "draft", date: null },
];

export const nav = [
  { href: "/", label: "Home", ar: "الرئيسية" },
  { href: "/about", label: "About Us", ar: "من نحن" },
  { href: "/departments", label: "Departments", ar: "الأقسام" },
  { href: "/doctors", label: "Doctors", ar: "الأطباء" },
  { href: "/services", label: "Services", ar: "الخدمات" },
  { href: "/packages", label: "Health Packages", ar: "الباقات الصحية" },
  { href: "/contact", label: "Contact", ar: "اتصل بنا" },
] as const;

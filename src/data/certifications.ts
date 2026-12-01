// Coursera certificates. Only the ones that support the portfolio (AI, CS, software, maths) are listed;
// general-education courses and beginner Python courses are left out on purpose.
// `issuer` / `date` are left empty where the certificate list didn't include them.

export type Cert = {
  title: string;
  issuer?: string;
  date?: string; // "Month YYYY"
  url: string;
  group: "AI & Data" | "Computer Science" | "Software & Web" | "Mathematics";
  featured?: boolean;
};

export const CERT_GROUPS: Cert["group"][] = ["AI & Data", "Computer Science", "Software & Web", "Mathematics"];

export const certifications: Cert[] = [
  // AI & Data
  { title: "Introduction to Computer Vision and Image Processing", issuer: "IBM", date: "September 2026", url: "https://www.coursera.org/account/accomplishments/verify/RV199VCMQTPC", group: "AI & Data", featured: true },
  { title: "Search Engines for Web and Enterprise Data", issuer: "The Hong Kong University of Science and Technology", date: "August 2026", url: "https://www.coursera.org/account/accomplishments/verify/4G7YQBQIWZ5T", group: "AI & Data" },
  { title: "Python for Data Analysis: Pandas & NumPy", issuer: "Coursera", date: "November 2025", url: "https://www.coursera.org/account/accomplishments/verify/LEKP4F9XTS9H", group: "AI & Data" },
  { title: "Introduction to Data Science in Python", issuer: "University of Michigan", date: "November 2025", url: "https://www.coursera.org/account/accomplishments/verify/2KCKU6ZMA85F", group: "AI & Data" },
  { title: "Data Science Methodology: Apply the Framework in Real Projects", url: "https://www.coursera.org/account/accomplishments/verify/ZZZRNT4BAEWP", group: "AI & Data" },
  { title: "Database Management Essentials", issuer: "University of Colorado System", date: "July 2025", url: "https://www.coursera.org/account/accomplishments/verify/0FSZ0QV73P1X", group: "AI & Data" },

  // Computer Science
  { title: "Greedy Algorithms, Minimum Spanning Trees, and Dynamic Programming", issuer: "Stanford Online", date: "July 2026", url: "https://www.coursera.org/account/accomplishments/verify/WJZW0ZO5VRAY", group: "Computer Science", featured: true },
  { title: "Programming Languages, Part A", issuer: "University of Washington", date: "September 2026", url: "https://www.coursera.org/account/accomplishments/verify/C9RQYKBSSDNA", group: "Computer Science", featured: true },
  { title: "Computer Simulations", issuer: "University of California, Davis", date: "October 2026", url: "https://www.coursera.org/account/accomplishments/verify/6ON42E4TYB6R", group: "Computer Science" },
  { title: "Operating Systems and You: Becoming a Power User", issuer: "Google", date: "June 2026", url: "https://www.coursera.org/account/accomplishments/verify/JPJYPF4O4A9Z", group: "Computer Science", featured: true },
  { title: "Data Structures", issuer: "University of California San Diego", date: "July 2025", url: "https://www.coursera.org/account/accomplishments/verify/M9YVDSEAOKE3", group: "Computer Science" },

  // Software & Web
  { title: "Advanced Styling with Responsive Design", issuer: "University of Michigan", date: "September 2026", url: "https://www.coursera.org/account/accomplishments/verify/ORZMB40U2DMC", group: "Software & Web" },
  { title: "Engineering Practices for Building Quality Software", url: "https://www.coursera.org/account/accomplishments/verify/854A8M4OVFWI", group: "Software & Web" },
  { title: "Software Development Processes and Methodologies", issuer: "University of Minnesota", date: "February 2026", url: "https://www.coursera.org/account/accomplishments/verify/1QOLDYR51QL9", group: "Software & Web" },
  { title: "Interactivity with JavaScript", issuer: "University of Michigan", date: "March 2025", url: "https://www.coursera.org/account/accomplishments/verify/8U61640X4AU9", group: "Software & Web" },

  // Mathematics
  { title: "Introduction to Graph Theory", issuer: "University of California San Diego", date: "February 2026", url: "https://www.coursera.org/account/accomplishments/verify/VL6B7JBJZDB8", group: "Mathematics" },
  { title: "Combinatorics and Probability", issuer: "University of California San Diego", date: "February 2026", url: "https://www.coursera.org/account/accomplishments/verify/H99WM5CVSKF3", group: "Mathematics" },
  { title: "Quantitative Methods", issuer: "University of Amsterdam", date: "February 2026", url: "https://www.coursera.org/account/accomplishments/verify/XYAK0XO06IS8", group: "Mathematics" },
  { title: "Matrix Algebra for Engineers", issuer: "The Hong Kong University of Science and Technology", date: "March 2025", url: "https://www.coursera.org/account/accomplishments/verify/Z36IYHFM0RTG", group: "Mathematics" },
];

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** For sorting newest first ("Month YYYY" → a number; undated ones sort last). */
export const sortKey = (c: Cert) => {
  if (!c.date) return -1;
  const [m, y] = c.date.split(" ");
  return Number(y) * 12 + MONTHS.indexOf(m);
};

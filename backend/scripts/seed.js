import { prisma } from "../config/prisma.js";
import { firebaseAuth } from "../config/firebase.js";

const PASSWORD = "Demo@12345";
const daysFromNow = (d) => {
  const x = new Date();
  x.setDate(x.getDate() + d);
  x.setHours(0, 0, 0, 0);
  return x;
};

const skillLinks = (names) =>
  names.map((name) => ({ skill: { connectOrCreate: { where: { name }, create: { name } } } }));

// Creates the Firebase account if missing, and resets its password to the demo password
async function ensureFirebaseUser(email, name) {
  try {
    const existing = await firebaseAuth.getUserByEmail(email);
    await firebaseAuth.updateUser(existing.uid, { password: PASSWORD });
    return existing;
  } catch (err) {
    if (err.code !== "auth/user-not-found") throw err;
    return firebaseAuth.createUser({ email, password: PASSWORD, displayName: name });
  }
}

async function ensureUser({ email, name, role, phone }) {
  const fb = await ensureFirebaseUser(email, name);
  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    user = await prisma.user.create({
      data: { firebaseUid: fb.uid, email, name, role, phone, subscriptions: { create: { plan: "FREE" } } },
    });
  }
  return user;
}

// ---------------- DATA ----------------
const admin = { email: "admin@example.com", name: "Admin User", role: "ADMIN" };

const companies = {
  himalayan: { email: "employer1@example.com", owner: "Himalayan Tech HR", name: "Himalayan Tech Solutions", industry: "IT & Software", location: "Pokhara", about: "A Pokhara-based software company building web and mobile products." },
  annapurna: { email: "employer2@example.com", owner: "Annapurna Eng HR", name: "Annapurna Engineering Works", industry: "Engineering", location: "Pokhara", about: "Electrical, civil and mechanical engineering contractor in Gandaki Province." },
  fewa: { email: "employer3@example.com", owner: "Fewa Hospitality HR", name: "Fewa Hospitality Group", industry: "Hospitality & Tourism", location: "Pokhara", about: "Hotels, restaurants and trekking services around Phewa Lake." },
  gandaki: { email: "employer4@example.com", owner: "Gandaki Design HR", name: "Gandaki Design Studio", industry: "Design & Media", location: "Pokhara", about: "A creative studio for branding, video and digital design." },
  everest: { email: "employer5@example.com", owner: "Everest Finance HR", name: "Everest Finance Ltd", industry: "Banking & Finance", location: "Kathmandu", about: "A finance company offering loans, savings and advisory services." },
  sagarmatha: { email: "employer6@example.com", owner: "Sagarmatha Health HR", name: "Sagarmatha Health Care", industry: "Healthcare & Nursing", location: "Kathmandu", about: "A multi-specialty hospital group." },
  lumbini: { email: "employer7@example.com", owner: "Lumbini Education HR", name: "Lumbini Education Network", industry: "Education & Training", location: "Butwal", about: "Schools and training centres in Lumbini Province." },
  koshi: { email: "employer8@example.com", owner: "Koshi Agro HR", name: "Koshi Agro Industries", industry: "Agriculture", location: "Biratnagar", about: "Agricultural products and farm support services." },
};

// [company, title, category, location, jobType, workMode, salaryMin, salaryMax, vacancies, skills]
const jobs = [
  ["himalayan", "Full Stack Developer", "IT & Software", "Pokhara", "FULL_TIME", "HYBRID", 60000, 95000, 2, ["React", "Node.js", "PostgreSQL"]],
  ["himalayan", "Junior QA Engineer", "IT & Software", "Pokhara", "FULL_TIME", "ONSITE", 30000, 45000, 1, ["Testing", "Postman", "SQL"]],
  ["himalayan", "Software Engineering Intern", "IT & Software", "Pokhara", "INTERNSHIP", "ONSITE", 10000, 15000, 3, ["JavaScript", "Git"]],
  ["annapurna", "Electrical Engineer", "Electrical Engineering", "Pokhara", "FULL_TIME", "ONSITE", 50000, 80000, 2, ["AutoCAD", "Wiring", "Safety"]],
  ["annapurna", "Site Civil Engineer", "Civil Engineering", "Pokhara", "FULL_TIME", "ONSITE", 45000, 70000, 2, ["AutoCAD", "Estimation", "Site Supervision"]],
  ["annapurna", "Mechanical Maintenance Engineer", "Mechanical Engineering", "Pokhara", "CONTRACT", "ONSITE", 40000, 60000, 1, ["Maintenance", "SolidWorks", "Safety"]],
  ["fewa", "Front Desk Executive", "Hospitality & Tourism", "Pokhara", "FULL_TIME", "ONSITE", 25000, 35000, 2, ["Communication", "English", "Customer Service"]],
  ["fewa", "Trekking Operations Coordinator", "Hospitality & Tourism", "Pokhara", "FULL_TIME", "ONSITE", 35000, 50000, 1, ["Trekking", "Planning", "Communication"]],
  ["fewa", "Chef de Partie", "Hospitality & Tourism", "Pokhara", "FULL_TIME", "ONSITE", 35000, 55000, 2, ["Cooking", "Food Safety"]],
  ["gandaki", "Graphic Designer", "Design & Media", "Pokhara", "PART_TIME", "REMOTE", 20000, 35000, 1, ["Photoshop", "Illustrator", "Figma"]],
  ["gandaki", "Video Editor", "Design & Media", "Pokhara", "CONTRACT", "REMOTE", 25000, 40000, 1, ["Premiere Pro", "After Effects"]],
  ["everest", "Accountant", "Accounting", "Kathmandu", "FULL_TIME", "ONSITE", 35000, 55000, 2, ["Tally", "Excel", "VAT"]],
  ["everest", "Relationship Officer", "Banking & Finance", "Kathmandu", "FULL_TIME", "ONSITE", 30000, 50000, 3, ["Sales", "Communication", "Banking"]],
  ["everest", "Credit Analyst", "Banking & Finance", "Lalitpur", "FULL_TIME", "HYBRID", 55000, 85000, 1, ["Financial Analysis", "Excel", "Risk"]],
  ["sagarmatha", "Staff Nurse", "Healthcare & Nursing", "Kathmandu", "FULL_TIME", "ONSITE", 30000, 45000, 5, ["Patient Care", "First Aid"]],
  ["sagarmatha", "Medical Lab Technician", "Healthcare & Nursing", "Lalitpur", "FULL_TIME", "ONSITE", 30000, 42000, 2, ["Lab Testing", "Safety"]],
  ["sagarmatha", "HR Officer", "Administration & HR", "Kathmandu", "FULL_TIME", "ONSITE", 35000, 50000, 1, ["Recruitment", "Communication", "MS Office"]],
  ["lumbini", "Secondary School Math Teacher", "Education & Training", "Butwal", "FULL_TIME", "ONSITE", 28000, 40000, 2, ["Teaching", "Mathematics"]],
  ["lumbini", "Computer Instructor", "Education & Training", "Butwal", "PART_TIME", "ONSITE", 15000, 25000, 1, ["Computer Basics", "MS Office"]],
  ["lumbini", "Legal Assistant", "Legal", "Butwal", "FULL_TIME", "ONSITE", 25000, 40000, 1, ["Legal Drafting", "Research"]],
  ["koshi", "Agriculture Technician", "Agriculture", "Biratnagar", "FULL_TIME", "ONSITE", 28000, 42000, 2, ["Crop Management", "Field Work"]],
  ["koshi", "Sales Executive", "Sales & Marketing", "Biratnagar", "FULL_TIME", "ONSITE", 25000, 45000, 3, ["Sales", "Negotiation", "Communication"]],
  ["koshi", "Marketing Intern", "Sales & Marketing", "Biratnagar", "INTERNSHIP", "HYBRID", 8000, 12000, 2, ["Social Media", "Content"]],
];

const seekers = [
  { email: "seeker1@example.com", name: "Anil Thapa", phone: "9812345601", headline: "Electrical engineering graduate", targetRole: "Electrical Engineering", location: "Pokhara", experienceYears: 2, skills: ["AutoCAD", "Wiring", "Safety"] },
  { email: "seeker2@example.com", name: "Sita Gurung", phone: "9812345602", headline: "Full stack developer", targetRole: "IT & Software", location: "Pokhara", experienceYears: 1, skills: ["React", "Node.js", "JavaScript"] },
  { email: "seeker3@example.com", name: "Ramesh Karki", phone: "9812345603", headline: "Accounting graduate", targetRole: "Accounting", location: "Kathmandu", experienceYears: 3, skills: ["Tally", "Excel"] },
  { email: "seeker4@example.com", name: "Mina Rai", phone: "9812345604", headline: "Registered nurse", targetRole: "Healthcare & Nursing", location: "Kathmandu", experienceYears: 2, skills: ["Patient Care", "First Aid"] },
];

// [seeker email, job title, status]
const applications = [
  ["seeker1@example.com", "Electrical Engineer", "SHORTLISTED"],
  ["seeker1@example.com", "Mechanical Maintenance Engineer", "PENDING"],
  ["seeker2@example.com", "Full Stack Developer", "HIRED"],
  ["seeker2@example.com", "Software Engineering Intern", "PENDING"],
  ["seeker2@example.com", "Junior QA Engineer", "REJECTED"],
  ["seeker3@example.com", "Accountant", "PENDING"],
  ["seeker4@example.com", "Staff Nurse", "SHORTLISTED"],
];

// ---------------- RUN ----------------
async function main() {
  console.log("Seeding demo data...");

  await ensureUser(admin);

  const companyIds = {};
  for (const [key, c] of Object.entries(companies)) {
    const owner = await ensureUser({ email: c.email, name: c.owner, role: "EMPLOYER" });
    const company = await prisma.company.upsert({
      where: { employerId: owner.id },
      update: {},
      create: { employerId: owner.id, name: c.name, industry: c.industry, location: c.location, description: c.about, website: "https://example.com" },
    });
    companyIds[key] = company.id;
  }

  let created = 0;
  for (const [key, title, category, location, jobType, workMode, salaryMin, salaryMax, vacancies, skills] of jobs) {
    const companyId = companyIds[key];
    const exists = await prisma.job.findFirst({ where: { companyId, title } });
    if (exists) continue;
    await prisma.job.create({
      data: {
        companyId, title, category, location, jobType, workMode, salaryMin, salaryMax, vacancies,
        description: `${companies[key].name} is looking for a ${title} to join our team in ${location}. You will work closely with the team, take ownership of your tasks and help us deliver quality results. Key skills: ${skills.join(", ")}. Fresh graduates are welcome to apply. (Sample data for project demonstration.)`,
        deadline: daysFromNow(30 + Math.floor(Math.random() * 30)),
        status: "PUBLISHED",
        skills: { create: skillLinks(skills) },
      },
    });
    created++;
  }

  const seekerIds = {};
  for (const s of seekers) {
    const user = await ensureUser({ email: s.email, name: s.name, role: "SEEKER", phone: s.phone });
    seekerIds[s.email] = user.id;
    await prisma.seekerProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id, headline: s.headline, targetRole: s.targetRole, location: s.location,
        experienceYears: s.experienceYears, skills: { create: skillLinks(s.skills) },
      },
    });
  }

  for (const [email, title, status] of applications) {
    const job = await prisma.job.findFirst({ where: { title } });
    if (!job) continue;
    await prisma.application.upsert({
      where: { jobId_seekerId: { jobId: job.id, seekerId: seekerIds[email] } },
      update: {},
      create: { jobId: job.id, seekerId: seekerIds[email], status, coverLetter: "I am interested in this position and would be glad to discuss it further." },
    });
  }

  console.log(`Done. ${created} new jobs created.\n`);
  console.log(`Demo password for every account: ${PASSWORD}`);
  console.log("Admin:     admin@example.com");
  console.log("Employers: employer1@example.com ... employer8@example.com");
  console.log("Seekers:   seeker1@example.com ... seeker4@example.com");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    process.exit();
  });
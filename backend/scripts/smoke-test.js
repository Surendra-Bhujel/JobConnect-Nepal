import "dotenv/config";

const BASE = process.env.API_URL || "http://localhost:5000/api";
const KEY = process.env.FIREBASE_WEB_API_KEY;
const PASSWORD = "Demo@12345";
let pass = 0;
let fail = 0;

async function login(email) {
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: PASSWORD, returnSecureToken: true }),
  });
  const data = await res.json();
  if (!data.idToken) throw new Error(`Login failed for ${email}: ${data.error?.message}`);
  return data.idToken;
}

async function call(method, path, token, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch { /* not JSON */ }
  return { status: res.status, data };
}

function check(name, ok, detail = "") {
  ok ? pass++ : fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : "  -> " + detail}`);
}

async function main() {
  if (!KEY) throw new Error("Set FIREBASE_WEB_API_KEY in backend/.env");

  const seeker = await login("seeker1@example.com");
  const employer = await login("employer2@example.com");
  const employer2 = await login("employer1@example.com");

  // --- Public ---
  let r = await call("GET", "/stats");
  check("GET /stats returns 200", r.status === 200, r.status);

  r = await call("GET", "/jobs");
  check("GET /jobs returns jobs", r.status === 200 && r.data?.total > 0, r.status);

  r = await call("GET", "/jobs?q=electrical");
  check("Search 'electrical' finds a job", r.data?.jobs?.some((j) => /electrical/i.test(j.title)), JSON.stringify(r.data?.total));

  r = await call("GET", "/jobs?location=pokhara");
  check("Filter by Pokhara returns only Pokhara jobs", r.data?.jobs?.length > 0 && r.data.jobs.every((j) => /pokhara/i.test(j.location)));

  r = await call("GET", "/jobs?q=zzzzzz");
  check("Search with no match returns 0 jobs", r.status === 200 && r.data?.total === 0);

  const firstJobId = (await call("GET", "/jobs?limit=1")).data?.jobs?.[0]?.id;
  r = await call("GET", `/jobs/${firstJobId}`);
  check("GET /jobs/:id returns the job with skills", r.status === 200 && Array.isArray(r.data?.job?.skills), r.status);

  r = await call("GET", "/jobs/doesnotexist");
  check("GET /jobs/<unknown> returns 404", r.status === 404, r.status);

  // --- Auth ---
  r = await call("GET", "/auth/me");
  check("GET /auth/me without token returns 401", r.status === 401, r.status);

  r = await call("GET", "/auth/me", seeker);
  check("GET /auth/me as seeker returns SEEKER role", r.status === 200 && r.data?.user?.role === "SEEKER", r.status);

  r = await call("GET", "/auth/me", employer);
  check("GET /auth/me as employer returns EMPLOYER role", r.data?.user?.role === "EMPLOYER");

  // --- Company and jobs ---
  r = await call("GET", "/companies/me", employer);
  check("Employer has a company profile", r.status === 200 && r.data?.company?.name, r.status);

  r = await call("PUT", "/companies/me", seeker, { name: "Hacker Inc" });
  check("Seeker cannot edit a company (403)", r.status === 403, r.status);

  const newJob = {
    title: "Smoke Test Engineer",
    description: "This job exists only to test the API and will be deleted.",
    category: "Electrical Engineering",
    location: "Pokhara",
    jobType: "FULL_TIME",
    workMode: "ONSITE",
    status: "PUBLISHED",
    skills: ["Testing"],
  };

  r = await call("POST", "/jobs", seeker, newJob);
  check("Seeker cannot post a job (403)", r.status === 403, r.status);

  r = await call("POST", "/jobs", employer, { ...newJob, description: "short" });
  check("Short description is rejected (400)", r.status === 400, r.status);

  r = await call("POST", "/jobs", employer, { ...newJob, salaryMin: 80000, salaryMax: 40000 });
  check("Min salary above max salary is rejected (400)", r.status === 400, r.status);

  r = await call("POST", "/jobs", employer, newJob);
  check("Employer creates a job (201)", r.status === 201, `${r.status} ${JSON.stringify(r.data)}`);
  const jobId = r.data?.job?.id;

  if (jobId) {
    r = await call("PUT", `/jobs/${jobId}`, employer2, { title: "Hacked" });
    check("Another employer cannot edit it (403)", r.status === 403, r.status);

    r = await call("PUT", `/jobs/${jobId}`, employer, { status: "DRAFT" });
    check("Owner can set the job to DRAFT", r.status === 200, r.status);

    r = await call("GET", `/jobs/${jobId}`);
    check("Draft job is hidden from the public (404)", r.status === 404, r.status);

    await call("PUT", `/jobs/${jobId}`, employer, { status: "PUBLISHED" });

    // --- Applications (Increment 3) ---
    r = await call("POST", "/applications", seeker, { jobId, coverLetter: "Smoke test" });
    if (r.status === 404 && r.data === null) {
      console.log("SKIP  Application tests (add the Increment 3 backend files first)");
    } else {
      check("Seeker applies (201)", r.status === 201, `${r.status} ${JSON.stringify(r.data)}`);
      const appId = r.data?.application?.id;

      r = await call("POST", "/applications", seeker, { jobId });
      check("Applying twice is blocked (409)", r.status === 409, r.status);

      r = await call("POST", "/applications", employer, { jobId });
      check("Employer cannot apply (403)", r.status === 403, r.status);

      r = await call("GET", `/applications/job/${jobId}`, employer);
      check("Employer sees 1 applicant", r.status === 200 && r.data?.applications?.length === 1, r.status);

      r = await call("GET", `/applications/job/${jobId}`, employer2);
      check("Another employer cannot see applicants (403)", r.status === 403, r.status);

      r = await call("PATCH", `/applications/${appId}/status`, employer, { status: "MAYBE" });
      check("Invalid status is rejected (400)", r.status === 400, r.status);

      r = await call("PATCH", `/applications/${appId}/status`, employer, { status: "SHORTLISTED" });
      check("Owner sets status to SHORTLISTED", r.status === 200, r.status);

      r = await call("GET", "/applications/mine", seeker);
      check("Seeker sees the new status", r.data?.applications?.some((a) => a.id === appId && a.status === "SHORTLISTED"));
    }

    r = await call("DELETE", `/jobs/${jobId}`, employer);
    check("Owner deletes the test job", r.status === 200, r.status);
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exitCode = fail ? 1 : 0;
}

main().catch((err) => {
  console.error("ERROR:", err.message);
  if (err.cause) console.error("CAUSE:", err.cause.code || err.cause.message || err.cause);
  process.exitCode = 1;
});
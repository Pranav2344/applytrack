import { Application } from "../models/Application.js";

const daysFromNow = (d) => new Date(Date.now() + d * 24 * 60 * 60 * 1000);

export async function seedDatabase({ reset = false } = {}) {
  if (reset) {
    await Application.deleteMany({});
  }

  const existing = await Application.countDocuments();
  if (existing > 0) {
    console.log("[seed] Applications already exist; skipping seed.");
    return existing;
  }

  const sample = [
    {
      company: "Frigga Cloud Labs",
      role: "Software Developer Intern",
      location: "Remote",
      type: "internship",
      status: "assessment",
      priority: "high",
      salary: "Paid Internship",
      jobUrl: "https://frigga.cloud",
      appliedDate: daysFromNow(-8),
      followUpDate: daysFromNow(2),
      contactName: "Arushi Sharma",
      contactEmail: "career@frigga.cloud",
      notes: [
        { text: "Received MERN stack practical assessment email." },
        { text: "Submission reminder received; hiring closes before 5 Jan 2027." },
      ],
    },
    {
      company: "Razorpay",
      role: "Frontend Engineering Intern",
      location: "Bengaluru",
      type: "internship",
      status: "interview",
      priority: "high",
      salary: "₹35,000/mo",
      appliedDate: daysFromNow(-14),
      followUpDate: daysFromNow(1),
      contactName: "Recruiting Team",
      notes: [
        { text: "Cleared online React & JavaScript coding round." },
        { text: "Prepare hooks, state management, and API pagination examples." },
      ],
    },
    {
      company: "Zoho",
      role: "Web Developer Trainee",
      location: "Chennai",
      type: "full-time",
      status: "applied",
      priority: "medium",
      salary: "₹6.5 LPA",
      appliedDate: daysFromNow(-5),
      followUpDate: daysFromNow(6),
      notes: [{ text: "Submitted resume through careers portal." }],
    },
    {
      company: "Postman",
      role: "Product Engineering Intern",
      location: "Bengaluru / Hybrid",
      type: "internship",
      status: "saved",
      priority: "high",
      salary: "₹45,000/mo",
      appliedDate: null,
      followUpDate: daysFromNow(3),
      notes: [{ text: "Tailor resume projects to highlight REST API testing." }],
    },
    {
      company: "Freshworks",
      role: "Junior Full-Stack Developer",
      location: "Pune",
      type: "full-time",
      status: "rejected",
      priority: "low",
      salary: "₹8 LPA",
      appliedDate: daysFromNow(-24),
      followUpDate: null,
      notes: [{ text: "Received polite rejection after initial screening. Reapply in 6 months." }],
    },
  ];

  await Application.insertMany(sample);
  console.log(`[seed] Inserted ${sample.length} sample applications.`);
  return sample.length;
}

const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")
const { zodToJsonSchema } = require("zod-to-json-schema")
const puppeteer = require("puppeteer")

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
})


const interviewReportSchema = z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job describe"),
    technicalQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Technical questions that can be asked in the interview along with their intention and how to answer them"),
    behavioralQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Behavioral questions that can be asked in the interview along with their intention and how to answer them"),
    skillGaps: z.array(z.object({
        skill: z.string().describe("The skill which the candidate is lacking"),
        severity: z.enum([ "low", "medium", "high" ]).describe("The severity of this skill gap, i.e. how important is this skill for the job and how much it can impact the candidate's chances")
    })).describe("List of skill gaps in the candidate's profile along with their severity"),
    preparationPlan: z.array(z.object({
        day: z.number().describe("The day number in the preparation plan, starting from 1"),
        focus: z.string().describe("The main focus of this day in the preparation plan, e.g. data structures, system design, mock interviews etc."),
        tasks: z.array(z.string()).describe("List of tasks to be done on this day to follow the preparation plan, e.g. read a specific book or article, solve a set of problems, watch a video etc.")
    })).describe("A day-wise preparation plan for the candidate to follow in order to prepare for the interview effectively"),
    title: z.string().describe("The title of the job for which the interview report is generated"),
})

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {


    const prompt = `Generate an interview report for a candidate with the following details:
                        Resume: ${resume}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}
`

    const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: zodToJsonSchema(interviewReportSchema),
        }
    })

    return JSON.parse(response.text)


}



const resumeDataSchema = z.object({
    fullName: z.string().describe("Candidate full name, or 'Candidate' if not provided"),
    email: z.string().describe("Email address if provided, otherwise empty string"),
    phone: z.string().describe("Phone number if provided, otherwise empty string"),
    linkedin: z.string().describe("LinkedIn URL or label if provided, otherwise empty string"),
    github: z.string().describe("GitHub URL or label if provided, otherwise empty string"),
    portfolio: z.string().describe("Portfolio URL or label if provided, otherwise empty string"),
    aboutMe: z.string().describe("Concise 3-4 sentence professional summary tailored to the target job"),
    technicalSkills: z.array(z.object({
        category: z.string().describe("Skill category, e.g. Languages, Frontend, Backend, Database, Tools"),
        items: z.string().describe("Comma-separated skills in this category")
    })).describe("Categorized technical skills"),
    experienceSectionTitle: z.enum([ "Internship", "Experience" ]).describe("Use 'Internship' for student/intern experience, or 'Experience' for full-time roles"),
    experiences: z.array(z.object({
        organization: z.string().describe("Company or organization name, optionally with city e.g. 'Sheryians Private Limited, Bhopal'"),
        role: z.string().describe("Role title, e.g. Full Stack Intern"),
        duration: z.string().describe("Date range if provided, otherwise empty string"),
        projectLine: z.string().describe("Optional project header line like 'Project: Recruitment Website', or empty string"),
        bullets: z.array(z.string()).describe("2-4 concise, impact-oriented bullet points")
    })).describe("Internships or work experience entries; empty array if none"),
    education: z.array(z.object({
        institution: z.string().describe("College or university name, optionally with city"),
        duration: z.string().describe("Date range, e.g. Aug 2018 – June 2021"),
        grade: z.string().describe("CGPA or percentage if provided, otherwise empty string"),
        degree: z.string().describe("Degree and major, e.g. B.A. in Computer Applications")
    })).describe("Education history; empty array if none"),
    projects: z.array(z.object({
        title: z.string().describe("Project name, e.g. CricCart E-commerce Platform"),
        liveUrl: z.string().describe("Live preview URL or repo URL if provided in input, otherwise empty string"),
        bullets: z.array(z.string()).describe("2-4 concise bullet points highlighting stack, features, and impact")
    })).describe("Key projects; empty array if none"),
    certifications: z.array(z.object({
        title: z.string().describe("Certification title, e.g. Full Stack MERN Development"),
        issuer: z.string().describe("Issuing organization, e.g. Sheryians Coding School"),
        location: z.string().describe("Location if provided, e.g. Bhopal, MP, otherwise empty string"),
        year: z.string().describe("Completion year if provided, e.g. 2025, otherwise empty string")
    })).describe("Relevant certifications; empty array if none")
})

function escapeHtml(value = "") {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;")
}

function formatContactItem(value, labelFallback) {
    const trimmed = (value || "").trim()
    if (!trimmed) return ""
    if (/^https?:\/\//i.test(trimmed)) {
        return `<a href="${escapeHtml(trimmed)}">${escapeHtml(labelFallback)}</a>`
    }
    return `<span>${escapeHtml(trimmed)}</span>`
}

function renderResumeHtml(data) {
    const contactParts = []

    if (data.email?.trim()) {
        const email = data.email.trim()
        contactParts.push(`<a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>`)
    }
    if (data.phone?.trim()) {
        contactParts.push(`<span>${escapeHtml(data.phone.trim())}</span>`)
    }
    if (data.linkedin?.trim()) {
        contactParts.push(formatContactItem(data.linkedin, "linkedin"))
    }
    if (data.github?.trim()) {
        contactParts.push(formatContactItem(data.github, "github"))
    }
    if (data.portfolio?.trim()) {
        contactParts.push(formatContactItem(data.portfolio, "portfolio"))
    }

    const skillsSection = data.technicalSkills?.length ? `
        <section class="section">
            <h2>Technical Skills</h2>
            <ul class="bullet-list compact-list">
                ${data.technicalSkills.map(skill => `
                    <li><strong>${escapeHtml(skill.category)} :</strong> ${escapeHtml(skill.items)}</li>
                `).join("")}
            </ul>
        </section>
    ` : ""

    const experienceSection = data.experiences?.length ? `
        <section class="section">
            <h2>${escapeHtml(data.experienceSectionTitle || "Internship")}</h2>
            ${data.experiences.map(exp => {
                const rightText = exp.role?.trim()
                    ? (exp.duration?.trim() ? `${exp.role.trim()} (${exp.duration.trim()})` : exp.role.trim())
                    : (exp.duration?.trim() || "")
                return `
                    <div class="entry">
                        <div class="entry-header">
                            <div class="entry-title"><strong>${escapeHtml(exp.organization)}</strong></div>
                            ${rightText ? `<div class="entry-meta-italic"><em>${escapeHtml(rightText)}</em></div>` : ""}
                        </div>
                        ${exp.projectLine?.trim() ? `<div class="entry-subtitle"><strong>${escapeHtml(exp.projectLine)}</strong></div>` : ""}
                        ${exp.bullets?.length ? `
                            <ul class="bullet-list">
                                ${exp.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join("")}
                            </ul>
                        ` : ""}
                    </div>
                `
            }).join("")}
        </section>
    ` : ""

    const educationSection = data.education?.length ? `
        <section class="section">
            <h2>Education</h2>
            ${data.education.map(edu => {
                const rightMeta = [ edu.duration?.trim(), edu.grade?.trim() ].filter(Boolean).join(" | ")
                return `
                    <div class="entry">
                        <div class="entry-header">
                            <div class="entry-title"><strong>${escapeHtml(edu.institution)}</strong></div>
                            ${rightMeta ? `<div class="entry-meta">${escapeHtml(rightMeta)}</div>` : ""}
                        </div>
                        ${edu.degree?.trim() ? `<div class="entry-degree">${escapeHtml(edu.degree)}</div>` : ""}
                    </div>
                `
            }).join("")}
        </section>
    ` : ""

    const projectsSection = data.projects?.length ? `
        <section class="section">
            <h2>Projects</h2>
            ${data.projects.map(proj => {
                const url = (proj.liveUrl || "").trim()
                const liveBadge = url
                    ? (/^https?:\/\//i.test(url)
                        ? `<a class="live-link" href="${escapeHtml(url)}"><em>[Live Preview]</em></a>`
                        : `<span class="live-link"><em>${escapeHtml(url)}</em></span>`)
                    : ""
                return `
                    <div class="entry">
                        <div class="entry-header">
                            <div class="entry-title"><strong>${escapeHtml(proj.title)}</strong></div>
                            ${liveBadge ? `<div class="entry-meta">${liveBadge}</div>` : ""}
                        </div>
                        ${proj.bullets?.length ? `
                            <ul class="bullet-list">
                                ${proj.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join("")}
                            </ul>
                        ` : ""}
                    </div>
                `
            }).join("")}
        </section>
    ` : ""

    const certificationsSection = data.certifications?.length ? `
        <section class="section">
            <h2>Certifications</h2>
            ${data.certifications.map(cert => {
                const details = [ cert.issuer?.trim(), cert.location?.trim(), cert.year?.trim() ].filter(Boolean).join(" &bull; ")
                return `
                    <div class="cert-entry">
                        <div class="cert-title"><strong>${escapeHtml(cert.title)}</strong></div>
                        ${details ? `<div class="cert-meta">${details}</div>` : ""}
                    </div>
                `
            }).join("")}
        </section>
    ` : ""

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <style>
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }
        body {
            font-family: Georgia, "Times New Roman", Times, serif;
            font-size: 9.6pt;
            line-height: 1.38;
            color: #111111;
            background: #ffffff;
        }
        .header {
            text-align: center;
            margin-bottom: 10px;
        }
        .name {
            font-size: 24pt;
            font-weight: 400;
            color: #000000;
            margin-bottom: 6px;
            letter-spacing: 0.2px;
        }
        .contact-bar {
            font-size: 9.4pt;
            color: #1a1a1a;
            line-height: 1.4;
        }
        .contact-bar a {
            color: #111111;
            text-decoration: none;
        }
        .contact-sep {
            margin: 0 6px;
            color: #555555;
        }
        .section {
            margin-top: 9px;
        }
        .section h2 {
            font-size: 11.5pt;
            font-weight: 700;
            color: #000000;
            border-bottom: 1px solid #222222;
            padding-bottom: 2px;
            margin-bottom: 5px;
        }
        .summary {
            text-align: left;
            color: #111111;
        }
        .entry {
            margin-bottom: 7px;
        }
        .entry:last-child {
            margin-bottom: 0;
        }
        .entry-header {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
            gap: 12px;
        }
        .entry-title {
            font-size: 9.8pt;
            color: #000000;
        }
        .entry-meta,
        .entry-meta-italic {
            font-size: 9.5pt;
            color: #111111;
            white-space: nowrap;
            flex-shrink: 0;
        }
        .live-link {
            color: #111111;
            text-decoration: none;
        }
        .entry-subtitle {
            font-size: 9.5pt;
            margin-top: 1px;
            margin-bottom: 2px;
            color: #000000;
        }
        .entry-degree {
            font-size: 9.5pt;
            margin-top: 1px;
            color: #111111;
        }
        .bullet-list {
            list-style-type: disc;
            padding-left: 16px;
            margin-top: 2px;
        }
        .bullet-list li {
            margin-bottom: 2px;
        }
        .bullet-list li:last-child {
            margin-bottom: 0;
        }
        .compact-list li {
            margin-bottom: 2px;
        }
        .cert-entry {
            margin-bottom: 5px;
        }
        .cert-entry:last-child {
            margin-bottom: 0;
        }
        .cert-title {
            font-size: 9.6pt;
            color: #000000;
        }
        .cert-meta {
            font-size: 9.3pt;
            color: #1a1a1a;
        }
    </style>
</head>
<body>
    <header class="header">
        <h1 class="name">${escapeHtml(data.fullName || "Candidate")}</h1>
        ${contactParts.length ? `<div class="contact-bar">${contactParts.join('<span class="contact-sep">|</span>')}</div>` : ""}
    </header>

    ${data.aboutMe?.trim() ? `
        <section class="section">
            <h2>About me</h2>
            <p class="summary">${escapeHtml(data.aboutMe.trim())}</p>
        </section>
    ` : ""}

    ${skillsSection}
    ${experienceSection}
    ${educationSection}
    ${projectsSection}
    ${certificationsSection}
</body>
</html>`
}

async function generatePdfFromHtml(htmlContent) {
    const browser = await puppeteer.launch({
        headless: true,
        args: [ "--no-sandbox", "--disable-setuid-sandbox" ]
    })
    try {
        const page = await browser.newPage()
        await page.setContent(htmlContent, { waitUntil: "networkidle0" })

        const pdfBuffer = await page.pdf({
            format: "A4",
            printBackground: true,
            margin: {
                top: "12mm",
                bottom: "12mm",
                left: "14mm",
                right: "14mm"
            }
        })

        return pdfBuffer
    } finally {
        await browser.close()
    }
}

async function generateResumePdf({ resume, selfDescription, jobDescription, profile = null }) {
    const profileBlock = profile ? `
Saved Candidate Profile (use as fallback if not already in Resume/Self Description):
Full Name: ${profile.fullName || ""}
Email: ${profile.email || ""}
Phone: ${profile.phone || ""}
Location: ${profile.location || ""}
LinkedIn: ${profile.linkedin || ""}
GitHub: ${profile.github || ""}
Portfolio: ${profile.portfolio || ""}
Bio: ${profile.bio || ""}` : ""

    const prompt = `Create structured, ATS-friendly resume content tailored to the target job description using ONLY truthful information from the candidate's Resume, Self Description, and Saved Candidate Profile below.

Resume:
${resume || "Not provided"}

Self Description:
${selfDescription || "Not provided"}
${profileBlock}

Job Description:
${jobDescription}

Guidelines:
- Extract real contact details (fullName, email, phone, linkedin, github, portfolio) from the Resume/Self Description when available; leave missing contact fields as empty strings (do NOT invent fake contact info or URLs).
- Write a crisp 3-4 sentence "aboutMe" summary tailored to the target job description.
- Group "technicalSkills" cleanly (e.g. Languages, Frontend, Backend, Database, Tools), prioritizing skills relevant to the job description.
- Keep "experiences", "education", "projects", and "certifications" concise and impactful so the rendered resume fits cleanly on 1 page (or at most 2 pages if extensive). Leave arrays empty if not present in the candidate's background.
- Sound natural and human-written, never generic or inflated.`

    const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: zodToJsonSchema(resumeDataSchema),
        }
    })

    const resumeData = JSON.parse(response.text)
    const htmlContent = renderResumeHtml(resumeData)
    const pdfBuffer = await generatePdfFromHtml(htmlContent)

    return pdfBuffer
}

module.exports = { generateInterviewReport, generateResumePdf }
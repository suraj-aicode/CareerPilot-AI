import React, { useCallback, useState, useRef } from 'react'
import "../style/home.scss"
import { useInterview } from '../hooks/useInterview.js'
import { useAuth } from '../../auth/hooks/useAuth.js'
import { Link, useNavigate } from 'react-router'
import Navbar from '../../../components/Navbar.jsx'
import LoadingScreen from '../../../components/LoadingScreen.jsx'
import Toast from '../../../components/Toast.jsx'

const SAMPLE_JD = `Role: Full Stack Software Engineer (React & Node.js)
About the Role:
We are looking for a Full Stack Engineer to build and scale customer-facing dashboards and backend REST APIs.

Responsibilities:
- Build responsive web applications using React, TypeScript, and modern CSS/SCSS.
- Develop RESTful APIs using Node.js, Express, and MongoDB/PostgreSQL.
- Implement secure authentication (JWT, OAuth2) and optimize query performance.

Required Qualifications:
- 1-3 years of experience with React and Node.js/Express.
- Strong understanding of MongoDB indexing and aggregation pipelines.
- Familiarity with Docker, Redis caching, and automated testing.`

const Home = () => {
    const { loading, generateReport, reports } = useInterview()
    const { user } = useAuth()
    const [ jobDescription, setJobDescription ] = useState("")
    const [ selfDescription, setSelfDescription ] = useState("")
    const [ resumeFile, setResumeFile ] = useState(null)
    const [ isDragging, setIsDragging ] = useState(false)
    const [ generating, setGenerating ] = useState(false)
    const [ error, setError ] = useState("")
    const resumeInputRef = useRef()
    const workspaceRef = useRef()

    const clearError = useCallback(() => setError(""), [])

    const navigate = useNavigate()

    const handleFileSelect = (file) => {
        if (!file) return
        if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
            setError("Please upload a PDF file (.pdf).")
            return
        }
        if (file.size > 5 * 1024 * 1024) {
            setError("Resume PDF must be 5MB or smaller.")
            return
        }
        setError("")
        setResumeFile(file)
    }

    const clearFile = (e) => {
        e.preventDefault()
        e.stopPropagation()
        setResumeFile(null)
        if (resumeInputRef.current) {
            resumeInputRef.current.value = ""
        }
    }

    const handleDrop = (e) => {
        e.preventDefault()
        setIsDragging(false)
        const droppedFile = e.dataTransfer.files?.[ 0 ]
        handleFileSelect(droppedFile)
    }

    const handleGenerateReport = async () => {
        if (!jobDescription.trim()) {
            setError("Please paste the target job description.")
            return
        }
        if (!resumeFile && !selfDescription.trim()) {
            setError("Please upload a PDF resume or enter a quick self-description.")
            return
        }
        setError("")
        setGenerating(true)
        const { report, error: apiError } = await generateReport({ jobDescription, selfDescription, resumeFile })
        setGenerating(false)
        if (report?._id) {
            navigate(`/interview/${report._id}`)
        } else {
            setError(apiError || "Could not generate interview report. Please try again.")
        }
    }

    if (generating) {
        return (
            <LoadingScreen
                title="Building your interview strategy..."
                subtitle="Analyzing job requirements against your background to craft tailored questions and a study roadmap."
                steps={[ "Skill-Gap Audit", "Technical Q&A", "Behavioral Q&A", "Study Roadmap" ]}
            />
        )
    }

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return `${bytes} B`
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
    }

    const getScoreTier = (score) => {
        if (score >= 80) return 'score--high'
        if (score >= 60) return 'score--mid'
        return 'score--low'
    }

    return (
        <div className='home-shell'>
            <Navbar />

            <Toast
                type="error"
                title="MISSING DETAILS"
                message={error}
                onClose={clearError}
            />

            <main className='home-page'>
                <header className='page-header'>
                    <div className='page-header__eyebrow'>
                        <img src="/logo-mark.png" alt="" className='page-header__eyebrow-logo' />
                        ANALYZE &bull; PREPARE &bull; UPSKILL &bull; GET HIRED
                    </div>
                    <h1>HOW WE BUILD PRACTICAL HIGH-IMPACT INTERVIEW PLANS</h1>
                    <p>At CareerPilot AI, we prioritize structured preparation, clear skill-gap audits, and ATS precision. Powered by resume parsing, tailored Q&amp;A generation, and instant PDF exports.</p>
                    <button
                        type="button"
                        className='button primary-button hero-cta'
                        onClick={() => workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                    >
                        OPEN STRATEGY CONSOLE &rarr;
                    </button>
                </header>

                {/* 3 Capability Pillars */}
                <section className='pillars-grid' aria-label="Platform Capabilities">
                    <div className='pillar-card'>
                        <span className='pillar-card__icon'>
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>
                        </span>
                        <h3>Role Match &amp; Skill Audit</h3>
                        <p>Benchmarks your resume against job requirements to surface exact skill gaps and severity levels.</p>
                    </div>
                    <div className='pillar-card'>
                        <span className='pillar-card__icon'>
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                        </span>
                        <h3>Targeted Q&amp;A Blueprint</h3>
                        <p>Generates technical and behavioral prompts complete with interviewer intent and model answers.</p>
                    </div>
                    <div className='pillar-card'>
                        <span className='pillar-card__icon'>
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" /></svg>
                        </span>
                        <h3>ATS Resume PDF Export</h3>
                        <p>Produces a single-column, job-tailored PDF resume formatted cleanly for recruiter and ATS parsing.</p>
                    </div>
                </section>

                {/* Main Workspace Card */}
                <section className='interview-card' ref={workspaceRef}>
                    <div className='interview-card__body'>
                        {/* Left Panel - Job Description */}
                        <div className='panel panel--left'>
                            <div className='panel__header'>
                                <div className='panel__title-group'>
                                    <span className='panel__icon'>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>
                                    </span>
                                    <h2>Target Job Description</h2>
                                    <span className='badge badge--required'>Required</span>
                                </div>
                                <button
                                    type="button"
                                    className='sample-btn'
                                    onClick={() => {
                                        setJobDescription(SAMPLE_JD)
                                        setError("")
                                    }}
                                >
                                    Load sample JD
                                </button>
                            </div>

                            <div className='textarea-wrap'>
                                <textarea
                                    value={jobDescription}
                                    onChange={(e) => setJobDescription(e.target.value)}
                                    className='panel__textarea'
                                    placeholder={`Paste the full job description here...\ne.g. 'Full Stack Engineer requiring React, Node.js, MongoDB, and system design...'`}
                                    maxLength={5000}
                                />
                                <div className='char-counter'>{jobDescription.length} / 5000</div>
                            </div>
                        </div>

                        <div className='panel-divider' />

                        {/* Right Panel - Profile */}
                        <div className='panel panel--right'>
                            <div className='panel__header'>
                                <div className='panel__title-group'>
                                    <span className='panel__icon'>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                                    </span>
                                    <h2>Candidate Profile</h2>
                                </div>
                                <Link to="/profile" className='sample-btn' style={{ textDecoration: 'none' }}>
                                    Edit profile
                                </Link>
                            </div>

                            {/* Upload Resume */}
                            <div className='upload-section'>
                                <div className='section-label'>
                                    <span>Upload Resume</span>
                                    <span className='badge badge--best'>PDF</span>
                                </div>

                                <label
                                    className={`dropzone ${isDragging ? 'dropzone--dragging' : ''} ${resumeFile ? 'dropzone--selected' : ''}`}
                                    htmlFor='resume'
                                    onDragOver={(e) => {
                                        e.preventDefault()
                                        setIsDragging(true)
                                    }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={handleDrop}
                                >
                                    {resumeFile ? (
                                        <div className='dropzone__file'>
                                            <div className='dropzone__file-info'>
                                                <span className='dropzone__file-icon'>
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>
                                                </span>
                                                <div>
                                                    <p className='dropzone__title'>{resumeFile.name}</p>
                                                    <p className='dropzone__subtitle'>{formatFileSize(resumeFile.size)} &bull; Ready to parse</p>
                                                </div>
                                            </div>
                                            <button type="button" onClick={clearFile} className='dropzone__remove' aria-label="Remove file">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <span className='dropzone__icon'>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" /></svg>
                                            </span>
                                            <p className='dropzone__title'>Click to upload or drag &amp; drop</p>
                                            <p className='dropzone__subtitle'>PDF only (Max 5MB)</p>
                                        </>
                                    )}
                                    <input
                                        ref={resumeInputRef}
                                        hidden
                                        type='file'
                                        id='resume'
                                        name='resume'
                                        accept='.pdf,application/pdf'
                                        onChange={(e) => handleFileSelect(e.target.files?.[ 0 ])}
                                    />
                                </label>
                            </div>

                            <div className='or-divider'><span>OR / AND</span></div>

                            {/* Quick Self-Description */}
                            <div className='self-description'>
                                <div className='panel__header'>
                                    <label className='section-label' htmlFor='selfDescription'>Quick Self-Description</label>
                                    {user?.bio && (
                                        <button
                                            type="button"
                                            className='sample-btn'
                                            onClick={() => {
                                                setSelfDescription(user.bio)
                                                setError("")
                                            }}
                                        >
                                            Use saved bio
                                        </button>
                                    )}
                                </div>
                                <textarea
                                    value={selfDescription}
                                    onChange={(e) => setSelfDescription(e.target.value)}
                                    id='selfDescription'
                                    name='selfDescription'
                                    className='panel__textarea panel__textarea--short'
                                    placeholder="Briefly describe your tech stack, projects, internship/work experience, and target goals..."
                                />
                            </div>

                            <div className='info-box'>
                                <span className='info-box__icon'>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>
                                </span>
                                <p>Provide either a <strong>PDF Resume</strong> or a <strong>Self-Description</strong> (or both for sharper personalization).</p>
                            </div>
                        </div>
                    </div>

                    <div className='interview-card__footer'>
                        <div className='footer-status'>
                            <span className='footer-info'>AI-Powered Strategy &bull; Typically ready in 15–30s</span>
                        </div>
                        <button
                            type="button"
                            onClick={handleGenerateReport}
                            disabled={generating}
                            className='button primary-button generate-btn'
                        >
                            GENERATE STRATEGY &rarr;
                        </button>
                    </div>
                </section>

                {/* Recent Reports List */}
                <section className='recent-reports'>
                    <div className='recent-reports__header'>
                        <div>
                            <h2>Recent Interview Plans</h2>
                            <p>Revisit past analyses, study roadmaps, or export a tailored resume PDF.</p>
                        </div>
                        {reports.length > 0 && (
                            <span className='recent-reports__count'>{reports.length} {reports.length === 1 ? 'plan' : 'plans'}</span>
                        )}
                    </div>

                    {loading && reports.length === 0 ? (
                        <div className='recent-reports__empty'>Loading saved plans...</div>
                    ) : reports.length === 0 ? (
                        <div className='recent-reports__empty'>
                            No saved interview plans yet. Generate your first strategy above.
                        </div>
                    ) : (
                        <ul className='reports-list'>
                            {reports.map(report => (
                                <li
                                    key={report._id}
                                    className='report-item'
                                    onClick={() => navigate(`/interview/${report._id}`)}
                                >
                                    <div className='report-item__top'>
                                        <h3>{report.title || 'Untitled Position'}</h3>
                                        <span className={`score-pill ${getScoreTier(report.matchScore)}`}>
                                            {report.matchScore}% Match
                                        </span>
                                    </div>
                                    <div className='report-item__bottom'>
                                        <span className='report-meta'>
                                            {new Date(report.createdAt).toLocaleDateString(undefined, {
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric'
                                            })}
                                        </span>
                                        <span className='report-link'>
                                            Open console &rarr;
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </main>
        </div>
    )
}

export default Home

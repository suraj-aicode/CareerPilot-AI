import React, { useState } from 'react'
import '../style/interview.scss'
import { useInterview } from '../hooks/useInterview.js'
import { useParams, Link } from 'react-router'
import Navbar from '../../../components/Navbar.jsx'
import LoadingScreen from '../../../components/LoadingScreen.jsx'

const NAV_ITEMS = [
    {
        id: 'technical',
        label: 'Technical Questions',
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
            </svg>
        )
    },
    {
        id: 'behavioral',
        label: 'Behavioral Questions',
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
        )
    },
    {
        id: 'roadmap',
        label: 'Road Map',
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="3 11 22 2 13 21 11 13 3 11" />
            </svg>
        )
    },
]

const QuestionCard = ({ item, index, open, onToggle }) => (
    <div className={`q-card ${open ? 'q-card--open' : ''}`}>
        <button type="button" className='q-card__header' onClick={onToggle} aria-expanded={open}>
            <span className='q-card__index'>Q{index + 1}</span>
            <p className='q-card__question'>{item.question}</p>
            <span className={`q-card__chevron ${open ? 'q-card__chevron--open' : ''}`}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9" />
                </svg>
            </span>
        </button>
        {open && (
            <div className='q-card__body'>
                <div className='q-card__section'>
                    <span className='q-card__tag q-card__tag--intention'>Interviewer Intention</span>
                    <p>{item.intention}</p>
                </div>
                <div className='q-card__section'>
                    <span className='q-card__tag q-card__tag--answer'>Model Answer</span>
                    <p>{item.answer}</p>
                </div>
            </div>
        )}
    </div>
)

const RoadMapDay = ({ day, completedTasks, onToggleTask }) => (
    <div className='roadmap-day'>
        <div className='roadmap-day__header'>
            <span className='roadmap-day__badge'>Day {day.day}</span>
            <h3 className='roadmap-day__focus'>{day.focus}</h3>
        </div>
        <ul className='roadmap-day__tasks'>
            {day.tasks.map((task, i) => {
                const taskKey = `${day.day}-${i}`
                const checked = !!completedTasks[ taskKey ]
                return (
                    <li key={taskKey} className={checked ? 'is-checked' : ''}>
                        <label className='roadmap-task'>
                            <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => onToggleTask(taskKey)}
                            />
                            <span className='roadmap-task__box' aria-hidden="true">
                                {checked && (
                                    <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                )}
                            </span>
                            <span className='roadmap-task__text'>{task}</span>
                        </label>
                    </li>
                )
            })}
        </ul>
    </div>
)

const Interview = () => {
    const [ activeNav, setActiveNav ] = useState('technical')
    const [ openCards, setOpenCards ] = useState({ 'technical-0': true, 'behavioral-0': true })
    const [ completedTasks, setCompletedTasks ] = useState({})
    const [ pdfError, setPdfError ] = useState("")
    const { report, loading, downloadingPdf, getResumePdf } = useInterview()
    const { interviewId } = useParams()

    if (loading) {
        return <LoadingScreen title="Loading interview report..." subtitle="Fetching your personalized questions, skill gaps, and roadmap." />
    }

    if (!report) {
        return (
            <div className='interview-shell'>
                <Navbar showBack />
                <main className='interview-empty'>
                    <div className='interview-empty__card'>
                        <h2>Interview report not found</h2>
                        <p>This report may have been removed or belongs to another account.</p>
                        <Link to="/" className="button primary-button">Back to Dashboard</Link>
                    </div>
                </main>
            </div>
        )
    }

    const score = Math.max(0, Math.min(100, Number(report.matchScore) || 0))
    const scoreClass = score >= 80 ? 'score--high' : score >= 60 ? 'score--mid' : 'score--low'
    const scoreSubtitle =
        score >= 80 ? 'Strong match for this role' :
            score >= 60 ? 'Moderate match — bridge key gaps' : 'Needs focused preparation'

    const radius = 42
    const circumference = 2 * Math.PI * radius
    const strokeDashoffset = circumference - (score / 100) * circumference

    const techQuestions = report.technicalQuestions || []
    const behavioralQuestions = report.behavioralQuestions || []
    const currentQuestions = activeNav === 'technical' ? techQuestions : behavioralQuestions

    const allExpanded = currentQuestions.length > 0 && currentQuestions.every((_, i) => openCards[ `${activeNav}-${i}` ])

    const toggleAllQuestions = () => {
        const nextState = !allExpanded
        setOpenCards(prev => {
            const updated = { ...prev }
            currentQuestions.forEach((_, i) => {
                updated[ `${activeNav}-${i}` ] = nextState
            })
            return updated
        })
    }

    const toggleCard = (section, idx) => {
        const key = `${section}-${idx}`
        setOpenCards(prev => ({ ...prev, [ key ]: !prev[ key ] }))
    }

    const toggleTask = (taskKey) => {
        setCompletedTasks(prev => ({ ...prev, [ taskKey ]: !prev[ taskKey ] }))
    }

    const totalTasks = (report.preparationPlan || []).reduce((sum, day) => sum + (day.tasks?.length || 0), 0)
    const doneTasks = Object.values(completedTasks).filter(Boolean).length

    const handleDownloadResume = async () => {
        setPdfError("")
        const result = await getResumePdf(interviewId)
        if (!result?.ok && result?.error) {
            setPdfError(result.error)
        }
    }

    const navCounts = {
        technical: techQuestions.length,
        behavioral: behavioralQuestions.length,
        roadmap: `${report.preparationPlan?.length || 0}d`
    }

    return (
        <div className='interview-shell'>
            <Navbar showBack />

            <div className='interview-page'>
                {/* Top Summary Strip */}
                <div className='report-banner'>
                    <div className='report-banner__info'>
                        <span className='report-banner__eyebrow'>Interview Strategy Plan</span>
                        <h1>{report.title || 'Interview Preparation Report'}</h1>
                        {report.createdAt && (
                            <p className='report-banner__date'>
                                Generated on {new Date(report.createdAt).toLocaleDateString(undefined, {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric'
                                })}
                            </p>
                        )}
                    </div>

                    <div className='report-banner__actions'>
                        {pdfError && <span className='report-banner__error'>{pdfError}</span>}
                        <button
                            type="button"
                            onClick={handleDownloadResume}
                            disabled={downloadingPdf}
                            className='button primary-button download-btn'
                        >
                            {downloadingPdf ? (
                                <>
                                    <span className='btn-spinner' aria-hidden="true" />
                                    Generating PDF...
                                </>
                            ) : (
                                <>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                        <polyline points="7 10 12 15 17 10" />
                                        <line x1="12" y1="15" x2="12" y2="3" />
                                    </svg>
                                    Download Resume PDF
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Main 3-Column Workspace */}
                <div className='interview-layout'>
                    {/* Left Nav */}
                    <nav className='interview-nav' aria-label="Report Sections">
                        <p className='interview-nav__label'>Sections</p>
                        <div className='interview-nav__list'>
                            {NAV_ITEMS.map(item => (
                                <button
                                    key={item.id}
                                    type="button"
                                    className={`interview-nav__item ${activeNav === item.id ? 'interview-nav__item--active' : ''}`}
                                    onClick={() => setActiveNav(item.id)}
                                >
                                    <span className='interview-nav__item-left'>
                                        <span className='interview-nav__icon'>{item.icon}</span>
                                        <span>{item.label}</span>
                                    </span>
                                    <span className='interview-nav__count'>{navCounts[ item.id ]}</span>
                                </button>
                            ))}
                        </div>
                    </nav>

                    <div className='interview-divider' />

                    {/* Center Content */}
                    <main className='interview-content'>
                        {activeNav === 'technical' && (
                            <section>
                                <div className='content-header'>
                                    <div className='content-header__left'>
                                        <h2>Technical Questions</h2>
                                        <span className='content-header__count'>{techQuestions.length} questions</span>
                                    </div>
                                    {techQuestions.length > 0 && (
                                        <button type="button" className='toggle-all-btn' onClick={toggleAllQuestions}>
                                            {allExpanded ? 'Collapse all' : 'Expand all'}
                                        </button>
                                    )}
                                </div>
                                <div className='q-list'>
                                    {techQuestions.map((q, i) => (
                                        <QuestionCard
                                            key={i}
                                            item={q}
                                            index={i}
                                            open={!!openCards[ `technical-${i}` ]}
                                            onToggle={() => toggleCard('technical', i)}
                                        />
                                    ))}
                                </div>
                            </section>
                        )}

                        {activeNav === 'behavioral' && (
                            <section>
                                <div className='content-header'>
                                    <div className='content-header__left'>
                                        <h2>Behavioral Questions</h2>
                                        <span className='content-header__count'>{behavioralQuestions.length} questions</span>
                                    </div>
                                    {behavioralQuestions.length > 0 && (
                                        <button type="button" className='toggle-all-btn' onClick={toggleAllQuestions}>
                                            {allExpanded ? 'Collapse all' : 'Expand all'}
                                        </button>
                                    )}
                                </div>
                                <div className='q-list'>
                                    {behavioralQuestions.map((q, i) => (
                                        <QuestionCard
                                            key={i}
                                            item={q}
                                            index={i}
                                            open={!!openCards[ `behavioral-${i}` ]}
                                            onToggle={() => toggleCard('behavioral', i)}
                                        />
                                    ))}
                                </div>
                            </section>
                        )}

                        {activeNav === 'roadmap' && (
                            <section>
                                <div className='content-header'>
                                    <div className='content-header__left'>
                                        <h2>Preparation Road Map</h2>
                                        <span className='content-header__count'>{report.preparationPlan?.length || 0}-day plan</span>
                                    </div>
                                    {totalTasks > 0 && (
                                        <span className='roadmap-progress'>
                                            {doneTasks} / {totalTasks} tasks completed
                                        </span>
                                    )}
                                </div>
                                <div className='roadmap-list'>
                                    {(report.preparationPlan || []).map((day) => (
                                        <RoadMapDay
                                            key={day.day}
                                            day={day}
                                            completedTasks={completedTasks}
                                            onToggleTask={toggleTask}
                                        />
                                    ))}
                                </div>
                            </section>
                        )}
                    </main>

                    <div className='interview-divider' />

                    {/* Right Sidebar */}
                    <aside className='interview-sidebar'>
                        <div className='match-score'>
                            <p className='match-score__label'>Role Match Score</p>
                            <div className={`match-score__gauge ${scoreClass}`}>
                                <svg viewBox="0 0 100 100" className='match-score__svg'>
                                    <circle className='match-score__track' cx="50" cy="50" r={radius} />
                                    <circle
                                        className='match-score__fill'
                                        cx="50"
                                        cy="50"
                                        r={radius}
                                        strokeDasharray={circumference}
                                        strokeDashoffset={strokeDashoffset}
                                    />
                                </svg>
                                <div className='match-score__center'>
                                    <span className='match-score__value'>{score}</span>
                                    <span className='match-score__pct'>%</span>
                                </div>
                            </div>
                            <p className={`match-score__sub ${scoreClass}`}>{scoreSubtitle}</p>
                        </div>

                        <div className='sidebar-divider' />

                        <div className='skill-gaps'>
                            <div className='skill-gaps__header'>
                                <p className='skill-gaps__label'>Skill Gaps</p>
                                <span className='skill-gaps__total'>{(report.skillGaps || []).length}</span>
                            </div>
                            <div className='skill-gaps__list'>
                                {(report.skillGaps || []).map((gap, i) => (
                                    <span key={i} className={`skill-tag skill-tag--${gap.severity}`}>
                                        {gap.skill}
                                    </span>
                                ))}
                            </div>
                            <div className='skill-gaps__legend'>
                                <span><i className='dot dot--high' /> High</span>
                                <span><i className='dot dot--medium' /> Medium</span>
                                <span><i className='dot dot--low' /> Low</span>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    )
}

export default Interview

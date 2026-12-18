import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import "../auth.form.scss"
import { useAuth } from '../hooks/useAuth'
import LoadingScreen from '../../../components/LoadingScreen'

const Register = () => {
    const navigate = useNavigate()
    const [ username, setUsername ] = useState("")
    const [ email, setEmail ] = useState("")
    const [ password, setPassword ] = useState("")
    const [ showPassword, setShowPassword ] = useState(false)
    const [ error, setError ] = useState("")
    const [ submitting, setSubmitting ] = useState(false)

    const { loading, handleRegister } = useAuth()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setSubmitting(true)
        const result = await handleRegister({ username, email, password })
        setSubmitting(false)
        if (result?.ok) {
            navigate("/")
        } else {
            setError(result?.error || "Registration failed.")
        }
    }

    if (loading && !submitting) {
        return <LoadingScreen title="Checking session..." subtitle="Setting up your CareerPilot AI workspace." />
    }

    return (
        <div className="auth-page">
            <header className="auth-topbar">
                <div className="auth-topbar__inner">
                    <Link to="/login" className="auth-topbar__brand">
                        <span className="auth-topbar__logo">
                            <img src="/logo-mark.png" alt="CareerPilot AI" className="auth-topbar__logo-img" />
                        </span>
                        <span className="auth-topbar__brand-text">
                            <span className="auth-topbar__title-row">
                                <span className="auth-topbar__title">CAREERPILOT</span>
                                <span className="auth-topbar__badge">AI</span>
                            </span>
                            <span className="auth-topbar__subtitle">ANALYZE &bull; PREPARE &bull; UPSKILL &bull; GET HIRED</span>
                        </span>
                    </Link>

                    <Link to="/login" className="auth-topbar__nav-btn">Sign In</Link>
                </div>
            </header>

            <main className="auth-main">
                <div className="auth-shell">
                    <aside className="auth-showcase">
                        <div className="auth-showcase__brand-box">
                            <img src="/logo.jpg" alt="CareerPilot AI — Analyze, Prepare, Upskill, Get Hired" className="auth-showcase__logo-full" />
                        </div>

                        <div className="auth-showcase__hero">
                            <h2>PRECISION CAREER PREP FOR EVERY ROLE</h2>
                            <p>Create an account to analyze target roles, uncover missing skills, and export tailored ATS resumes in seconds.</p>
                        </div>

                        <ul className="auth-showcase__features">
                            <li>
                                <span className="feature-icon">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>
                                </span>
                                PDF resume parsing or quick self-description
                            </li>
                            <li>
                                <span className="feature-icon">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                                </span>
                                Saved history of all generated interview plans
                            </li>
                            <li>
                                <span className="feature-icon">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                                </span>
                                ATS-formatted PDF export tailored per job
                            </li>
                        </ul>
                    </aside>

                    <section className="auth-card">
                        <div className="auth-card__header">
                            <h1>Create account</h1>
                            <p>Start building structured interview strategies with CareerPilot AI.</p>
                        </div>

                        {error && (
                            <div className="auth-card__error" role="alert">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                                <span>{error}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="input-group">
                                <label htmlFor="username">Username</label>
                                <div className="input-wrap">
                                    <input
                                        required
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        type="text"
                                        id="username"
                                        name="username"
                                        placeholder="alex_dev"
                                        autoComplete="username"
                                    />
                                </div>
                            </div>

                            <div className="input-group">
                                <label htmlFor="email">Email address</label>
                                <div className="input-wrap">
                                    <input
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        type="email"
                                        id="email"
                                        name="email"
                                        placeholder="you@example.com"
                                        autoComplete="email"
                                    />
                                </div>
                            </div>

                            <div className="input-group">
                                <label htmlFor="password">Password</label>
                                <div className="input-wrap input-wrap--password">
                                    <input
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        type={showPassword ? "text" : "password"}
                                        id="password"
                                        name="password"
                                        placeholder="Create a strong password"
                                        autoComplete="new-password"
                                    />
                                    <button
                                        type="button"
                                        className="toggle-password"
                                        onClick={() => setShowPassword(s => !s)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? (
                                            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" /><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                                        ) : (
                                            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                                        )}
                                    </button>
                                </div>
                            </div>

                            <button type="submit" disabled={submitting} className="button primary-button auth-card__submit">
                                {submitting ? "Creating account..." : "Create Account →"}
                            </button>
                        </form>

                        <p className="auth-card__footer">
                            Already have an account? <Link to="/login">Sign in</Link>
                        </p>
                    </section>
                </div>
            </main>
        </div>
    )
}

export default Register

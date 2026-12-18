import React from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../features/auth/hooks/useAuth'
import './Navbar.scss'

const Navbar = ({ showBack = false }) => {
    const { user, handleLogout } = useAuth()
    const navigate = useNavigate()

    const onLogout = async () => {
        await handleLogout()
        navigate('/login')
    }

    const initial = user?.fullName?.[ 0 ] || user?.username?.[ 0 ] || user?.email?.[ 0 ] || 'U'

    return (
        <header className="top-nav">
            <div className="top-nav__inner">
                <div className="top-nav__left">
                    <Link to="/" className="top-nav__brand">
                        <span className="top-nav__logo">
                            <img src="/logo-mark.png" alt="CareerPilot AI" className="top-nav__logo-img" />
                        </span>
                        <span className="top-nav__brand-text">
                            <span className="top-nav__title-row">
                                <span className="top-nav__title">CAREERPILOT</span>
                                <span className="top-nav__badge">AI</span>
                            </span>
                            <span className="top-nav__subtitle">ANALYZE &bull; PREPARE &bull; UPSKILL &bull; GET HIRED</span>
                        </span>
                    </Link>
                </div>

                <div className="top-nav__right">
                    {showBack && (
                        <Link to="/" className="top-nav__back">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="19" y1="12" x2="5" y2="12" />
                                <polyline points="12 19 5 12 12 5" />
                            </svg>
                            Dashboard
                        </Link>
                    )}

                    {user && (
                        <Link to="/profile" className="top-nav__user" title="Edit profile">
                            <span className="top-nav__avatar">{initial}</span>
                            <span className="top-nav__username">{user.fullName || user.username || user.email}</span>
                        </Link>
                    )}

                    <button type="button" onClick={onLogout} className="top-nav__logout">
                        Sign Out
                    </button>
                </div>
            </div>
        </header>
    )
}

export default Navbar

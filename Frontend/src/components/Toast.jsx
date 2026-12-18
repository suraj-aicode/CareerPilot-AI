import React, { useEffect } from 'react'
import './Toast.scss'

const Toast = ({ type = "error", title, message, onClose, duration = 4000 }) => {
    useEffect(() => {
        if (!message || !onClose) return
        const timer = setTimeout(() => {
            onClose()
        }, duration)
        return () => clearTimeout(timer)
    }, [ message, duration, onClose ])

    if (!message) return null

    const resolvedTitle = title || (type === "success" ? "SUCCESS" : "MISSING DETAILS")

    return (
        <div
            className={`app-toast app-toast--${type}`}
            role={type === "error" ? "alert" : "status"}
            aria-live="polite"
        >
            <span className="app-toast__icon" aria-hidden="true">
                {type === "success" ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                    </svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                )}
            </span>

            <div className="app-toast__body">
                <span className="app-toast__title">{resolvedTitle}</span>
                <p className="app-toast__msg">{message}</p>
            </div>

            <button
                type="button"
                className="app-toast__close"
                onClick={onClose}
                aria-label="Dismiss notification"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
            </button>
        </div>
    )
}

export default Toast

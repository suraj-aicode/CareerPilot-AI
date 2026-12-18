import React from 'react'

const LoadingScreen = ({
    title = "Loading...",
    subtitle = "Preparing your workspace.",
    steps = []
}) => {
    return (
        <main className="app-loader">
            <div className="app-loader__card">
                <div className="app-loader__brand">
                    <img src="/logo-mark.png" alt="CareerPilot AI" className="app-loader__logo" />
                </div>
                <div className="app-loader__spinner" aria-hidden="true" />
                <h2>{title}</h2>
                <p>{subtitle}</p>
                {steps.length > 0 && (
                    <div className="app-loader__steps">
                        {steps.map((step) => (
                            <span key={step} className="app-loader__pill">{step}</span>
                        ))}
                    </div>
                )}
            </div>
        </main>
    )
}

export default LoadingScreen

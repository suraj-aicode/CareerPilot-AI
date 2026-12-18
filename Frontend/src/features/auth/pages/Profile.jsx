import React, { useCallback, useState } from 'react'
import { Link } from 'react-router'
import Navbar from '../../../components/Navbar'
import Toast from '../../../components/Toast'
import { useAuth } from '../hooks/useAuth'
import './Profile.scss'

const Profile = () => {
    const { user, handleUpdateProfile } = useAuth()

    const [ form, setForm ] = useState(() => ({
        username: user?.username || "",
        email: user?.email || "",
        fullName: user?.fullName || "",
        phone: user?.phone || "",
        location: user?.location || "",
        linkedin: user?.linkedin || "",
        github: user?.github || "",
        portfolio: user?.portfolio || "",
        bio: user?.bio || "",
        currentPassword: "",
        newPassword: ""
    }))

    const [ saving, setSaving ] = useState(false)
    const [ status, setStatus ] = useState({ type: "", message: "" })

    const clearStatus = useCallback(() => {
        setStatus({ type: "", message: "" })
    }, [])

    const updateField = (field) => (e) => {
        setForm(prev => ({ ...prev, [ field ]: e.target.value }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setStatus({ type: "", message: "" })

        if (!form.username.trim() || !form.email.trim()) {
            setStatus({ type: "error", message: "Username and email are required." })
            return
        }

        if (form.newPassword && !form.currentPassword) {
            setStatus({ type: "error", message: "Enter your current password to set a new password." })
            return
        }

        setSaving(true)
        const payload = {
            username: form.username.trim(),
            email: form.email.trim(),
            fullName: form.fullName,
            phone: form.phone,
            location: form.location,
            linkedin: form.linkedin,
            github: form.github,
            portfolio: form.portfolio,
            bio: form.bio
        }

        if (form.newPassword) {
            payload.currentPassword = form.currentPassword
            payload.newPassword = form.newPassword
        }

        const result = await handleUpdateProfile(payload)
        setSaving(false)

        if (result.ok) {
            setForm(prev => ({ ...prev, currentPassword: "", newPassword: "" }))
            setStatus({ type: "success", message: result.message || "Profile updated successfully." })
        } else {
            setStatus({ type: "error", message: result.error || "Failed to update profile." })
        }
    }

    const initial = form.fullName?.[ 0 ] || form.username?.[ 0 ] || form.email?.[ 0 ] || "U"

    return (
        <div className="profile-shell">
            <Navbar showBack />

            <Toast
                type={status.type || "success"}
                title={status.type === "success" ? "PROFILE UPDATED" : "UPDATE ERROR"}
                message={status.message}
                onClose={clearStatus}
            />

            <main className="profile-page">
                <section className="profile-header">
                    <div className="profile-header__identity">
                        <span className="profile-header__avatar">{initial}</span>
                        <div>
                            <span className="profile-header__eyebrow">ACCOUNT &amp; RESUME PROFILE</span>
                            <h1>{form.fullName || form.username || "Your Profile"}</h1>
                            <p>{form.email}</p>
                        </div>
                    </div>
                </section>

                <form className="profile-form" onSubmit={handleSubmit}>
                    <section className="profile-card">
                        <div className="profile-card__head">
                            <h2>Candidate &amp; Resume Details</h2>
                            <p>Saved here and used automatically as fallback contact details when exporting tailored resume PDFs.</p>
                        </div>

                        <div className="profile-grid">
                            <div className="profile-field">
                                <label htmlFor="fullName">Full Name</label>
                                <input
                                    id="fullName"
                                    type="text"
                                    value={form.fullName}
                                    onChange={updateField("fullName")}
                                    placeholder="e.g. Puneet Yadav"
                                />
                            </div>

                            <div className="profile-field">
                                <label htmlFor="phone">Phone Number</label>
                                <input
                                    id="phone"
                                    type="text"
                                    value={form.phone}
                                    onChange={updateField("phone")}
                                    placeholder="e.g. +91 9876543210"
                                />
                            </div>

                            <div className="profile-field">
                                <label htmlFor="location">Location</label>
                                <input
                                    id="location"
                                    type="text"
                                    value={form.location}
                                    onChange={updateField("location")}
                                    placeholder="e.g. Pune, Maharashtra"
                                />
                            </div>

                            <div className="profile-field">
                                <label htmlFor="linkedin">LinkedIn URL</label>
                                <input
                                    id="linkedin"
                                    type="text"
                                    value={form.linkedin}
                                    onChange={updateField("linkedin")}
                                    placeholder="https://linkedin.com/in/username"
                                />
                            </div>

                            <div className="profile-field">
                                <label htmlFor="github">GitHub URL</label>
                                <input
                                    id="github"
                                    type="text"
                                    value={form.github}
                                    onChange={updateField("github")}
                                    placeholder="https://github.com/username"
                                />
                            </div>

                            <div className="profile-field">
                                <label htmlFor="portfolio">Portfolio URL</label>
                                <input
                                    id="portfolio"
                                    type="text"
                                    value={form.portfolio}
                                    onChange={updateField("portfolio")}
                                    placeholder="https://yourportfolio.dev"
                                />
                            </div>

                            <div className="profile-field profile-field--full">
                                <label htmlFor="bio">Default Self-Description / Candidate Bio</label>
                                <textarea
                                    id="bio"
                                    value={form.bio}
                                    onChange={updateField("bio")}
                                    placeholder="Summarize your skills, experience, projects, and education for quick one-click reuse on the dashboard..."
                                />
                            </div>
                        </div>
                    </section>

                    <section className="profile-card">
                        <div className="profile-card__head">
                            <h2>Account &amp; Security</h2>
                            <p>Update your login credentials. Leave password fields blank to keep your current password.</p>
                        </div>

                        <div className="profile-grid">
                            <div className="profile-field">
                                <label htmlFor="username">Username</label>
                                <input
                                    id="username"
                                    type="text"
                                    required
                                    value={form.username}
                                    onChange={updateField("username")}
                                    placeholder="alex_dev"
                                />
                            </div>

                            <div className="profile-field">
                                <label htmlFor="email">Email Address</label>
                                <input
                                    id="email"
                                    type="email"
                                    required
                                    value={form.email}
                                    onChange={updateField("email")}
                                    placeholder="you@example.com"
                                />
                            </div>

                            <div className="profile-field">
                                <label htmlFor="currentPassword">Current Password (optional)</label>
                                <input
                                    id="currentPassword"
                                    type="password"
                                    value={form.currentPassword}
                                    onChange={updateField("currentPassword")}
                                    placeholder="Required only when changing password"
                                    autoComplete="current-password"
                                />
                            </div>

                            <div className="profile-field">
                                <label htmlFor="newPassword">New Password (optional)</label>
                                <input
                                    id="newPassword"
                                    type="password"
                                    value={form.newPassword}
                                    onChange={updateField("newPassword")}
                                    placeholder="At least 6 characters"
                                    autoComplete="new-password"
                                />
                            </div>
                        </div>
                    </section>

                    <div className="profile-actions">
                        <Link to="/" className="button secondary-button">Cancel</Link>
                        <button type="submit" disabled={saving} className="button primary-button profile-actions__save">
                            {saving ? "SAVING..." : "SAVE PROFILE CHANGES"}
                        </button>
                    </div>
                </form>
            </main>
        </div>
    )
}

export default Profile

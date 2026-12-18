import { useContext, useEffect } from "react";
import { AuthContext } from "../auth.context";
import { login, register, logout, getMe, updateProfile } from "../services/auth.api";



export const useAuth = () => {

    const context = useContext(AuthContext)
    const { user, setUser, loading, setLoading } = context


    const handleLogin = async ({ email, password }) => {
        setLoading(true)
        try {
            const data = await login({ email, password })
            if (data?.user) {
                setUser(data.user)
                return { ok: true }
            }
            return { ok: false, error: "Login failed." }
        } catch (err) {
            return {
                ok: false,
                error: err?.response?.data?.message || "Invalid email or password."
            }
        } finally {
            setLoading(false)
        }
    }

    const handleRegister = async ({ username, email, password }) => {
        setLoading(true)
        try {
            const data = await register({ username, email, password })
            if (data?.user) {
                setUser(data.user)
                return { ok: true }
            }
            return { ok: false, error: "Registration failed." }
        } catch (err) {
            return {
                ok: false,
                error: err?.response?.data?.message || "Registration failed."
            }
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = async () => {
        setLoading(true)
        try {
            await logout()
            setUser(null)
        } catch (err) {
            console.log(err)
        } finally {
            setLoading(false)
        }
    }

    const handleUpdateProfile = async (profileData) => {
        try {
            const data = await updateProfile(profileData)
            if (data?.user) {
                setUser(data.user)
                return { ok: true, user: data.user, message: data.message }
            }
            return { ok: false, error: "Could not update profile." }
        } catch (err) {
            return {
                ok: false,
                error: err?.response?.data?.message || "Failed to update profile."
            }
        }
    }

    useEffect(() => {

        const getAndSetUser = async () => {
            try {
                const data = await getMe()
                if (data?.user) {
                    setUser(data.user)
                }
            } catch (err) {
                console.log(err)
            } finally {
                setLoading(false)
            }
        }

        getAndSetUser()

    }, [ setLoading, setUser ])

    return { user, loading, handleRegister, handleLogin, handleLogout, handleUpdateProfile }
}
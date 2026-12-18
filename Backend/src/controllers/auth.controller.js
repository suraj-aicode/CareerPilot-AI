const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../models/blacklist.model")

function escapeRegex(value = "") {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function getCookieOptions() {
    const isProduction = process.env.NODE_ENV === "production"
    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
    }
}

function serializeUser(user) {
    return {
        id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName || "",
        phone: user.phone || "",
        location: user.location || "",
        linkedin: user.linkedin || "",
        github: user.github || "",
        portfolio: user.portfolio || "",
        bio: user.bio || ""
    }
}

/**
 * @name registerUserController
 * @description register a new user, expects username, email and password in the request body
 * @access Public
 */
async function registerUserController(req, res) {
    try {
        const { username, email, password } = req.body

        if (!username || !email || !password) {
            return res.status(400).json({
                message: "Please provide username, email and password"
            })
        }

        const normalizedUsername = String(username).trim()
        const normalizedEmail = String(email).trim().toLowerCase()
        const isUserAlreadyExists = await userModel.findOne({
            $or: [
                { username: new RegExp(`^${escapeRegex(normalizedUsername)}$`, "i") },
                { email: normalizedEmail }
            ]
        })

        if (isUserAlreadyExists) {
            return res.status(400).json({
                message: "Account already exists with this email address or username"
            })
        }

        const hash = await bcrypt.hash(password, 10)

        const user = await userModel.create({
            username: normalizedUsername,
            email: normalizedEmail,
            password: hash
        })

        const token = jwt.sign(
            { id: user._id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        )

        res.cookie("token", token, getCookieOptions())

        res.status(201).json({
            message: "User registered successfully",
            user: serializeUser(user)
        })
    } catch (err) {
        console.error("Failed to register user:", err)
        res.status(500).json({
            message: "Failed to register user"
        })
    }
}


/**
 * @name loginUserController
 * @description login a user, expects email and password in the request body
 * @access Public
 */
async function loginUserController(req, res) {

    const { email, password } = req.body

    if (!email || !password) {
        return res.status(400).json({
            message: "Please provide email and password"
        })
    }

    const user = await userModel.findOne({ email: email.toLowerCase() })

    if (!user) {
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    const token = jwt.sign(
        { id: user._id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    )

    res.cookie("token", token, getCookieOptions())
    res.status(200).json({
        message: "User loggedIn successfully.",
        user: serializeUser(user)
    })
}


/**
 * @name logoutUserController
 * @description clear token from user cookie and add the token in blacklist
 * @access public
 */
async function logoutUserController(req, res) {
    const token = req.cookies.token

    if (token) {
        await tokenBlacklistModel.create({ token })
    }

    res.clearCookie("token", getCookieOptions())

    res.status(200).json({
        message: "User logged out successfully"
    })
}

/**
 * @name getMeController
 * @description get the current logged in user details.
 * @access private
 */
async function getMeController(req, res) {

    const user = await userModel.findById(req.user.id)

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        })
    }

    res.status(200).json({
        message: "User details fetched successfully",
        user: serializeUser(user)
    })

}

/**
 * @name updateProfileController
 * @description update the logged-in user's account and candidate profile details
 * @access private
 */
async function updateProfileController(req, res) {
    try {
        const user = await userModel.findById(req.user.id)

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }

        const {
            username,
            email,
            currentPassword,
            newPassword,
            fullName,
            phone,
            location,
            linkedin,
            github,
            portfolio,
            bio
        } = req.body

        if (username !== undefined && !String(username).trim()) {
            return res.status(400).json({
                message: "Username cannot be empty"
            })
        }

        if (email !== undefined && !String(email).trim()) {
            return res.status(400).json({
                message: "Email cannot be empty"
            })
        }

        const nextUsername = username !== undefined ? String(username).trim() : user.username
        const nextEmail = email !== undefined ? String(email).trim().toLowerCase() : user.email
        const nextPhone = phone !== undefined ? String(phone).trim() : user.phone

        if (nextUsername.toLowerCase() !== user.username.toLowerCase() || nextEmail !== user.email) {
            const conflict = await userModel.findOne({
                _id: { $ne: user._id },
                $or: [
                    { username: new RegExp(`^${escapeRegex(nextUsername)}$`, "i") },
                    { email: nextEmail }
                ]
            })

            if (conflict) {
                return res.status(400).json({
                    message: "Username or email is already in use by another account"
                })
            }
        }

        if (nextPhone && nextPhone !== user.phone) {
            const phoneConflict = await userModel.findOne({
                _id: { $ne: user._id },
                phone: nextPhone
            })

            if (phoneConflict) {
                return res.status(400).json({
                    message: "Account already exists with this phone number"
                })
            }
        }

        if (newPassword) {
            if (!currentPassword) {
                return res.status(400).json({
                    message: "Please enter your current password to set a new password"
                })
            }

            const isCurrentValid = await bcrypt.compare(currentPassword, user.password)
            if (!isCurrentValid) {
                return res.status(400).json({
                    message: "Current password is incorrect"
                })
            }

            if (String(newPassword).length < 6) {
                return res.status(400).json({
                    message: "New password must be at least 6 characters"
                })
            }

            user.password = await bcrypt.hash(newPassword, 10)
        }

        user.username = nextUsername
        user.email = nextEmail
        if (fullName !== undefined) user.fullName = String(fullName).trim()
        if (phone !== undefined) user.phone = String(phone).trim()
        if (location !== undefined) user.location = String(location).trim()
        if (linkedin !== undefined) user.linkedin = String(linkedin).trim()
        if (github !== undefined) user.github = String(github).trim()
        if (portfolio !== undefined) user.portfolio = String(portfolio).trim()
        if (bio !== undefined) user.bio = String(bio).trim()

        await user.save()

        const token = jwt.sign(
            { id: user._id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        )

        res.cookie("token", token, getCookieOptions())

        res.status(200).json({
            message: "Profile updated successfully",
            user: serializeUser(user)
        })
    } catch (err) {
        console.error("Failed to update profile:", err)
        res.status(500).json({
            message: "Failed to update profile"
        })
    }
}


module.exports = {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController,
    updateProfileController
}

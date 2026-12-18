const mongoose = require("mongoose")


const userSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: [ true, "username already taken" ],
        required: true,
        trim: true
    },

    email: {
        type: String,
        unique: [ true, "Account already exists with this email address" ],
        required: true,
        trim: true,
        lowercase: true
    },

    password: {
        type: String,
        required: true
    },

    fullName: {
        type: String,
        default: "",
        trim: true
    },

    phone: {
        type: String,
        default: "",
        trim: true,
        index: {
            unique: true,
            partialFilterExpression: { phone: { $type: "string", $gt: "" } }
        }
    },

    location: {
        type: String,
        default: "",
        trim: true
    },

    linkedin: {
        type: String,
        default: "",
        trim: true
    },

    github: {
        type: String,
        default: "",
        trim: true
    },

    portfolio: {
        type: String,
        default: "",
        trim: true
    },

    bio: {
        type: String,
        default: "",
        trim: true
    }
}, {
    timestamps: true
})

const userModel = mongoose.model("users", userSchema)

module.exports = userModel

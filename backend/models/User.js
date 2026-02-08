/**
 * ===========================================
 * User Model - Mongoose Schema Definition
 * ===========================================
 * 
 * This model defines the User schema for authentication and authorization.
 * It includes:
 * - User profile information
 * - Password hashing with bcrypt
 * - Role-based access control (admin/support)
 * - JWT token generation
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

/**
 * User Schema Definition
 * Defines the structure for user documents in MongoDB
 */
const userSchema = new mongoose.Schema({
    // User's full name
    name: {
        type: String,
        required: [true, 'Please provide a name'],
        trim: true,
        maxlength: [50, 'Name cannot exceed 50 characters']
    },

    // User's email address - used for authentication
    email: {
        type: String,
        required: [true, 'Please provide an email'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Please provide a valid email'
        ]
    },

    // Hashed password - never stored in plain text
    password: {
        type: String,
        required: [true, 'Please provide a password'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false // Don't include password in queries by default
    },

    // User role for authorization
    // admin: Full access to all features (create, edit, delete)
    // support: Moderate access, can view and edit but limited delete
    // user: Limited access, mostly view-only for customers
    role: {
        type: String,
        enum: {
            values: ['admin', 'support', 'user'],
            message: 'Role must be admin, support, or user'
        },
        default: 'user'
    },

    // User's avatar URL (optional)
    avatar: {
        type: String,
        default: null
    },

    // Account status - can be used to disable accounts
    isActive: {
        type: Boolean,
        default: true
    },

    // Track last login time
    lastLogin: {
        type: Date,
        default: null
    },

    // Password reset functionality (optional)
    resetPasswordToken: String,
    resetPasswordExpire: Date

}, {
    // Automatically add createdAt and updatedAt fields
    timestamps: true,

    // Enable virtuals in JSON output
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// ===========================================
// INDEXES
// ===========================================

// Create index on email for faster lookups during authentication
userSchema.index({ email: 1 });

// ===========================================
// PRE-SAVE MIDDLEWARE (Hooks)
// ===========================================

/**
 * Hash password before saving to database
 * Only runs if the password field has been modified
 */
userSchema.pre('save', async function (next) {
    // Only hash password if it's been modified (or is new)
    if (!this.isModified('password')) {
        return next();
    }

    try {
        // Generate salt with 12 rounds (good balance of security and performance)
        const salt = await bcrypt.genSalt(12);

        // Hash the password with the generated salt
        this.password = await bcrypt.hash(this.password, salt);

        next();
    } catch (error) {
        next(error);
    }
});

// ===========================================
// INSTANCE METHODS
// ===========================================

/**
 * Compare entered password with hashed password in database
 * 
 * @param {string} enteredPassword - Plain text password to compare
 * @returns {Promise<boolean>} - True if passwords match, false otherwise
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

/**
 * Generate JWT token for authentication
 * Token contains user ID and expires based on JWT_EXPIRE env variable
 * 
 * @returns {string} - Signed JWT token
 */
userSchema.methods.getSignedJwtToken = function () {
    return jwt.sign(
        { id: this._id, role: this.role }, // Payload
        process.env.JWT_SECRET, // Secret key
        { expiresIn: process.env.JWT_EXPIRE || '30d' } // Options
    );
};

/**
 * Update last login timestamp
 * Called after successful authentication
 */
userSchema.methods.updateLastLogin = async function () {
    this.lastLogin = new Date();
    await this.save({ validateBeforeSave: false });
};

// ===========================================
// STATIC METHODS
// ===========================================

/**
 * Find user by email (includes password for authentication)
 * 
 * @param {string} email - User's email address
 * @returns {Promise<User|null>} - User document or null
 */
userSchema.statics.findByEmail = async function (email) {
    return this.findOne({ email }).select('+password');
};

// ===========================================
// VIRTUALS
// ===========================================

/**
 * Virtual for user's initials (useful for avatars)
 */
userSchema.virtual('initials').get(function () {
    if (!this.name) return '';
    const names = this.name.split(' ');
    return names.map(n => n.charAt(0).toUpperCase()).join('');
});

// Create and export the User model
const User = mongoose.model('User', userSchema);

module.exports = User;

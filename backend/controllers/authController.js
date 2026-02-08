/**
 * Authentication Controller - Handles user auth operations
 */

const User = require('../models/User');
const Customer = require('../models/Customer');
const { sendTokenResponse } = require('../utils/token');

/**
 * @desc    Register new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email',
                isExisting: true
            });
        }

        // Create user (default role: 'user' for new customers)
        const user = await User.create({
            name,
            email,
            password,
            role: role || 'user'
        });

        // If role is 'user', try to find and link existing customer record by email
        // This allows existing customers to create accounts and access their data
        let isExistingCustomer = false;
        let customerLinked = false;
        
        if (user.role === 'user') {
            // Try to find customer by email
            const customerByEmail = await Customer.findOne({ 
                $or: [
                    { customerId: email },
                    { email: email }
                ]
            });
            
            if (customerByEmail) {
                isExistingCustomer = true;
                if (!customerByEmail.userId) {
                    // Link existing customer to new user account
                    customerByEmail.userId = user._id;
                    customerByEmail.email = email; // Update email if not set
                    await customerByEmail.save();
                    customerLinked = true;
                } else {
                    customerLinked = true; // Already linked
                }
            }
        }

        // Send token response with additional customer info
        const token = user.getSignedJwtToken();
        const options = {
            expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        };

        const responseData = {
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar
            }
        };

        // Add customer info if user role is 'user'
        if (user.role === 'user') {
            responseData.isExistingCustomer = isExistingCustomer;
            responseData.customerLinked = customerLinked;
            if (!isExistingCustomer) {
                responseData.message = 'New customer account created. Please contact support to link your customer profile.';
            }
        }

        res.status(201).cookie('token', token, options).json(responseData);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }

        // Find user with password
        const user = await User.findByEmail(email);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check password
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Update last login
        await user.updateLastLogin();

        sendTokenResponse(user, 200, res);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * @desc    Get current logged in user
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user
    });
};

/**
 * @desc    Logout user
 * @route   POST /api/auth/logout
 * @access  Private
 */
const logout = async (req, res) => {
    res.cookie('token', 'none', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true
    });

    res.status(200).json({
        success: true,
        message: 'Logged out successfully'
    });
};

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/updateprofile
 * @access  Private
 */
const updateProfile = async (req, res) => {
    try {
        const { name, email, avatar } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { name, email, avatar },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * @desc    Update password
 * @route   PUT /api/auth/updatepassword
 * @access  Private
 */
const updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        const user = await User.findById(req.user.id).select('+password');

        if (!(await user.matchPassword(currentPassword))) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        user.password = newPassword;
        await user.save();

        sendTokenResponse(user, 200, res);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    register,
    login,
    getMe,
    logout,
    updateProfile,
    updatePassword
};

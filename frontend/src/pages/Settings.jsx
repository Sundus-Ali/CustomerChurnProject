import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { User, Bell, Shield, Globe, Palette, Save, Check } from 'lucide-react'

const Settings = () => {
    const { user } = useAuth()
    const [activeTab, setActiveTab] = useState('profile')
    const [saved, setSaved] = useState(false)

    // Form states
    const [profile, setProfile] = useState({
        name: user?.name || 'Alex Rivera',
        email: user?.email || 'admin@telco-churn.com',
        phone: '+1-555-0100',
        department: 'Customer Success'
    })

    const [notifications, setNotifications] = useState({
        emailAlerts: true,
        churnAlerts: true,
        weeklyReport: true,
        monthlyReport: false,
        systemUpdates: true
    })

    const [security, setSecurity] = useState({
        twoFactor: false,
        sessionTimeout: '30',
        loginAlerts: true
    })

    const [appearance, setAppearance] = useState({
        theme: 'light',
        language: 'en',
        timezone: 'UTC-5'
    })

    const handleSave = () => {
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
    }

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'security', label: 'Security', icon: Shield },
        { id: 'appearance', label: 'Appearance', icon: Palette },
    ]

    return (
        <div className="page-container">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                <p className="text-gray-500 mt-1">Manage your account settings and preferences.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Sidebar Tabs */}
                <div className="lg:col-span-1">
                    <div className="card p-2">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${activeTab === tab.id
                                        ? 'bg-primary-50 text-primary-600'
                                        : 'text-gray-600 hover:bg-gray-50'
                                    }`}
                            >
                                <tab.icon className="w-5 h-5" />
                                <span className="font-medium">{tab.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content */}
                <div className="lg:col-span-3">
                    <div className="card">
                        {/* Profile Settings */}
                        {activeTab === 'profile' && (
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900 mb-6">Profile Information</h2>
                                <div className="space-y-5">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div>
                                            <label className="label">Full Name</label>
                                            <input
                                                type="text"
                                                value={profile.name}
                                                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                                className="input"
                                            />
                                        </div>
                                        <div>
                                            <label className="label">Email Address</label>
                                            <input
                                                type="email"
                                                value={profile.email}
                                                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                                                className="input"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div>
                                            <label className="label">Phone Number</label>
                                            <input
                                                type="tel"
                                                value={profile.phone}
                                                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                                                className="input"
                                            />
                                        </div>
                                        <div>
                                            <label className="label">Department</label>
                                            <input
                                                type="text"
                                                value={profile.department}
                                                onChange={(e) => setProfile({ ...profile, department: e.target.value })}
                                                className="input"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="label">Role</label>
                                        <input
                                            type="text"
                                            value={user?.role?.toUpperCase() || 'ADMIN'}
                                            disabled
                                            className="input bg-gray-100 cursor-not-allowed"
                                        />
                                        <p className="text-sm text-gray-500 mt-1">Contact administrator to change role.</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Notification Settings */}
                        {activeTab === 'notifications' && (
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900 mb-6">Notification Preferences</h2>
                                <div className="space-y-4">
                                    {[
                                        { key: 'emailAlerts', label: 'Email Alerts', desc: 'Receive important alerts via email' },
                                        { key: 'churnAlerts', label: 'Churn Alerts', desc: 'Get notified when high-risk customers are detected' },
                                        { key: 'weeklyReport', label: 'Weekly Report', desc: 'Receive weekly summary reports' },
                                        { key: 'monthlyReport', label: 'Monthly Report', desc: 'Receive monthly analytics reports' },
                                        { key: 'systemUpdates', label: 'System Updates', desc: 'Get notified about system updates and maintenance' },
                                    ].map((item) => (
                                        <div key={item.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                            <div>
                                                <p className="font-medium text-gray-900">{item.label}</p>
                                                <p className="text-sm text-gray-500">{item.desc}</p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={notifications[item.key]}
                                                    onChange={(e) => setNotifications({ ...notifications, [item.key]: e.target.checked })}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-300 peer-focus:ring-2 peer-focus:ring-primary-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Security Settings */}
                        {activeTab === 'security' && (
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900 mb-6">Security Settings</h2>
                                <div className="space-y-5">
                                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                        <div>
                                            <p className="font-medium text-gray-900">Two-Factor Authentication</p>
                                            <p className="text-sm text-gray-500">Add an extra layer of security to your account</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={security.twoFactor}
                                                onChange={(e) => setSecurity({ ...security, twoFactor: e.target.checked })}
                                                className="sr-only peer"
                                            />
                                            <div className="w-11 h-6 bg-gray-300 peer-focus:ring-2 peer-focus:ring-primary-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                                        </label>
                                    </div>
                                    <div>
                                        <label className="label">Session Timeout (minutes)</label>
                                        <select
                                            value={security.sessionTimeout}
                                            onChange={(e) => setSecurity({ ...security, sessionTimeout: e.target.value })}
                                            className="input"
                                        >
                                            <option value="15">15 minutes</option>
                                            <option value="30">30 minutes</option>
                                            <option value="60">1 hour</option>
                                            <option value="120">2 hours</option>
                                        </select>
                                    </div>
                                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                        <div>
                                            <p className="font-medium text-gray-900">Login Alerts</p>
                                            <p className="text-sm text-gray-500">Get notified of new login attempts</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={security.loginAlerts}
                                                onChange={(e) => setSecurity({ ...security, loginAlerts: e.target.checked })}
                                                className="sr-only peer"
                                            />
                                            <div className="w-11 h-6 bg-gray-300 peer-focus:ring-2 peer-focus:ring-primary-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                                        </label>
                                    </div>
                                    <div className="pt-4 border-t border-gray-200">
                                        <button className="text-red-600 hover:text-red-700 font-medium">
                                            Change Password
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Appearance Settings */}
                        {activeTab === 'appearance' && (
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900 mb-6">Appearance & Localization</h2>
                                <div className="space-y-5">
                                    <div>
                                        <label className="label">Theme</label>
                                        <select
                                            value={appearance.theme}
                                            onChange={(e) => setAppearance({ ...appearance, theme: e.target.value })}
                                            className="input"
                                        >
                                            <option value="light">Light</option>
                                            <option value="dark">Dark</option>
                                            <option value="system">System Default</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="label">Language</label>
                                        <select
                                            value={appearance.language}
                                            onChange={(e) => setAppearance({ ...appearance, language: e.target.value })}
                                            className="input"
                                        >
                                            <option value="en">English</option>
                                            <option value="es">Spanish</option>
                                            <option value="fr">French</option>
                                            <option value="de">German</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="label">Timezone</label>
                                        <select
                                            value={appearance.timezone}
                                            onChange={(e) => setAppearance({ ...appearance, timezone: e.target.value })}
                                            className="input"
                                        >
                                            <option value="UTC-8">Pacific Time (UTC-8)</option>
                                            <option value="UTC-5">Eastern Time (UTC-5)</option>
                                            <option value="UTC+0">GMT (UTC+0)</option>
                                            <option value="UTC+1">Central European (UTC+1)</option>
                                            <option value="UTC+3">East Africa (UTC+3)</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Save Button */}
                        <div className="mt-8 pt-6 border-t border-gray-200 flex justify-end">
                            <button
                                onClick={handleSave}
                                className={`btn-primary ${saved ? 'bg-green-600 hover:bg-green-600' : ''}`}
                            >
                                {saved ? (
                                    <>
                                        <Check className="w-4 h-4" />
                                        Saved!
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-4 h-4" />
                                        Save Changes
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Settings

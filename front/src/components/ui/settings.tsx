import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Save, X, Camera, User, Mail, MapPin, FileText, Lock, Bell, Globe, Trash2 } from "lucide-react";
import axios from "axios";
import { useSelector } from "react-redux";

interface SettingsProps {
  userData: any;
  setUserData: React.Dispatch<React.SetStateAction<any>>;
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}

const Settings: React.FC<SettingsProps> = ({
  userData,
  setUserData,
  formData,
  setFormData,
  handleInputChange,
}) => {
  const user = useSelector((state: any) => state.user);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Form states
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [profileImage, setProfileImage] = useState("");

  // Password change states
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Notification settings
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);

  useEffect(() => {
    if (formData) {
      setFullName(formData.fullName || "");
      setEmail(formData.email || "");
      setLocation(formData.location || "");
      setBio(formData.bio || "");
      setProfileImage(formData.profileImage || "");
    }
  }, [formData]);


  const handleSave = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const updatedData = {
        fullName,
        location,
        bio,
        profileImage,
      };

      console.log('🔥 Frontend sending request to:', `${import.meta.env.VITE_SERVER_URL}/users/profile`);
      console.log('🔥 With data:', updatedData);
      console.log('🔥 With token:', token ? 'Token exists' : 'No token');

      const response = await axios.put(`${import.meta.env.VITE_SERVER_URL}/users/profile`, updatedData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log('🔥 Response:', response.data);

      if (response.data.success) {
        setFormData({ ...formData, ...updatedData });
        setEditMode(false);
        alert("Profile updated successfully!");
      }
    } catch (err: any) {
      console.error("🔥 Frontend Error updating profile:", err);
      console.error("🔥 Error response:", err.response);
      const errorMessage = err.response?.data?.message || "Error updating profile";
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async () => {
    if (newPassword !== confirmPassword) {
      alert("Passwords don't match");
      return;
    }
    setPasswordLoading(true);
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${import.meta.env.VITE_SERVER_URL}/users/password`, {
        currentPassword,
        newPassword
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPasswordSection(false);
      alert("Password updated successfully");
    } catch (err) {
      alert("Error updating password");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${import.meta.env.VITE_SERVER_URL}/users/account`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      localStorage.removeItem("token");
      window.location.href = "/login";
    } catch (err) {
      setDeleteLoading(false);
      alert("Error deleting account");
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold mb-4 text-white">Account Settings</h2>

      {/* Profile Information */}
      <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-800">Profile Information</h3>
          {!editMode && (
            <Button variant="outline" onClick={() => setEditMode(true)} className="flex items-center gap-2">
              <User className="w-4 h-4" /> Edit Profile
            </Button>
          )}
        </div>

        {/* Profile Image */}
        <div className="flex items-center gap-6 mb-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 overflow-hidden">
              {profileImage ? (
                <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User className="w-8 h-8" />
              )}
            </div>
            {editMode && (
              <button className="absolute -bottom-2 -right-2 w-8 h-8 bg-gray-800 text-white rounded-full flex items-center justify-center">
                <Camera className="w-4 h-4" />
              </button>
            )}
          </div>
          <div>
            <h4 className="font-semibold text-gray-800">{fullName || "Your Name"}</h4>
            <p className="text-gray-500">{email}</p>
          </div>
        </div>

        {editMode ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <User className="w-4 h-4 inline mr-1" />
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-gray-100 text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
                placeholder="Enter your full name"
                disabled={loading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Mail className="w-4 h-4 inline mr-1" />
                Email Address
              </label>
              <input
                type="email"
                value={email}
                className="w-full px-4 py-2 rounded-lg bg-gray-100 text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
                placeholder="Email"
                disabled
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <MapPin className="w-4 h-4 inline mr-1" />
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-gray-100 text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
                placeholder="Your location"
                disabled={loading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Globe className="w-4 h-4 inline mr-1" />
                Profile Image URL
              </label>
              <input
                type="url"
                value={profileImage}
                onChange={(e) => setProfileImage(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-gray-100 text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
                placeholder="Image URL"
                disabled={loading}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FileText className="w-4 h-4 inline mr-1" />
                Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-gray-100 text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
                rows={3}
                placeholder="Tell us about yourself"
                disabled={loading}
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <div className="px-4 py-2 bg-gray-50 rounded-lg text-gray-800">{fullName || "—"}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <div className="px-4 py-2 bg-gray-50 rounded-lg text-gray-800">{email || "—"}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <div className="px-4 py-2 bg-gray-50 rounded-lg text-gray-800">{location || "—"}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Member Since</label>
              <div className="px-4 py-2 bg-gray-50 rounded-lg text-gray-800">
                {formData?.createdAt ? new Date(formData.createdAt).toLocaleDateString() : "—"}
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
              <div className="px-4 py-2 bg-gray-50 rounded-lg text-gray-800">{bio || "No bio available"}</div>
            </div>
          </div>
        )}

        {editMode && (
          <div className="flex gap-4 mt-6">
            <Button onClick={handleSave} disabled={loading} className="bg-gray-800 text-white flex items-center gap-2">
              {loading ? (
                <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
              ) : (
                <Save className="w-4 h-4" />
              )}
              {loading ? "Saving..." : "Save Changes"}
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setEditMode(false)} 
              className="flex items-center gap-2"
              disabled={loading}
            >
              <X className="w-4 h-4" /> Cancel
            </Button>
          </div>
        )}
      </div>

      {/* Password Section */}
      <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-800">Password & Security</h3>
          <Button variant="outline" onClick={() => setShowPasswordSection(!showPasswordSection)} className="flex items-center gap-2">
            <Lock className="w-4 h-4" /> Change Password
          </Button>
        </div>

        {showPasswordSection && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-gray-100 text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
                disabled={passwordLoading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-gray-100 text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
                disabled={passwordLoading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-gray-100 text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
                disabled={passwordLoading}
              />
            </div>
            <div className="flex gap-4">
              <Button onClick={handlePasswordChange} disabled={passwordLoading} className="bg-gray-800 text-white flex items-center gap-2">
                {passwordLoading ? (
                  <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
                ) : (
                  <Lock className="w-4 h-4" />
                )}
                {passwordLoading ? "Updating..." : "Update Password"}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowPasswordSection(false)}
                disabled={passwordLoading}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Notification Preferences</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-gray-600" />
              <div>
                <p className="font-medium text-gray-800">Email Notifications</p>
                <p className="text-sm text-gray-500">Receive notifications via email</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-gray-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gray-800"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-gray-600" />
              <div>
                <p className="font-medium text-gray-800">Push Notifications</p>
                <p className="text-sm text-gray-500">Receive push notifications</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={pushNotifications}
                onChange={(e) => setPushNotifications(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-gray-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gray-800"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white rounded-xl shadow border border-red-200 p-6">
        <h3 className="text-xl font-bold text-red-600 mb-6">Danger Zone</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-gray-800">Delete Account</p>
            <p className="text-sm text-gray-500">Permanently delete your account and all data</p>
          </div>
          <Button
            variant="outline"
            className="flex items-center gap-2 text-red-600 border-red-200"
            onClick={() => setShowDeleteModal(true)}
          >
            <Trash2 className="w-4 h-4" /> Delete Account
          </Button>
        </div>
      </div>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-sm border border-gray-200">
            <div className="flex flex-col items-center gap-4">
              <Trash2 className="w-10 h-10 text-red-500" />
              <div className="text-lg font-semibold text-gray-800 text-center">Delete Account</div>
              <div className="text-sm text-gray-500 text-center">Are you sure you want to delete your account? This action cannot be undone.</div>
              <div className="flex gap-4 mt-4">
                <Button
                  onClick={handleDeleteAccount}
                  disabled={deleteLoading}
                  className="bg-red-600 text-white flex items-center gap-2"
                >
                  {deleteLoading ? (
                    <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  {deleteLoading ? "Deleting..." : "Delete"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={deleteLoading}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
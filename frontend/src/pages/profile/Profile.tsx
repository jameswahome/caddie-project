import React, { useState, useEffect } from "react";
import { Camera, Save, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import axios from "axios";
import Swal from "sweetalert2";
import type { CharacterInterface } from "../../types";
const url = "http://localhost:4000";

export const Profile: React.FC = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [specialties, setSpecialties] = useState<CharacterInterface[]>([]);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    bio: (user as any)?.bio || "",
    level: (user as any)?.level || "",
    price: (user as any)?.price || "",
    characterIds: (user as any)?.characterIds || [],
    gender: (user as any)?.gender || "Male",
    yearOfBirth: (user as any)?.yearOfBirth || "1990",
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const fetchCurrentUser = async () => {
    try {
      const response = await axios.get("http://localhost:4000/current-user", {
        withCredentials: true,
      });
      const data = response.data.data;

      setFormData({
        name: data.user.name ?? "",
        email: data.user.email ?? "",
        phone: data.user.phone ?? "",
        bio: data.caddy?.bio ?? "",
        level: data.member?.level ?? "",
        price: data.caddy?.price ?? "",
        characterIds: data.caddy?.characterIds ?? [],
        gender: data.user.gender ?? "",
        yearOfBirth: data.user.yearOfBirth ?? "",
      });
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const fetchSpecialties = async () => {
      try {
        const response = await axios.get(`${url}/characters`, {
          withCredentials: true,
        });
        setSpecialties(response.data.data);
      } catch (error) {
        console.error("Error fetching specialties:", error);
      }
    };
    fetchSpecialties();
    fetchCurrentUser();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);

    try {
      await axios.post(`${url}/users/update`, formData, {
        withCredentials: true,
      });
      Swal.fire("Success!", "Profile updated successfully!", "success");
      fetchCurrentUser();
    } catch (error) {
      console.error("Error updating profile:", error);
      Swal.fire("Error", "Failed to update profile", "error");
    } finally {
      setIsSaving(false);
      setIsEditing(false);
    }
  };

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("New passwords do not match");
      return;
    }

    setIsSaving(true);

    try {
      await axios.post(
        `${url}/users/update/password`,
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
          confirmPassword: passwordData.confirmPassword,
        },
        {
          withCredentials: true,
        }
      );
      Swal.fire("Success!", "Password updated successfully!", "success");
    } catch (error) {
      console.error("Error updating password:", error);
      Swal.fire("Error", "Failed to update password", "error");
    } finally {
      setIsSaving(false);
    }

    setShowPasswordForm(false);
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  const handleSpecialtyChange = (specialty: string, checked: boolean) => {
    if (checked) {
      setFormData((prev) => ({
        ...prev,
        characterIds: [...prev.characterIds, specialty],
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        characterIds: prev.characterIds.filter((s: string) => s !== specialty),
      }));
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-green-text mb-2">
            Profile Settings
          </h1>
          <p className="text-gray-600">
            Manage your account information and preferences.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Picture and Basic Info */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl p-6 shadow-lg transition-transform hover:scale-[1.02] text-center">
              <div className="relative inline-block mb-4">
                <img
                  src={
                    user.profileImage ||
                    `https://ui-avatars.com/api/?name=${user.name}&background=2E7D32&color=fff&size=200`
                  }
                  alt={`${user.name}`}
                  className="w-32 h-32 rounded-full object-cover mx-auto"
                />
                {isEditing && (
                  <button className="absolute bottom-0 right-0 p-2 bg-green-primary text-white rounded-full hover:bg-green-secondary transition-colors">
                    <Camera className="w-4 h-4" />
                  </button>
                )}
              </div>

              <h2 className="text-xl font-semibold text-green-text mb-1">
                {user.name}
              </h2>
              <p className="text-gray-600 mb-2 capitalize">{user.role}</p>

              {user.role === "caddie" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-center space-x-2">
                    <span
                      className={`w-3 h-3 rounded-full ${
                        (user as any).availability
                          ? "bg-green-500"
                          : "bg-red-500"
                      }`}
                    ></span>
                    <span className="text-sm text-gray-600">
                      {(user as any).availability ? "Available" : "Busy"}
                    </span>
                  </div>
                  {(user as any).rating && (
                    <p className="text-sm text-gray-600">
                      ⭐ {(user as any).rating.toFixed(1)} rating
                    </p>
                  )}
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Member since {new Date(user.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-green-text">
                  Personal Information
                </h3>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="border border-gray-300 rounded-lg p-2 bg-gray-500 text-white"
                  >
                    Edit Profile
                  </button>
                ) : (
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setIsEditing(false)}
                      className="border border-gray-300 rounded-lg p-2 bg-gray-500 text-white"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={isSaving}
                      className="border border-gray-300 rounded-lg p-2 bg-gray-500 text-white  "
                    >
                      {isSaving ? (
                        <div className="flex items-center space-x-2">
                          <LoadingSpinner size="sm" />
                          <span>Saving...</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2 flex-row">
                          <Save className="w-4 h-4" />
                          <span>Save Changes</span>
                        </div>
                      )}
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="mb-4">
                  <label className="block mb-2 font-medium text-green-text">
                    Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, name: e.target.value }))
                    }
                    disabled={!isEditing}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2"
                  />
                </div>

                <div className="mb-4">
                  <label className="block mb-2 font-medium text-green-text">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                    disabled={!isEditing}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2"
                  />
                </div>

                <div className="mb-4">
                  <label className="block mb-2 font-medium text-green-text">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                    disabled={!isEditing}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2"
                  />
                </div>

                <div className="mb-4">
                  <label className="block mb-2 font-medium text-green-text">
                    Gender
                  </label>
                  <input
                    type="text"
                    value={formData.gender}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        gender: e.target.value,
                      }))
                    }
                    disabled={!isEditing}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2"
                  />
                </div>

                <div className="mb-4">
                  <label className="block mb-2 font-medium text-green-text">
                    Year of Birth
                  </label>
                  <input
                    type="number"
                    value={formData.yearOfBirth}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        yearOfBirth: e.target.value,
                      }))
                    }
                    disabled={!isEditing}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2"
                  />
                </div>

                {user.role === "member" && (
                  <div className="form-group md:col-span-2">
                    <label className="block mb-2 font-medium text-green-text">
                      Golf Level
                    </label>
                    <select
                      value={formData.level}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          level: e.target.value,
                        }))
                      }
                      disabled={!isEditing}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="High Handicap">High Handicap</option>
                      <option value="Mid Handicap">Mid Handicap</option>
                      <option value="Low Handicap">Low Handicap</option>
                      <option value="Scratch Golfer">Scratch Golfer</option>
                      <option value="Professional">Professional</option>
                    </select>
                  </div>
                )}
              </div>

              {user.role === "caddie" && (
                <div className="mb-4">
                  <label className="block mb-2 font-medium text-green-text">
                    Bio
                  </label>
                  <textarea
                    value={formData.bio}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, bio: e.target.value }))
                    }
                    disabled={!isEditing}
                    rows={4}
                    placeholder="Tell us about yourself..."
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2"
                  />
                </div>
              )}
            </div>

            {/* Caddie-specific settings */}
            {user.role === "caddie" && (
              <div className="card">
                <h3 className="text-lg font-semibold text-text-dark mb-6">
                  Caddie Settings
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="mb-4">
                    <label className="block mb-2 font-medium text-green-text">
                      Price per Round ($)
                    </label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          price: e.target.value,
                        }))
                      }
                      disabled={!isEditing}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2"
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block mb-2 font-medium text-green-text">
                    Specialties
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                    {specialties.map((specialty) => (
                      <label
                        key={specialty._id}
                        className="flex items-center space-x-2"
                      >
                        <input
                          type="checkbox"
                          checked={formData.characterIds.includes(
                            specialty._id
                          )}
                          onChange={(e) =>
                            handleSpecialtyChange(
                              specialty._id,
                              e.target.checked
                            )
                          }
                          disabled={!isEditing}
                          className="w-4 h-4 text-primary-green border-gray-300 rounded focus:ring-primary-green"
                        />
                        <span className="text-sm text-gray-700">
                          {specialty.name}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Security Settings */}
            <div className="card">
              <h3 className="text-lg font-semibold text-text-dark mb-6">
                Security Settings
              </h3>

              {!showPasswordForm ? (
                <button
                  onClick={() => setShowPasswordForm(true)}
                  className="btn-outline"
                >
                  Change Password
                </button>
              ) : (
                <div className="space-y-4">
                  <div className="mb-4">
                    <label className="block mb-2 font-medium text-green-text">
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswords.current ? "text" : "password"}
                        value={passwordData.currentPassword}
                        onChange={(e) =>
                          setPasswordData((prev) => ({
                            ...prev,
                            currentPassword: e.target.value,
                          }))
                        }
                        className="w-full pr-10 bg-gray-50 border border-gray-300 rounded-lg p-2"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowPasswords((prev) => ({
                            ...prev,
                            current: !prev.current,
                          }))
                        }
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                      >
                        {showPasswords.current ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block mb-2 font-medium text-green-text">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswords.new ? "text" : "password"}
                        value={passwordData.newPassword}
                        onChange={(e) =>
                          setPasswordData((prev) => ({
                            ...prev,
                            newPassword: e.target.value,
                          }))
                        }
                        className="w-full pr-10 bg-gray-50 border border-gray-300 rounded-lg p-2"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowPasswords((prev) => ({
                            ...prev,
                            new: !prev.new,
                          }))
                        }
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                      >
                        {showPasswords.new ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block mb-2 font-medium text-green-text">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswords.confirm ? "text" : "password"}
                        value={passwordData.confirmPassword}
                        onChange={(e) =>
                          setPasswordData((prev) => ({
                            ...prev,
                            confirmPassword: e.target.value,
                          }))
                        }
                        className="w-full pr-10 bg-gray-50 border border-gray-300 rounded-lg p-2"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowPasswords((prev) => ({
                            ...prev,
                            confirm: !prev.confirm,
                          }))
                        }
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                      >
                        {showPasswords.confirm ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => setShowPasswordForm(false)}
                      className="border border-gray-300 rounded-lg p-2 bg-gray-500 text-white"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handlePasswordChange}
                      disabled={
                        !passwordData.currentPassword ||
                        !passwordData.newPassword ||
                        !passwordData.confirmPassword ||
                        isSaving
                      }
                      className="border border-gray-300 rounded-lg p-2 bg-[#13632c] text-white"
                    >
                      {isSaving ? (
                        <>
                          <LoadingSpinner size="sm" />
                          Updating...
                        </>
                      ) : (
                        "Update Password"
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

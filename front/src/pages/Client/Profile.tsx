import { useState, useRef, useEffect } from "react";
import controller from "@/services/commonRequest";
import endpoints from "@/services/api";
import { enqueueSnackbar } from "notistack";
import { getUserIdFromToken, isTokenExpired } from "@/utils/auth";
import type { User } from "@/types/userType";
import type { RootState } from "@/store/store";
import { useSelector } from "react-redux";
import Navigation from "@/components/Navigation";
import Overview from "@/components/ui/overview";
import Settings from "@/components/ui/settings";
import Privacy from "@/components/ui/privacy";
import Account from "@/components/ui/account";

const Profile = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [imagePreview, setImagePreview] = useState<string>("");
  const [userData, setUserData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [formData, setFormData] = useState<User>({
    fullName: "",
    email: "",
    location: "",
    bio: "",
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const reduxUser = useSelector((state: RootState) => state.user);

  const fetchUserData = async () => {
    try {
      if (isTokenExpired()) {
        localStorage.removeItem("token");
        window.location.href = "/";
        return;
      }
      const userId = getUserIdFromToken();
      if (!userId) {
        localStorage.removeItem("token");
        window.location.href = "/";
        return;
      }
      const response = await controller.getOne(`${endpoints.users}/user`, reduxUser?.id || userId);
      setUserData(response.data);
      setFormData({
        fullName: response.data.fullName || "",
        email: response.data.email || "",
        location: response.data.location || "",
        bio: response.data.bio || "",
      });
    } catch (error: any) {
      enqueueSnackbar("Failed to load user data", {
        variant: "error",
        autoHideDuration: 2000,
        anchorOrigin: { vertical: "bottom", horizontal: "right" },
      });
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    fetchUserData();
  }, []);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      enqueueSnackbar("Please select a valid image file (JPEG, PNG, or GIF)", {
        variant: "error",
        autoHideDuration: 3000,
        anchorOrigin: { vertical: "bottom", horizontal: "right" },
      });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      enqueueSnackbar("Image size must be less than 5MB", {
        variant: "error",
        autoHideDuration: 3000,
        anchorOrigin: { vertical: "bottom", horizontal: "right" },
      });
      return;
    }
    try {
      setIsUploadingImage(true);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
      const uploadFormData = new FormData();
      uploadFormData.append("avatar", file);
      const userId = getUserIdFromToken();
      if (!userId) throw new Error("User ID not found");
      const response = await fetch(
        `${import.meta.env.VITE_SERVER_URL}/auth/me/${userId}/upload-image`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          body: uploadFormData,
        }
      );
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to upload image");
      }
      const result = await response.json();
      setUserData((prev: any) => ({
        ...prev,
        profileImage: {
          url: result.data.url,
          public_id: result.data.public_id,
        },
      }));
      URL.revokeObjectURL(previewUrl);
      setImagePreview("");
      enqueueSnackbar("Profile image updated successfully!", {
        variant: "success",
        autoHideDuration: 3000,
        anchorOrigin: { vertical: "bottom", horizontal: "right" },
      });
    } catch (error: any) {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
        setImagePreview("");
      }
      enqueueSnackbar(
        error.message || "Failed to upload image. Please try again.",
        {
          variant: "error",
          autoHideDuration: 3000,
          anchorOrigin: { vertical: "bottom", horizontal: "right" },
        }
      );
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
    await fetchUserData();
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleDeleteImage = async () => {
    try {
      setIsUploadingImage(true);
      const userId = getUserIdFromToken();
      if (!userId) throw new Error("User ID not found");
      const response = await fetch(
        `${import.meta.env.VITE_SERVER_URL}/auth/me/${userId}/delete-image`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete image");
      }
      await response.json();
      setUserData((prev: any) => ({
        ...prev,
        profileImage: { url: "", public_id: "" },
      }));
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
        setImagePreview("");
      }
      enqueueSnackbar("Profile image removed successfully!", {
        variant: "success",
        autoHideDuration: 3000,
        anchorOrigin: { vertical: "bottom", horizontal: "right" },
      });
    } catch (error: any) {
      enqueueSnackbar(
        error.message || "Failed to remove image. Please try again.",
        {
          variant: "error",
          autoHideDuration: 3000,
          anchorOrigin: { vertical: "bottom", horizontal: "right" },
        }
      );
    } finally {
      setIsUploadingImage(false);
    }
    await fetchUserData();
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-800 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Failed to load user data. Please try refreshing the page.</p>
        </div>
      </div>
    );
  }

  // Stats
  const connections = userData?.connections?.length || 0;
  const activeChats = 23; // Demo
  const joinedDate = userData?.createdAt
    ? new Date(userData.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <div className="min-h-screen bg-white py-10 px-4">
      <div className="max-w-4xl mx-auto px-2">
        {/* Profile Card */}
        <div className="bg-gray-100 rounded-2xl shadow-lg border border-gray-200 p-8 flex flex-col md:flex-row gap-8 mb-8">
          {/* Avatar & Actions */}
          <div className="flex flex-col items-center md:items-start">
            <div className="relative group">
              <img
                src={
                  imagePreview ||
                  (userData?.profileImage?.url && userData.profileImage.url.trim() !== ""
                    ? userData.profileImage.url
                    : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKaiKiPcLJj7ufrj6M2KaPwyCT4lDSFA5oog&s")
                }
                alt="Profile"
                className="w-32 h-32 rounded-full border-4 border-gray-200 object-cover shadow transition-all duration-200 group-hover:scale-105"
              />
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/*"
                className="hidden"
              />
              <button
                className={`mt-4 px-4 py-2 text-base font-semibold rounded-xl transition-all duration-200 flex items-center gap-2 shadow-sm ${
                  isUploadingImage
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-gray-800 text-white hover:bg-gray-700"
                }`}
                onClick={!isUploadingImage ? triggerFileInput : undefined}
                disabled={isUploadingImage}
              >
                {isUploadingImage ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border border-gray-400 border-t-transparent"></div>
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    >
                      <path d="M12 2L12 22M2 12L22 12" />
                    </svg>
                    <span>Change Photo</span>
                  </>
                )}
              </button>
              {userData?.profileImage?.url && !imagePreview && (
                <button
                  className="mt-2 px-4 py-2 text-base font-semibold rounded-xl bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 border border-red-200 transition-all duration-200"
                  onClick={handleDeleteImage}
                  disabled={isUploadingImage}
                >
                  Remove Photo
                </button>
              )}
            </div>
          </div>
          {/* Info & Stats */}
          <div className="flex-1 flex flex-col justify-center">
            <h2 className="text-3xl font-extrabold text-gray-800 mb-2 tracking-tight">
              {userData?.fullName || "User"}
            </h2>
            <p className="text-gray-600 mb-6 leading-relaxed text-lg">
              {formData.bio || "No bio available"}
            </p>
            <div className="flex items-center gap-8 text-gray-500 text-base mb-6">
              <div className="flex items-center gap-2">
                <span>📍</span>
                <span>{formData.location || "Location not set"}</span>
              </div>
              <div className="flex items-center gap-2">
                <span>📅</span>
                <span>Joined {joinedDate}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6 mt-4">
              <div className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col items-center justify-center shadow">
                <span className="text-2xl font-bold text-gray-800">{connections}</span>
                <span className="text-sm text-gray-500">Connections</span>
              </div>
              <div className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col items-center justify-center shadow">
                <span className="text-2xl font-bold text-gray-800">{activeChats}</span>
                <span className="text-sm text-gray-500">Active Chats</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-8">
          <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
          {activeTab === "overview" && (
            <div className="rounded-2xl p-6 mt-4 ">
              <Overview
                formData={formData}
                setFormData={setFormData}
                userData={userData}
                setUserData={setUserData}
                handleInputChange={handleInputChange}
              />
            </div>
          )}
          {activeTab === "settings" && (
            <div className="rounded-2xl p-6 mt-4 ">
              <Settings
                formData={formData}
                setFormData={setFormData}
                userData={userData}
                setUserData={setUserData}
                handleInputChange={handleInputChange}
              />
            </div>
          )}
          {activeTab === "privacy" && (
            <div className="rounded-2xl p-6 mt-4 ">
              <Privacy
                userData={userData}
                setUserData={setUserData}
                formData={formData}
                handleInputChange={handleInputChange}
                setFormData={setFormData}
              />
            </div>
          )}
          {activeTab === "account" && (
            <div className="rounded-2xl p-6 mt-4 ">
              <Account
                userData={userData}
                formData={formData}
                handleInputChange={handleInputChange}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
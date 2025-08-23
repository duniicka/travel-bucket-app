import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiUpload } from "react-icons/fi";
import { FaUsers } from "react-icons/fa";
import { HiArrowLeft } from "react-icons/hi";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { enqueueSnackbar } from "notistack";
const CreateList = () => {
  const navigate = useNavigate();
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [collaborators, setCollaborators] = useState("");
  const [loading, setLoading] = useState(false);
  const isFormValid = title.trim().length > 0;

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
  try {
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", desc);
    formData.append("tags", JSON.stringify(tags));
    formData.append("isPublic", (!isPrivate).toString());
    formData.append("collaborators", JSON.stringify(collaborators.split(",").map(email => email.trim())));
    if (coverImage) formData.append("coverImage", coverImage);

    await axios.post(`${import.meta.env.VITE_SERVER_URL}/lists`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data"
      }
    });
    enqueueSnackbar("List created successfully!", { variant: "success" });
    navigate("/dashboard");
  } catch (err) {
    enqueueSnackbar("Failed to create list.", { variant: "error" });
  } finally {
    setLoading(false);
  }
};

  const handleTagAdd = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCoverImage(e.target.files[0]);
    }
  };


  return (
    <div className="min-h-screen bg-[#f7f8fa] px-0 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="flex items-center gap-3 mb-8">
          <button
            className="group flex items-center gap-2 px-4 py-2 rounded-xl bg-white shadow hover:bg-[#2563eb]/10 transition border border-gray-200"
            onClick={() => navigate("/dashboard")}
          >
            <HiArrowLeft className="text-[#2563eb] group-hover:-translate-x-1 transition" size={22} />
            <span className="font-semibold text-gray-700 group-hover:text-[#2563eb] transition">Back to Dashboard</span>
          </button>
          <span className="ml-2 text-xs text-gray-400 font-medium tracking-wide bg-[#2563eb]/10 px-2 py-1 rounded-full select-none">
            Plan your next adventure
          </span>
        </div>

        <h1 className="text-3xl font-extrabold text-gray-800 mb-2 tracking-tight">
          Create New Travel List
        </h1>
        <p className="text-gray-500 mb-8 text-lg">Start planning your next adventure</p>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 space-y-8">
          {/* List Details */}
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">List Details</h2>
            <p className="text-gray-500 mb-4">Give your travel list a name and description to get started</p>
            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">Cover Image</label>
              <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center bg-gray-50">
                <FiUpload className="text-3xl text-gray-400 mb-2" />
                <span className="text-gray-500 mb-2">Upload a cover image</span>
                <span className="text-xs text-gray-400 mb-2">PNG, JPG up to 10MB</span>
                <input
                  type="file"
                  accept="image/png, image/jpeg"
                  className="hidden"
                  id="cover-image"
                  onChange={handleImageChange}
                />
                <label htmlFor="cover-image" className="bg-gray-800 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-gray-700 transition">
                  Choose File
                </label>
                {coverImage && <span className="mt-2 text-sm text-[#2563eb]">{coverImage.name}</span>}
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-gray-700 font-semibold mb-2">List Title *</label>
              <input
                type="text"
                required
                placeholder="e.g., European Adventure 2024"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#2563eb] bg-white text-gray-800"
              />
            </div>
            <div className="mb-4">
              <label className="block text-gray-700 font-semibold mb-2">Description</label>
              <textarea
                placeholder="Describe your travel plans and what makes this trip special..."
                value={desc}
                onChange={e => setDesc(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#2563eb] bg-white text-gray-800 resize-none"
                rows={3}
              />
            </div>
            <div className="mb-4">
              <label className="block text-gray-700 font-semibold mb-2">Tags</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add a tag (e.g., adventure, culture, food)"
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  className="flex-1 px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#2563eb] bg-white text-gray-800"
                />
                <Button type="button" className="bg-[#2563eb] text-white px-4 py-2 rounded-xl font-semibold hover:bg-blue-700" onClick={handleTagAdd}>
                  Add
                </Button>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {tags.map((tag, i) => (
                  <span key={i} className="bg-[#2563eb]/10 text-[#2563eb] px-3 py-1 rounded-full text-xs font-semibold">{tag}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Privacy Settings */}
          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-2">Privacy Settings</h2>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={() => setIsPrivate(!isPrivate)}
                  className="accent-[#2563eb] w-5 h-5"
                />
                <span className="font-semibold text-gray-700">Private List</span>
              </label>
              <span className="text-gray-400 text-sm">Only you and invited collaborators can view this list</span>
            </div>
          </div>

          {/* Collaboration */}
          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-2 flex items-center gap-2">
              <FaUsers className="text-[#a78bfa]" /> Invite Collaborators
            </h2>
            <p className="text-gray-500 mb-2">Add friends to help plan and contribute to this list</p>
            <input
              type="text"
              placeholder="Enter email addresses (comma separated)"
              value={collaborators}
              onChange={e => setCollaborators(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#2563eb] bg-white text-gray-800"
            />
            <span className="text-xs text-gray-400 mt-2 block">You can invite more people after creating the list</span>
          </div>

          {/* Actions */}
          <div className="flex gap-4 mt-8">
            <Button
              type="button"
              className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-200"
              onClick={() => navigate("/dashboard")}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-[#2563eb] to-[#a78bfa] text-white py-3 rounded-xl font-semibold shadow hover:opacity-90 transition flex items-center justify-center"
              disabled={loading || !isFormValid}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                  Creating...
                </span>
              ) : (
                "Create List"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateList;
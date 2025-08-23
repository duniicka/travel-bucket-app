import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Globe, Lock, Pencil, Save, X, Users, MapPin, CheckCircle, BookText, Plus, Settings, Trash } from "lucide-react";

const ListDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [list, setList] = useState<any>(null);
  const [editMode, setEditMode] = useState(false);

  // Delete modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Edit fields
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [isPublic, setIsPublic] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchList = async () => {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${import.meta.env.VITE_SERVER_URL}/lists/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setList(response.data.data);
    };
    fetchList();
  }, [id]);

  useEffect(() => {
    if (list) {
      setTitle(list.title);
      setDesc(list.description);
      setTags(list.tags || []);
      setIsPublic(list.isPublic);
    }
  }, [list]);

  const handleSave = async () => {
    const token = localStorage.getItem("token");
    await axios.put(`${import.meta.env.VITE_SERVER_URL}/lists/${id}`, {
      title,
      description: desc,
      tags,
      isPublic,
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setEditMode(false);
    const response = await axios.get(`${import.meta.env.VITE_SERVER_URL}/lists/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setList(response.data.data);
  };

  // Delete handler
  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${import.meta.env.VITE_SERVER_URL}/lists/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDeleteLoading(false);
      setShowDeleteModal(false);
      navigate("/dashboard");
    } catch (err) {
      setDeleteLoading(false);
    }
  };

  if (!list) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-pulse text-gray-400 text-xl">Loading...</div>
    </div>
  );

  // Stats
  const destinations = list.destinations || [];
  const completed = destinations.filter((d: any) => d.status === "completed").length;
  const members = Array.isArray(list.collaborators) ? list.collaborators.length + 1 : 1;
  const journalEntries = destinations.reduce((sum: number, d: any) => sum + (d.journalEntries?.length || 0), 0);

  return (
    <div className="min-h-screen bg-white px-0 py-8">
      <div className="max-w-6xl mx-auto px-6">
        <Button variant="ghost" onClick={() => navigate("/dashboard")} className="mb-4 flex items-center gap-2 text-gray-700">
          <span className="font-semibold text-gray-700 group-hover:text-gray-900 transition">Back to Dashboard</span>
        </Button>

        {/* Cover Section */}
        <div className="relative rounded-2xl shadow-lg mb-8 min-h-[260px] overflow-hidden">
          {list.coverImage && list.coverImage !== "" ? (
            <img
              src={list.coverImage}
              alt="cover"
              className="object-cover w-full h-full absolute inset-0 rounded-2xl blur-[2px] scale-105"
              style={{ zIndex: 0 }}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-white/80 via-white/60 to-transparent z-10" />
          <div className="relative z-20 p-8 flex flex-col gap-2">
            {editMode ? (
              <>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="text-3xl font-extrabold text-gray-800 bg-white rounded-xl px-3 py-2 mb-2 border border-gray-300 focus:outline-none"
                />
                <textarea
                  value={desc}
                  onChange={e => setDesc(e.target.value)}
                  className="text-lg text-gray-600 bg-white rounded-xl px-3 py-2 border border-gray-300 focus:outline-none"
                />
                <div className="flex flex-wrap gap-2 mt-2">
                  {tags.map((tag, i) => (
                    <span key={i} className="px-3 py-1 bg-white/70 rounded-full text-xs text-gray-700 font-medium border">
                      #{tag}
                      <button
                        className="ml-2 text-red-500"
                        onClick={() => setTags(tags.filter((_, idx) => idx !== i))}
                        type="button"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    placeholder="Add tag"
                    className="px-2 py-1 border rounded text-xs"
                    onKeyDown={e => {
                      if (e.key === "Enter" && e.currentTarget.value.trim()) {
                        setTags([...tags, e.currentTarget.value.trim()]);
                        e.currentTarget.value = "";
                      }
                    }}
                  />
                </div>
                <div className="flex gap-2 mt-4">
                  <Button onClick={handleSave} className="bg-gray-800 text-white flex items-center gap-2">
                    <Save className="w-4 h-4" /> Save
                  </Button>
                  <Button variant="outline" onClick={() => setEditMode(false)} className="flex items-center gap-2">
                    <X className="w-4 h-4" /> Cancel
                  </Button>
                </div>
                <div className="flex items-center gap-2 mt-4">
                  <label className="text-sm font-medium text-gray-700">Visibility:</label>
                  <select
                    value={isPublic ? "public" : "private"}
                    onChange={e => setIsPublic(e.target.value === "public")}
                    className="px-2 py-1 rounded border border-gray-300 bg-white text-gray-700"
                  >
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                  </select>
                </div>
              </>
            ) : (
              <>
                <h1 className="text-4xl font-extrabold text-gray-800 drop-shadow">{list.title}</h1>
                <p className="text-lg text-gray-600">{list.description}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {Array.isArray(list.tags) && list.tags.length > 0 && list.tags[0] !== '[]' ? (
                    list.tags.map((tag: string, i: number) => (
                      <span key={i} className="px-3 py-1 bg-white/70 rounded-full text-xs text-gray-700 font-medium border">#{tag}</span>
                    ))
                  ) : (
                    <span className="text-xs text-gray-400">No tags</span>
                  )}
                </div>
                <Button variant="outline" onClick={() => setEditMode(true)} className="mt-4 flex items-center gap-2">
                  <Pencil className="w-4 h-4" /> Edit
                </Button>
              </>
            )}
            <div className="flex gap-3 mt-4">
              <Button variant="outline" className="flex items-center gap-2 text-gray-700 bg-white/80 hover:bg-gray-100">
                <BookText className="w-4 h-4" /> Journal
              </Button>
              <Button variant="outline" className="flex items-center gap-2 text-gray-700 bg-white/80 hover:bg-gray-100">
                <Users className="w-4 h-4" /> Share
              </Button>
              <Button variant="outline" className="flex items-center gap-2 text-gray-700 bg-white/80 hover:bg-gray-100">
                <Settings className="w-4 h-4" /> Settings
              </Button>
            </div>
            <span className="absolute top-8 right-8 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 bg-blue-100 text-[#2563eb] shadow z-10">
              {list.isPublic ? <Globe className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              {list.isPublic ? "Public" : "Private"}
            </span>
          </div>
        </div>

        {/* Delete Button */}
        <div className="flex justify-end mb-8">
          <Button
            variant="outline"
            className="flex items-center gap-2 text-red-600 border-red-200"
            onClick={() => setShowDeleteModal(true)}
          >
            <Trash className="w-4 h-4" /> Delete
          </Button>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <div className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col items-center justify-center shadow transition hover:scale-[1.03]">
            <MapPin className="w-6 h-6 text-[#2563eb] mb-2" />
            <div className="text-2xl font-bold">{destinations.length}</div>
            <div className="text-sm text-gray-500">Destinations</div>
          </div>
          <div className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col items-center justify-center shadow transition hover:scale-[1.03]">
            <CheckCircle className="w-6 h-6 text-green-600 mb-2" />
            <div className="text-2xl font-bold">{completed}</div>
            <div className="text-sm text-gray-500">Completed</div>
          </div>
          <div className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col items-center justify-center shadow transition hover:scale-[1.03]">
            <Users className="w-6 h-6 text-purple-600 mb-2" />
            <div className="text-2xl font-bold">{members}</div>
            <div className="text-sm text-gray-500">Members</div>
          </div>
          <div className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col items-center justify-center shadow transition hover:scale-[1.03]">
            <BookText className="w-6 h-6 text-orange-600 mb-2" />
            <div className="text-2xl font-bold">{journalEntries}</div>
            <div className="text-sm text-gray-500">Journal Entries</div>
          </div>
        </div>

        {/* Team Members */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
          <div className="text-xl font-bold mb-4">Team Members</div>
          <div className="flex flex-wrap gap-6 items-center">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold">👤</div>
              <div className="text-sm font-semibold mt-2">Owner</div>
            </div>
            {Array.isArray(list.collaborators) && list.collaborators.map((c: any, i: number) => (
              <div key={i} className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold">👤</div>
                <div className="text-sm font-semibold mt-2">{c.email || "Member"}</div>
              </div>
            ))}
            <Button variant="outline" className="ml-4 flex items-center gap-2 text-black border border-gray-300">
              <Plus className="w-4 h-4" /> Invite
            </Button>
          </div>
        </div>

        {/* Destinations Section */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="text-xl font-bold">Destinations</div>
            <Button variant="outline" className="flex items-center gap-2 text-black border border-gray-300">
              <Plus className="w-4 h-4" /> Add Destination
            </Button>
          </div>
          <div className="flex flex-col gap-6">
            {destinations.length === 0 ? (
              <div className="text-gray-400 text-center py-8">No destinations added yet.</div>
            ) : (
              destinations.map((d: any, i: number) => (
                <div key={i} className="bg-gray-50 rounded-xl p-6 flex flex-col md:flex-row gap-6 items-center border border-gray-200 shadow transition hover:scale-[1.02]">
                  <div className="w-32 h-32 rounded-xl bg-gray-200 flex items-center justify-center text-gray-400 text-3xl">
                    <MapPin className="w-10 h-10" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <div className="text-lg font-bold">{d.name}</div>
                      {d.status === "completed" && (
                        <span className="ml-2 px-2 py-0.5 rounded bg-green-100 text-green-700 text-xs flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" /> Completed
                        </span>
                      )}
                    </div>
                    <div className="text-gray-500">{d.country}</div>
                    <div className="mt-2 text-sm text-gray-700">{d.description}</div>
                    <div className="mt-2 flex gap-4 text-xs text-gray-500">
                      <span>Planned: {d.plannedDate}</span>
                      <span>Visited: {d.visitedDate}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 items-end">
                    <Button variant="ghost" size="icon"><Pencil className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="icon"><X className="w-4 h-4" /></Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Delete Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-sm border border-gray-200">
              <div className="flex flex-col items-center gap-4">
                <Trash className="w-10 h-10 text-red-500" />
                <div className="text-lg font-semibold text-gray-800 text-center">Are you sure you want to delete this list?</div>
                <div className="text-sm text-gray-500 text-center">This action cannot be undone.</div>
                <div className="flex gap-4 mt-4">
                  <Button
                    onClick={handleDelete}
                    disabled={deleteLoading}
                    className={`bg-red-600 text-white flex items-center gap-2 ${deleteLoading ? "opacity-70 cursor-not-allowed" : ""}`}
                  >
                    {deleteLoading ? (
                      <span className="animate-spin mr-2 w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
                    ) : (
                      <Trash className="w-4 h-4" />
                    )}
                    Yes
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowDeleteModal(false)}
                    disabled={deleteLoading}
                    className="flex items-center gap-2"
                  >
                    <X className="w-4 h-4" /> No
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default ListDetail;
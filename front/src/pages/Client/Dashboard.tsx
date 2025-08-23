import { Plus, Filter, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DashboardCard from "@/components/DashboardCard";
import TravelListCard from "@/components/TravelListCard";
import { IoLocationOutline } from "react-icons/io5";
import { FaRegStar } from "react-icons/fa";
import { LuUsers } from "react-icons/lu";
import { CiCalendar } from "react-icons/ci";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import axios from "axios";

export default function Dashboard() {
  const [allLists, setAllLists] = useState<any[]>([]);
  const user = useSelector((state: any) => state.user);
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchLists = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }
      try {
        const response = await axios.get(`${import.meta.env.VITE_SERVER_URL}/lists`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAllLists(Array.isArray(response.data.data) ? response.data.data : []);
      } catch (err) {
        setAllLists([]);
      }
    };
    if (user && user.id) {
      fetchLists();
    }
  }, [user, navigate]);

  const stats = [
    {
      icon: <IoLocationOutline />,
      label: "Total Destinations",
      value: allLists.reduce((total: number, list: any) => total + (list.destinations?.length || 0), 0),
      color: "#2563eb"
    },
    {
      icon: <FaRegStar />,
      label: "Completed",
      value: allLists.reduce((total: number, list: any) => total + (list.destinations?.filter((dest: any) => dest.status === 'completed').length || 0), 0),
      color: "#1e40af"
    },
    {
      icon: <LuUsers />,
      label: "Collaborators",
      value: allLists.reduce((total: number, list: any) => total + (list.collaborators?.length || 0), 0),
      color: "#0ea5e9"
    },
    {
      icon: <CiCalendar />,
      label: "Lists This Year",
      value: allLists.filter((list: any) => new Date(list.createdAt).getFullYear() === new Date().getFullYear()).length,
      color: "#2563eb"
    },
  ];

  const travelListsMe = allLists.filter((list: any) => {
    if (!list.owner) return false;
    if (typeof list.owner === "object" && list.owner._id) {
      return String(list.owner._id) === String(user.id);
    }
    return String(list.owner) === String(user.id);
  });

  const travelListsShared = allLists.filter((list: any) =>
    list.collaborators?.some((collab: any) => {
      if (typeof collab === "object" && collab._id) {
        return String(collab._id) === String(user.id);
      }
      return String(collab) === String(user.id);
    }) && (
      typeof list.owner === "object"
        ? String(list.owner._id) !== String(user.id)
        : String(list.owner) !== String(user.id)
    )
  );

  const formatList = (list: any) => ({
    _id: list._id || list.id,
    title: list.title || "Untitled List",
    desc: list.description || "No description available",
    completed: list.destinations?.filter((dest: any) => dest.status === 'completed').length || 0,
    total: list.destinations?.length || 0,
    tags: list.tags || [],
    visibility: list.isPublic ? "Public" as const : "Private" as const,
    created: new Date(list.createdAt).toLocaleDateString() || "Unknown",
    collaborators: list.collaborators?.length || 0,
    isNew: false,
    coverImage: list.coverImage,
  });

  const filteredListsMe = travelListsMe
    .filter((list: any) =>
      list.title?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .map(formatList);

  const filteredListsShared = travelListsShared
    .filter((list: any) =>
      list.title?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .map(formatList);

  return (
    <div className="min-h-screen bg-white px-0 py-8">
      <div className="max-w-6xl mx-auto px-6">
        {/* Dashboard Greeting */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-extrabold text-gray-800 tracking-tight">
              Welcome, <span className="text-[#2563eb]">{user.fullName}</span>!
            </h1>
            <p className="text-gray-500 mt-2 text-lg">Plan your next adventure with Trevo 🚀</p>
          </div>
          <Link to={"/create/list"}>
            <Button className="flex items-center space-x-2 bg-gray-800 text-white px-5 py-3 rounded-xl shadow-md hover:bg-gray-700 transition">
              <Plus className="w-5 h-5" /> <span>Create List</span>
            </Button>
          </Link>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, i) => (
            <div key={i} className="rounded-xl shadow bg-gray-50 border border-gray-200 p-6 flex flex-col items-center justify-center hover:shadow-lg transition">
              <DashboardCard
                icon={stat.icon}
                label={stat.label}
                value={stat.value}
                color={stat.color}
              />
            </div>
          ))}
        </div>

        {/* Search input only */}
        <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 w-full md:w-80 shadow-sm mb-8">
          <Search className="text-gray-500 w-5 h-5" />
          <input
            type="text"
            placeholder="Search lists by name..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="ml-2 flex-1 outline-none text-gray-800 placeholder-gray-400 bg-transparent"
          />
        </div>

        {/* Tabs Section */}
        <Tabs defaultValue="mine" className="space-y-6">
          <TabsList className="bg-gray-50 rounded-xl p-1 flex space-x-2 w-fit border border-gray-200">
            <TabsTrigger value="mine" className="rounded-lg px-4 py-2 hover:bg-gray-100 text-gray-800 font-semibold">
              My Lists ({filteredListsMe.length})
            </TabsTrigger>
            <TabsTrigger value="shared" className="rounded-lg px-4 py-2 hover:bg-gray-100 text-gray-600 font-semibold">
              Shared with Me ({filteredListsShared.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="mine">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredListsMe.length ? (
                filteredListsMe.map((list: any, i: number) => (
                  <div key={i} onClick={() => navigate(`/lists/${list._id}`)} className="cursor-pointer">
                    <TravelListCard {...list} className="rounded-xl shadow bg-white border border-gray-200 hover:shadow-lg transition" />
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-12 text-gray-500">
                  <p>You don't have any lists yet.</p>
                  <Link to="/create/list">
                    <Button className="mt-4 bg-gray-800 hover:bg-gray-700 text-white px-6 py-3 rounded-xl shadow">
                      <Plus className="w-5 h-5 mr-2" /> Create First List
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="shared">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredListsShared.length ? (
                filteredListsShared.map((list: any, i: number) => (
                  <TravelListCard key={i} {...list} className="rounded-xl shadow bg-white border border-gray-200 hover:shadow-lg transition" />
                ))
              ) : (
                <div className="col-span-full text-center py-12 text-gray-500">
                  <p>No lists shared with you yet.</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
import TravelListCard from "@/components/TravelListCard"
import { Button } from "@/components/ui/button"
import { TabsContent } from "@/components/ui/tabs"
import { Tabs } from "@radix-ui/react-tabs"
import { Plus } from "lucide-react"
import { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { Link, Navigate, useNavigate } from "react-router-dom"
import axios from "axios";

const Lists = () => {
  const [allLists, setAllLists] = useState<any[]>([]);
  const user = useSelector((state: any) => state.user);
  const navigate = useNavigate();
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
  const travelListsMe = allLists.filter((list: any) => {
    if (!list.owner) return false;
    console.log(list._id);

    if (typeof list.owner === "object" && list.owner._id) {
      return String(list.owner._id) === String(user.id);
    }
    return String(list.owner) === String(user.id);
  });

  const formattedListsMe = travelListsMe.map(formatList);

  return (
    <div className="min-h-screen bg-white px-0 py-8">
      <div className="max-w-6xl mx-auto px-6">
        <Tabs defaultValue="mine">
          <TabsContent value="mine">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {formattedListsMe.length ? (
                formattedListsMe.map((list: any, i: number) => (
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
        </Tabs>
      </div>

    </div>
  )
}

export default Lists

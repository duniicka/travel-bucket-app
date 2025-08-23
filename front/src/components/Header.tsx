import { Button } from "@/components/ui/button";
import { Bell, LogOut, Plus, Settings, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Link, NavLink } from "react-router-dom";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { DropdownMenuSeparator } from "@radix-ui/react-dropdown-menu";
import { useSelector } from "react-redux";

export default function Header() {
  const user = useSelector((state: any) => state.user);
  const notifications = [
    { title: "New collaborator joined", message: 'Sarah joined "European Adventure 2024"', time: "2 hours ago" },
    { title: "Trip reminder", message: "Barcelona trip is in 5 days!", time: "1 day ago" },
    { title: "Flight deal alert", message: "New deal for Tokyo flights!", time: "3 days ago" },
    { title: "Packing list shared", message: "Anna shared 'Iceland Essentials'", time: "5 days ago" },
    { title: "New comment", message: "Mike commented on your trip", time: "6 days ago" },
  ];

  return (
    <header className="flex flex-col md:flex-row items-center justify-between px-8 py-4 bg-white border-b border-gray-200 shadow-sm">
      {/* Logo + Navigation */}
      <div className="flex items-center justify-between w-full md:w-auto space-x-10">
        <div className="flex items-center space-x-3">
          <img src="/src/assets/logo.png" alt="Trevo" className="w-10 h-10 rounded-lg shadow-sm" />
          <span className="font-extrabold text-2xl text-gray-800 tracking-tight">
            Tre<span className="text-[#2563eb]">vo</span>
          </span>
        </div>

        <nav className="hidden md:flex items-center space-x-8 text-gray-600 font-medium">
          <NavLink to="/dashboard" className="hover:text-gray-900 transition-colors">Dashboard</NavLink>
          <NavLink to="/lists" className="hover:text-gray-900 transition-colors">My Lists</NavLink>
        </nav>
      </div>

      {/* Actions */}
      <div className="flex flex-col md:flex-row items-center w-full md:w-auto mt-4 md:mt-0 space-y-3 md:space-y-0 md:space-x-5">

        {/* Create Button */}
        <Link to="/create/list">
          <Button className="flex items-center space-x-2 bg-gray-800 text-white px-5 py-2 rounded-xl shadow-md hover:bg-gray-700 transition">
            <Plus className="w-4 h-4" /> <span>Create</span>
          </Button>
        </Link>

        {/* Notifications */}
        <div className="relative">
          <DropdownMenu>
            <DropdownMenuTrigger className="relative flex items-center justify-center p-2 rounded-full hover:bg-gray-100 transition-colors">
              <Bell className="w-5 h-5 text-gray-600" />
              <Badge className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full shadow">
                {notifications.length}
              </Badge>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="w-80 rounded-xl border border-gray-200 bg-white shadow-lg p-0" align="end" sideOffset={10}>
              <DropdownMenuLabel className="px-4 py-3 border-b border-gray-100 font-semibold text-gray-800">
                Notifications
              </DropdownMenuLabel>

              <div className="max-h-72 overflow-y-auto">
                {notifications.map((note, i) => (
                  <div
                    key={i}
                    className="px-4 py-3 border-b last:border-none hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <div className="font-semibold text-sm text-gray-800">{note.title}</div>
                    <div className="text-sm text-gray-600">{note.message}</div>
                    <div className="text-xs text-gray-400 mt-1">{note.time}</div>
                  </div>
                ))}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Profile */}
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center space-x-2 focus:outline-none">
            <img
              src={user?.profileImage?.url || "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKaiKiPcLJj7ufrj6M2KaPwyCT4lDSFA5oog&s"}
              alt={user?.fullName || "User"}
              className="w-9 h-9 rounded-full border border-gray-200 shadow-sm object-cover"
            />
          </DropdownMenuTrigger>

          <DropdownMenuContent className="w-64 rounded-xl border border-gray-200 bg-white shadow-lg p-0" align="end" sideOffset={10}>
            <div className="px-4 py-3 bg-gray-50 rounded-t-xl">
              <div className="text-sm font-semibold text-gray-800">{user?.fullName || "Guest User"}</div>
              <div className="text-sm text-gray-600">{user?.email || "guest@trevo.app"}</div>
            </div>

            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/profile" className="w-full px-4 py-2 flex items-center space-x-2 hover:bg-gray-50 rounded-md">
                <User /> Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/settings" className="w-full px-4 py-2 flex items-center space-x-2 hover:bg-gray-50 rounded-md">
                <Settings /> Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/" className="w-full px-4 py-2 flex items-center space-x-2 hover:bg-gray-50 rounded-md">
                <LogOut /> Logout
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

import { User } from "../types";
import { Link } from "react-router-dom";
import { LogOut, BrainCircuit, User as UserIcon } from "lucide-react";

interface NavbarProps {
  user: User;
  onLogout: () => void;
}

export default function Navbar({ user, onLogout }: NavbarProps) {
  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-indigo-600">
          <BrainCircuit className="w-8 h-8" />
          <span className="hidden sm:inline">SkillEvolution</span>
        </Link>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-slate-600">
            <UserIcon className="w-4 h-4" />
            <div className="flex flex-col items-start">
              <span className="text-sm font-bold leading-none">{user.name}</span>
              {user.district && (
                <span className="text-[10px] text-slate-400 font-medium">{user.district}</span>
              )}
            </div>
            <span className="text-[10px] uppercase tracking-wider bg-slate-100 px-2 py-0.5 rounded font-bold ml-2">
              {user.role}
            </span>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-red-600 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
}

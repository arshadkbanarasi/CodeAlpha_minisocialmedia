import { useAuth } from '../contexts/AuthContext';
import { User, LogOut, Users } from 'lucide-react';

type NavbarProps = {
  onProfileClick: () => void;
  onFeedClick: () => void;
};

export const Navbar = ({ onProfileClick, onFeedClick }: NavbarProps) => {
  const { profile, signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <button
            onClick={onFeedClick}
            className="flex items-center gap-2 text-2xl font-bold text-blue-600 hover:text-blue-700 transition-colors"
          >
            <Users className="w-8 h-8" />
            SocialHub
          </button>

          <div className="flex items-center gap-4">
            <button
              onClick={onProfileClick}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <User className="w-5 h-5" />
              <span className="font-medium">@{profile?.username}</span>
            </button>

            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

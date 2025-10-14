import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Auth } from './components/Auth';
import { Feed } from './components/Feed';
import { UserProfile } from './components/UserProfile';
import { Navbar } from './components/Navbar';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentView, setCurrentView] = useState<'feed' | 'profile' | 'user-profile'>('feed');
  const [selectedUserId, setSelectedUserId] = useState<string | undefined>();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  const handleUserClick = (userId: string) => {
    setSelectedUserId(userId);
    if (userId === user.id) {
      setCurrentView('profile');
    } else {
      setCurrentView('user-profile');
    }
  };

  const handleProfileClick = () => {
    setSelectedUserId(user.id);
    setCurrentView('profile');
  };

  const handleFeedClick = () => {
    setCurrentView('feed');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50">
      <Navbar onProfileClick={handleProfileClick} onFeedClick={handleFeedClick} />
      <div className="container mx-auto px-4 py-8">
        {currentView === 'feed' && <Feed onUserClick={handleUserClick} />}
        {currentView === 'profile' && <UserProfile onClose={handleFeedClick} />}
        {currentView === 'user-profile' && selectedUserId && (
          <UserProfile userId={selectedUserId} onClose={handleFeedClick} />
        )}
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;

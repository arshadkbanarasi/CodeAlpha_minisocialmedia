import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Post } from '../lib/supabase';
import { CreatePost } from './CreatePost';
import { PostCard } from './PostCard';
import { Home, TrendingUp } from 'lucide-react';

type FeedProps = {
  onUserClick: (userId: string) => void;
};

export const Feed = ({ onUserClick }: FeedProps) => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedType, setFeedType] = useState<'following' | 'all'>('following');

  useEffect(() => {
    loadPosts();
  }, [feedType]);

  const loadPosts = async () => {
    if (!user) return;

    setLoading(true);
    try {
      let query = supabase
        .from('posts')
        .select(`
          *,
          profiles(*),
          likes(id, user_id),
          comments(id)
        `)
        .order('created_at', { ascending: false });

      if (feedType === 'following') {
        const { data: follows } = await supabase
          .from('follows')
          .select('following_id')
          .eq('follower_id', user.id);

        const followingIds = follows?.map((f) => f.following_id) || [];
        followingIds.push(user.id);

        if (followingIds.length > 0) {
          query = query.in('user_id', followingIds);
        }
      }

      const { data, error } = await query;

      if (error) throw error;
      setPosts(data || []);
    } catch (error) {
      console.error('Error loading posts:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setFeedType('following')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
            feedType === 'following'
              ? 'bg-blue-600 text-white shadow-lg'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          <Home className="w-5 h-5" />
          Following
        </button>
        <button
          onClick={() => setFeedType('all')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
            feedType === 'all'
              ? 'bg-blue-600 text-white shadow-lg'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          <TrendingUp className="w-5 h-5" />
          Explore
        </button>
      </div>

      <CreatePost onPostCreated={loadPosts} />

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : posts.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <p className="text-gray-500 text-lg mb-2">No posts yet</p>
          <p className="text-gray-400">
            {feedType === 'following'
              ? 'Follow some users to see their posts here'
              : 'Be the first to post!'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} onUpdate={loadPosts} onUserClick={onUserClick} />
          ))}
        </div>
      )}
    </div>
  );
};

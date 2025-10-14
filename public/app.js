const SUPABASE_URL = 'https://vuiwuhbwhuwjyivmahta.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ1aXd1aGJ3aHV3anlpdm1haHRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAzNDEwODQsImV4cCI6MjA3NTkxNzA4NH0.DLaqVgq7W9PmQNTDF95uXWvxQiuxW5ARmtEL7nKtYnk';

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let currentUser = null;
let currentProfile = null;
let isSignUpMode = false;
let currentView = 'feed';
let selectedUserId = null;
let feedType = 'following';

const elements = {
    loadingScreen: document.getElementById('loading-screen'),
    authScreen: document.getElementById('auth-screen'),
    mainApp: document.getElementById('main-app'),
    authForm: document.getElementById('auth-form'),
    authTitle: document.getElementById('auth-title'),
    authSubtitle: document.getElementById('auth-subtitle'),
    authSubmit: document.getElementById('auth-submit'),
    usernameField: document.getElementById('username-field'),
    toggleAuth: document.getElementById('toggle-auth'),
    errorMessage: document.getElementById('error-message'),
    navUsername: document.getElementById('nav-username'),
    signoutBtn: document.getElementById('signout-btn'),
    profileBtn: document.getElementById('profile-btn'),
    logoBtn: document.getElementById('logo-btn'),
    feedView: document.getElementById('feed-view'),
    profileView: document.getElementById('profile-view'),
    followingTab: document.getElementById('following-tab'),
    exploreTab: document.getElementById('explore-tab'),
    createPostForm: document.getElementById('create-post-form'),
    postContent: document.getElementById('post-content'),
    postActions: document.getElementById('post-actions'),
    cancelPost: document.getElementById('cancel-post'),
    postsContainer: document.getElementById('posts-container'),
    backToFeed: document.getElementById('back-to-feed'),
    profileUsername: document.getElementById('profile-username'),
    profileFullname: document.getElementById('profile-fullname'),
    profileBioDisplay: document.getElementById('profile-bio-display'),
    profileBioEdit: document.getElementById('profile-bio-edit'),
    editProfileBtn: document.getElementById('edit-profile-btn'),
    saveProfileBtn: document.getElementById('save-profile-btn'),
    cancelEditBtn: document.getElementById('cancel-edit-btn'),
    followBtn: document.getElementById('follow-btn'),
    profilePostCount: document.getElementById('profile-post-count'),
    profileFollowerCount: document.getElementById('profile-follower-count'),
    profileFollowingCount: document.getElementById('profile-following-count'),
    profilePostsContainer: document.getElementById('profile-posts-container')
};

async function init() {
    try {
        const { data: { session } } = await supabase.auth.getSession();

        if (session?.user) {
            currentUser = session.user;
            await loadProfile(session.user.id);
            showMainApp();
        } else {
            showAuthScreen();
        }
    } catch (error) {
        console.error('Initialization error:', error);
        showAuthScreen();
    }
}

supabase.auth.onAuthStateChange((event, session) => {
    if (session?.user) {
        currentUser = session.user;
        loadProfile(session.user.id).then(() => {
            if (event === 'SIGNED_IN') {
                showMainApp();
            }
        });
    } else {
        currentUser = null;
        currentProfile = null;
        showAuthScreen();
    }
});

async function loadProfile(userId) {
    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .maybeSingle();

        if (error) throw error;
        if (data) {
            currentProfile = data;
            if (elements.navUsername) {
                elements.navUsername.textContent = `@${data.username}`;
            }
        }
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

function showAuthScreen() {
    elements.loadingScreen.classList.add('hidden');
    elements.mainApp.classList.add('hidden');
    elements.authScreen.classList.remove('hidden');
}

function showMainApp() {
    elements.loadingScreen.classList.add('hidden');
    elements.authScreen.classList.add('hidden');
    elements.mainApp.classList.remove('hidden');
    showFeed();
}

elements.toggleAuth.addEventListener('click', () => {
    isSignUpMode = !isSignUpMode;

    if (isSignUpMode) {
        elements.authTitle.textContent = 'Create Account';
        elements.authSubtitle.textContent = 'Join our community today';
        elements.authSubmit.textContent = 'Sign Up';
        elements.usernameField.classList.remove('hidden');
        elements.toggleAuth.textContent = 'Already have an account? Sign in';
    } else {
        elements.authTitle.textContent = 'Welcome Back';
        elements.authSubtitle.textContent = 'Sign in to continue';
        elements.authSubmit.textContent = 'Sign In';
        elements.usernameField.classList.add('hidden');
        elements.toggleAuth.textContent = "Don't have an account? Sign up";
    }

    elements.errorMessage.classList.add('hidden');
});

elements.authForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const username = document.getElementById('username').value;

    elements.errorMessage.classList.add('hidden');
    elements.authSubmit.disabled = true;
    elements.authSubmit.textContent = 'Loading...';

    try {
        if (isSignUpMode) {
            if (!username.trim()) {
                throw new Error('Username is required');
            }

            const { data, error } = await supabase.auth.signUp({
                email,
                password
            });

            if (error) throw error;

            if (data.user) {
                const { error: profileError } = await supabase
                    .from('profiles')
                    .insert({
                        id: data.user.id,
                        username: username.trim(),
                        full_name: '',
                        bio: ''
                    });

                if (profileError) throw profileError;
            }
        } else {
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (error) throw error;
        }

        document.getElementById('email').value = '';
        document.getElementById('password').value = '';
        document.getElementById('username').value = '';
    } catch (error) {
        elements.errorMessage.textContent = error.message;
        elements.errorMessage.classList.remove('hidden');
        elements.authSubmit.disabled = false;
        elements.authSubmit.textContent = isSignUpMode ? 'Sign Up' : 'Sign In';
    }
});

elements.signoutBtn.addEventListener('click', async () => {
    try {
        await supabase.auth.signOut();
    } catch (error) {
        console.error('Sign out error:', error);
    }
});

elements.profileBtn.addEventListener('click', () => {
    showProfile(currentUser.id);
});

elements.logoBtn.addEventListener('click', () => {
    showFeed();
});

elements.backToFeed.addEventListener('click', () => {
    showFeed();
});

elements.followingTab.addEventListener('click', () => {
    feedType = 'following';
    elements.followingTab.classList.add('active');
    elements.exploreTab.classList.remove('active');
    loadFeed();
});

elements.exploreTab.addEventListener('click', () => {
    feedType = 'all';
    elements.exploreTab.classList.add('active');
    elements.followingTab.classList.remove('active');
    loadFeed();
});

elements.postContent.addEventListener('focus', () => {
    elements.postContent.rows = 4;
    elements.postActions.classList.remove('hidden');
});

elements.cancelPost.addEventListener('click', () => {
    elements.postContent.value = '';
    elements.postContent.rows = 2;
    elements.postActions.classList.add('hidden');
});

elements.createPostForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const content = elements.postContent.value.trim();
    if (!content || !currentUser) return;

    try {
        elements.submitPost = document.getElementById('submit-post');
        elements.submitPost.disabled = true;

        const { error } = await supabase.from('posts').insert({
            user_id: currentUser.id,
            content: content
        });

        if (error) throw error;

        elements.postContent.value = '';
        elements.postContent.rows = 2;
        elements.postActions.classList.add('hidden');

        loadFeed();
    } catch (error) {
        console.error('Error creating post:', error);
    } finally {
        if (elements.submitPost) {
            elements.submitPost.disabled = false;
        }
    }
});

function showFeed() {
    currentView = 'feed';
    selectedUserId = null;
    elements.feedView.classList.remove('hidden');
    elements.profileView.classList.add('hidden');
    loadFeed();
}

async function loadFeed() {
    if (!currentUser) return;

    try {
        let query = supabase
            .from('posts')
            .select(`
                *,
                profiles(*)
            `)
            .order('created_at', { ascending: false });

        if (feedType === 'following') {
            const { data: follows } = await supabase
                .from('follows')
                .select('following_id')
                .eq('follower_id', currentUser.id);

            const followingIds = follows?.map(f => f.following_id) || [];
            followingIds.push(currentUser.id);

            if (followingIds.length > 0) {
                query = query.in('user_id', followingIds);
            }
        }

        const { data: posts, error } = await query;

        if (error) throw error;

        displayPosts(posts || [], elements.postsContainer);
    } catch (error) {
        console.error('Error loading feed:', error);
    }
}

function showProfile(userId) {
    currentView = 'profile';
    selectedUserId = userId;
    elements.feedView.classList.add('hidden');
    elements.profileView.classList.remove('hidden');
    loadProfileView(userId);
}

async function loadProfileView(userId) {
    try {
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .maybeSingle();

        if (profileError) throw profileError;
        if (!profile) return;

        elements.profileUsername.textContent = `@${profile.username}`;
        elements.profileFullname.textContent = profile.full_name || '';
        elements.profileBioDisplay.textContent = profile.bio || '';

        document.getElementById('edit-username').value = profile.username;
        document.getElementById('edit-fullname').value = profile.full_name;
        document.getElementById('edit-bio').value = profile.bio;

        const isOwnProfile = userId === currentUser.id;

        elements.editProfileBtn.classList.toggle('hidden', !isOwnProfile);
        elements.followBtn.classList.toggle('hidden', isOwnProfile);

        if (!isOwnProfile) {
            const { data: follow } = await supabase
                .from('follows')
                .select('id')
                .eq('follower_id', currentUser.id)
                .eq('following_id', userId)
                .maybeSingle();

            const isFollowing = !!follow;
            elements.followBtn.textContent = isFollowing ? 'Following' : 'Follow';
            elements.followBtn.classList.toggle('btn-primary', !isFollowing);
            elements.followBtn.classList.toggle('btn-secondary', isFollowing);

            elements.followBtn.onclick = () => toggleFollow(userId, isFollowing);
        }

        const [postsRes, followersRes, followingRes] = await Promise.all([
            supabase.from('posts').select('*', { count: 'exact' }).eq('user_id', userId),
            supabase.from('follows').select('id', { count: 'exact' }).eq('following_id', userId),
            supabase.from('follows').select('id', { count: 'exact' }).eq('follower_id', userId)
        ]);

        elements.profilePostCount.textContent = postsRes.count || 0;
        elements.profileFollowerCount.textContent = followersRes.count || 0;
        elements.profileFollowingCount.textContent = followingRes.count || 0;

        const { data: posts } = await supabase
            .from('posts')
            .select(`
                *,
                profiles(*)
            `)
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        displayPosts(posts || [], elements.profilePostsContainer);
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

async function toggleFollow(userId, isFollowing) {
    try {
        if (isFollowing) {
            await supabase
                .from('follows')
                .delete()
                .eq('follower_id', currentUser.id)
                .eq('following_id', userId);
        } else {
            await supabase
                .from('follows')
                .insert({ follower_id: currentUser.id, following_id: userId });
        }

        loadProfileView(userId);
    } catch (error) {
        console.error('Error toggling follow:', error);
    }
}

elements.editProfileBtn.addEventListener('click', () => {
    elements.profileBioDisplay.classList.add('hidden');
    elements.profileBioEdit.classList.remove('hidden');
    elements.editProfileBtn.classList.add('hidden');
    elements.saveProfileBtn.classList.remove('hidden');
    elements.cancelEditBtn.classList.remove('hidden');
});

elements.cancelEditBtn.addEventListener('click', () => {
    elements.profileBioDisplay.classList.remove('hidden');
    elements.profileBioEdit.classList.add('hidden');
    elements.editProfileBtn.classList.remove('hidden');
    elements.saveProfileBtn.classList.add('hidden');
    elements.cancelEditBtn.classList.add('hidden');
});

elements.saveProfileBtn.addEventListener('click', async () => {
    try {
        const username = document.getElementById('edit-username').value.trim();
        const full_name = document.getElementById('edit-fullname').value.trim();
        const bio = document.getElementById('edit-bio').value.trim();

        const { error } = await supabase
            .from('profiles')
            .update({ username, full_name, bio })
            .eq('id', currentUser.id);

        if (error) throw error;

        await loadProfile(currentUser.id);

        elements.profileBioDisplay.classList.remove('hidden');
        elements.profileBioEdit.classList.add('hidden');
        elements.editProfileBtn.classList.remove('hidden');
        elements.saveProfileBtn.classList.add('hidden');
        elements.cancelEditBtn.classList.add('hidden');

        loadProfileView(currentUser.id);
    } catch (error) {
        console.error('Error updating profile:', error);
        alert('Error updating profile: ' + error.message);
    }
});

function displayPosts(posts, container) {
    if (posts.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>No posts yet</p>
                <small>${feedType === 'following' ? 'Follow some users to see their posts here' : 'Be the first to post!'}</small>
            </div>
        `;
        return;
    }

    container.innerHTML = posts.map(post => createPostHTML(post)).join('');

    posts.forEach(post => {
        attachPostListeners(post);
    });
}

function createPostHTML(post) {
    return `
        <div class="post-card" data-post-id="${post.id}">
            <div class="post-header">
                <div class="post-author">
                    <div class="post-avatar" data-user-id="${post.user_id}">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                    </div>
                    <div class="post-author-info">
                        <button data-user-id="${post.user_id}">@${post.profiles?.username || 'Unknown'}</button>
                        <div class="post-date">${formatDate(post.created_at)}</div>
                    </div>
                </div>
                ${post.user_id === currentUser.id ? `
                    <button class="post-delete" data-post-id="${post.id}">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                ` : ''}
            </div>
            <p class="post-content">${escapeHtml(post.content)}</p>
            <div class="post-actions-bar">
                <button class="action-btn like-btn" data-post-id="${post.id}">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                    <span class="like-count">0</span>
                </button>
                <button class="action-btn comment-toggle-btn" data-post-id="${post.id}">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                    <span class="comment-count">0</span>
                </button>
            </div>
            <div class="comments-section" data-post-id="${post.id}" style="display: none;">
                <form class="comment-form" data-post-id="${post.id}">
                    <input type="text" class="comment-input" placeholder="Write a comment..." required />
                    <button type="submit" class="btn btn-primary">Post</button>
                </form>
                <div class="comments-list" data-post-id="${post.id}"></div>
            </div>
        </div>
    `;
}

function attachPostListeners(post) {
    const postCard = document.querySelector(`.post-card[data-post-id="${post.id}"]`);
    if (!postCard) return;

    postCard.querySelectorAll('[data-user-id]').forEach(el => {
        el.addEventListener('click', () => {
            const userId = el.getAttribute('data-user-id');
            showProfile(userId);
        });
    });

    const deleteBtn = postCard.querySelector('.post-delete');
    if (deleteBtn) {
        deleteBtn.addEventListener('click', async () => {
            if (!confirm('Are you sure you want to delete this post?')) return;

            try {
                await supabase.from('posts').delete().eq('id', post.id);

                if (currentView === 'feed') {
                    loadFeed();
                } else {
                    loadProfileView(selectedUserId);
                }
            } catch (error) {
                console.error('Error deleting post:', error);
            }
        });
    }

    loadLikes(post.id);

    const likeBtn = postCard.querySelector('.like-btn');
    if (likeBtn) {
        likeBtn.addEventListener('click', () => toggleLike(post.id));
    }

    loadComments(post.id);

    const commentToggle = postCard.querySelector('.comment-toggle-btn');
    const commentsSection = postCard.querySelector(`.comments-section[data-post-id="${post.id}"]`);
    if (commentToggle && commentsSection) {
        commentToggle.addEventListener('click', () => {
            const isHidden = commentsSection.style.display === 'none';
            commentsSection.style.display = isHidden ? 'block' : 'none';
        });
    }

    const commentForm = postCard.querySelector(`.comment-form[data-post-id="${post.id}"]`);
    if (commentForm) {
        commentForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const input = commentForm.querySelector('.comment-input');
            const content = input.value.trim();
            if (!content) return;

            try {
                await supabase.from('comments').insert({
                    post_id: post.id,
                    user_id: currentUser.id,
                    content: content
                });

                input.value = '';
                loadComments(post.id);
            } catch (error) {
                console.error('Error posting comment:', error);
            }
        });
    }
}

async function loadLikes(postId) {
    try {
        const { data: likes, error } = await supabase
            .from('likes')
            .select('id, user_id')
            .eq('post_id', postId);

        if (error) throw error;

        const postCard = document.querySelector(`.post-card[data-post-id="${postId}"]`);
        if (!postCard) return;

        const likeBtn = postCard.querySelector('.like-btn');
        const likeCount = postCard.querySelector('.like-count');

        if (likeCount) {
            likeCount.textContent = likes?.length || 0;
        }

        const isLiked = likes?.some(like => like.user_id === currentUser.id);
        if (likeBtn) {
            likeBtn.classList.toggle('liked', isLiked);
        }
    } catch (error) {
        console.error('Error loading likes:', error);
    }
}

async function toggleLike(postId) {
    try {
        const { data: existingLike } = await supabase
            .from('likes')
            .select('id')
            .eq('post_id', postId)
            .eq('user_id', currentUser.id)
            .maybeSingle();

        if (existingLike) {
            await supabase
                .from('likes')
                .delete()
                .eq('post_id', postId)
                .eq('user_id', currentUser.id);
        } else {
            await supabase.from('likes').insert({
                post_id: postId,
                user_id: currentUser.id
            });
        }

        loadLikes(postId);
    } catch (error) {
        console.error('Error toggling like:', error);
    }
}

async function loadComments(postId) {
    try {
        const { data: comments, error } = await supabase
            .from('comments')
            .select(`
                *,
                profiles(*)
            `)
            .eq('post_id', postId)
            .order('created_at', { ascending: true });

        if (error) throw error;

        const postCard = document.querySelector(`.post-card[data-post-id="${postId}"]`);
        if (!postCard) return;

        const commentCount = postCard.querySelector('.comment-count');
        if (commentCount) {
            commentCount.textContent = comments?.length || 0;
        }

        const commentsList = postCard.querySelector(`.comments-list[data-post-id="${postId}"]`);
        if (!commentsList) return;

        if (comments && comments.length > 0) {
            commentsList.innerHTML = comments.map(comment => `
                <div class="comment" data-comment-id="${comment.id}">
                    <div class="comment-header">
                        <div class="comment-author">
                            <button class="comment-username" data-user-id="${comment.user_id}">
                                @${comment.profiles?.username || 'Unknown'}
                            </button>
                            <span class="comment-date">${formatDate(comment.created_at)}</span>
                        </div>
                        ${comment.user_id === currentUser.id ? `
                            <button class="comment-delete" data-comment-id="${comment.id}">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                            </button>
                        ` : ''}
                    </div>
                    <p class="comment-content">${escapeHtml(comment.content)}</p>
                </div>
            `).join('');

            commentsList.querySelectorAll('[data-user-id]').forEach(el => {
                el.addEventListener('click', () => {
                    const userId = el.getAttribute('data-user-id');
                    showProfile(userId);
                });
            });

            commentsList.querySelectorAll('.comment-delete').forEach(btn => {
                btn.addEventListener('click', async () => {
                    if (!confirm('Are you sure you want to delete this comment?')) return;

                    const commentId = btn.getAttribute('data-comment-id');
                    try {
                        await supabase.from('comments').delete().eq('id', commentId);
                        loadComments(postId);
                    } catch (error) {
                        console.error('Error deleting comment:', error);
                    }
                });
            });
        } else {
            commentsList.innerHTML = '';
        }
    } catch (error) {
        console.error('Error loading comments:', error);
    }
}

function formatDate(dateString) {
    const now = new Date();
    const date = new Date(dateString);
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;

    return date.toLocaleDateString();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

init();

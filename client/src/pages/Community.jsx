import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

const typeLabels = { all: '전체', certification: '운동 인증', routine_share: '루틴 공유', general: '일반' };
const typeColors = { certification: 'bg-orange-100 text-orange-700', routine_share: 'bg-blue-100 text-blue-700', general: 'bg-gray-100 text-gray-600' };

export default function Community() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', content: '', post_type: 'general' });
  const [expandedComments, setExpandedComments] = useState({});
  const [commentTexts, setCommentTexts] = useState({});
  const [comments, setComments] = useState({});
  const [loading, setLoading] = useState(false);

  const fetchPosts = async () => {
    try {
      const res = await api.get(`/community/posts?type=${filter}`);
      setPosts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchPosts(); }, [filter]);

  const createPost = async () => {
    if (!newPost.title || !newPost.content) return;
    setLoading(true);
    try {
      await api.post('/community/posts', newPost);
      setShowCreateModal(false);
      setNewPost({ title: '', content: '', post_type: 'general' });
      fetchPosts();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const deletePost = async (postId) => {
    if (!window.confirm('게시글을 삭제할까요?')) return;
    try {
      await api.delete(`/community/posts/${postId}`);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleLike = async (postId) => {
    try {
      const res = await api.post(`/community/posts/${postId}/like`);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, likes_count: p.likes_count + (res.data.liked ? 1 : -1), is_liked: res.data.liked ? 1 : 0 }
            : p
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  const toggleComments = async (postId) => {
    if (expandedComments[postId]) {
      setExpandedComments((prev) => ({ ...prev, [postId]: false }));
      return;
    }
    try {
      const res = await api.get(`/community/posts/${postId}/comments`);
      setComments((prev) => ({ ...prev, [postId]: res.data }));
      setExpandedComments((prev) => ({ ...prev, [postId]: true }));
    } catch (err) {
      console.error(err);
    }
  };

  const addComment = async (postId) => {
    const content = commentTexts[postId];
    if (!content?.trim()) return;
    try {
      await api.post(`/community/posts/${postId}/comments`, { content });
      const res = await api.get(`/community/posts/${postId}/comments`);
      setComments((prev) => ({ ...prev, [postId]: res.data }));
      setCommentTexts((prev) => ({ ...prev, [postId]: '' }));
      setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, comments_count: p.comments_count + 1 } : p));
    } catch (err) {
      console.error(err);
    }
  };

  const deleteComment = async (postId, commentId) => {
    try {
      await api.delete(`/community/comments/${commentId}`);
      setComments((prev) => ({ ...prev, [postId]: prev[postId].filter((c) => c.id !== commentId) }));
      setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, comments_count: p.comments_count - 1 } : p));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">👥 커뮤니티</h1>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary">+ 글 작성</button>
      </div>

      {/* 필터 탭 */}
      <div className="flex gap-2 flex-wrap">
        {Object.entries(typeLabels).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${filter === key ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 게시글 목록 */}
      {posts.length === 0 ? (
        <div className="card text-center text-gray-400 py-16">
          <div className="text-4xl mb-2">📭</div>
          <p>게시글이 없습니다. 첫 글을 작성해보세요!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <div key={post.id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[post.post_type]}`}>
                      {typeLabels[post.post_type]}
                    </span>
                    <span className="font-semibold text-gray-800">{post.author_name}</span>
                    <span className="text-xs text-gray-400">
                      {format(new Date(post.created_at), 'M월 d일 HH:mm', { locale: ko })}
                    </span>
                  </div>
                  <h3 className="font-semibold text-lg text-gray-900">{post.title}</h3>
                  <p className="text-gray-600 text-sm mt-1 whitespace-pre-wrap">{post.content}</p>
                </div>
                {post.user_id === user?.id && (
                  <button onClick={() => deletePost(post.id)} className="text-xs text-red-400 hover:text-red-600 ml-3">삭제</button>
                )}
              </div>

              <div className="flex items-center gap-4 mt-4 pt-3 border-t border-gray-100">
                <button
                  onClick={() => toggleLike(post.id)}
                  className={`flex items-center gap-1 text-sm transition-colors ${post.is_liked ? 'text-red-500 font-medium' : 'text-gray-400 hover:text-red-400'}`}
                >
                  {post.is_liked ? '❤️' : '🤍'} {post.likes_count}
                </button>
                <button
                  onClick={() => toggleComments(post.id)}
                  className="flex items-center gap-1 text-sm text-gray-400 hover:text-blue-500 transition-colors"
                >
                  💬 {post.comments_count}
                </button>
              </div>

              {/* 댓글 섹션 */}
              {expandedComments[post.id] && (
                <div className="mt-3 pt-3 border-t border-gray-100 space-y-3">
                  {(comments[post.id] || []).length === 0 && (
                    <p className="text-sm text-gray-400 text-center py-2">첫 댓글을 남겨보세요!</p>
                  )}
                  {(comments[post.id] || []).map((comment) => (
                    <div key={comment.id} className="flex items-start gap-2">
                      <div className="flex-1 bg-gray-50 rounded-lg px-3 py-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-gray-700">{comment.author_name}</span>
                          <span className="text-xs text-gray-400">
                            {format(new Date(comment.created_at), 'M/d HH:mm')}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 mt-0.5">{comment.content}</p>
                      </div>
                      {comment.user_id === user?.id && (
                        <button onClick={() => deleteComment(post.id, comment.id)} className="text-xs text-red-400 hover:text-red-600 mt-1">삭제</button>
                      )}
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <input
                      className="input text-sm"
                      placeholder="댓글을 입력하세요..."
                      value={commentTexts[post.id] || ''}
                      onChange={(e) => setCommentTexts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                      onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); addComment(post.id); } }}
                    />
                    <button onClick={() => addComment(post.id)} className="btn-primary text-sm px-3 whitespace-nowrap">등록</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 글 작성 모달 */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">새 게시글</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>

            <div>
              <label className="label">카테고리</label>
              <div className="flex gap-2">
                {[['certification', '운동 인증'], ['routine_share', '루틴 공유'], ['general', '일반']].map(([v, l]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setNewPost({ ...newPost, post_type: v })}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${newPost.post_type === v ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-600 hover:bg-gray-50'}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label">제목</label>
              <input
                className="input"
                placeholder="제목을 입력하세요"
                value={newPost.title}
                onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
              />
            </div>

            <div>
              <label className="label">내용</label>
              <textarea
                className="input resize-none"
                rows={5}
                placeholder="내용을 입력하세요"
                value={newPost.content}
                onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
              />
            </div>

            <div className="flex gap-3">
              <button onClick={() => setShowCreateModal(false)} className="btn-secondary flex-1">취소</button>
              <button onClick={createPost} disabled={loading} className="btn-primary flex-1">
                {loading ? '등록 중...' : '등록하기'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

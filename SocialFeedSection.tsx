import { useRef, useState } from 'react';
import { Heart, Image as ImageIcon, MessageCircle, Send, Share2, Trash2, X } from 'lucide-react';
import type { FeedPost, UserAccount } from '../types';

interface SocialFeedSectionProps {
  posts: FeedPost[];
  user: UserAccount;
  onAddPost: (text: string, imageUrl?: string) => void;
  onToggleLike: (postId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onDeletePost: (postId: string) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'error') => void;
}

function compressPostImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read_err'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('img_err'));
      img.onload = () => {
        const scale = Math.min(1, 900 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        const ctx = c.getContext('2d');
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result : '');
          return;
        }
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.src = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.readAsDataURL(file);
  });
}

export function SocialFeedSection({
  posts,
  user,
  onAddPost,
  onToggleLike,
  onAddComment,
  onDeletePost,
  onNotify,
}: SocialFeedSectionProps) {
  const [draft, setDraft] = useState('');
  const [draftImg, setDraftImg] = useState('');
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null);
  const [commentDraft, setCommentDraft] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const isGold = (user.themeAccent ?? 'gold') === 'gold';

  const handlePickPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    try {
      const compressed = await compressPostImage(file);
      setDraftImg(compressed);
    } catch {
      onNotify('Não foi possível carregar essa imagem.', 'error');
    }
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean && !draftImg) {
      onNotify('Escreve alguma coisa ou junta uma foto para publicar.', 'info');
      return;
    }
    onAddPost(clean, draftImg || undefined);
    setDraft('');
    setDraftImg('');
  };

  const handleShare = async (post: FeedPost) => {
    const text = `${post.author}: ${post.text}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'VIVA+ Feed', text });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        onNotify('Publicação copiada para partilhar!', 'success');
        return;
      }
    } catch {
      // User cancelled share or clipboard blocked
    }
    onNotify('Texto pronto para partilhar.', 'info');
  };

  return (
    <section aria-labelledby="feed-heading" className="space-y-4" data-testid="social-feed-section">
      <div className="flex items-center justify-between gap-2">
        <h2 id="feed-heading" className="font-display text-xl font-bold text-white sm:text-2xl">
          Feed da Comunidade
        </h2>
        <span className="text-xs font-semibold text-amber-300">Publica, gosta e comenta</span>
      </div>

      {/* Composer */}
      <form onSubmit={handlePublish} className={`space-y-3 rounded-2xl border bg-[#0f162b] p-4 ${isGold ? 'border-amber-400/25' : 'border-white/10'}`}>
        <div className="flex gap-3">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-extrabold text-sm ${
            isGold ? 'bg-amber-400 text-slate-950' : 'bg-violet-600 text-white'
          }`}>
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt="" className="h-full w-full rounded-full object-cover" />
            ) : (
              (user.isGuest ? 'V' : user.name.trim()[0]?.toUpperCase() || 'V')
            )}
          </div>
          <textarea
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="No que estás a pensar? Partilha com o VIVA+..."
            className="flex-1 resize-none rounded-xl border border-white/15 bg-[#070b17] p-3 text-sm text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
          />
        </div>

        {draftImg && (
          <div className="relative max-w-xs overflow-hidden rounded-xl border border-white/15">
            <img src={draftImg} alt="Pré-visualização" className="block max-h-48 w-full object-cover" />
            <button
              type="button"
              onClick={() => setDraftImg('')}
              aria-label="Remover foto"
              className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-white hover:bg-rose-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3">
          <input ref={fileRef} type="file" accept="image/*" onChange={(e) => void handlePickPhoto(e)} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#16203d] px-3 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            <ImageIcon className="h-4 w-4 text-emerald-400" /> Foto
          </button>
          <button
            type="submit"
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-bold ${
              isGold ? 'bg-amber-400 text-slate-950 hover:bg-amber-300' : 'bg-violet-600 text-white hover:bg-violet-500'
            }`}
          >
            <Send className="h-3.5 w-3.5" /> Publicar
          </button>
        </div>
      </form>

      {/* Posts list */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {posts.map((post) => {
          const commentsOpen = openCommentsId === post.id;
          return (
            <article key={post.id} className="flex flex-col rounded-2xl border border-white/10 bg-[#0f162b] p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-black text-base ${
                    post.isOfficial || isGold ? 'bg-amber-400 text-slate-950' : 'bg-violet-600 text-white'
                  }`}>
                    {post.author[0]?.toUpperCase() || 'V'}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">{post.author}</div>
                    <div className="text-[11px] text-slate-400">{post.location} · {post.timeLabel}</div>
                  </div>
                </div>
                {post.isMine && (
                  <button
                    type="button"
                    onClick={() => onDeletePost(post.id)}
                    aria-label="Apagar publicação"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              {post.text && (
                <p className="mt-3 text-sm leading-relaxed text-slate-200 whitespace-pre-wrap">{post.text}</p>
              )}

              {post.imageUrl && (
                <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-[#070b17]">
                  <img src={post.imageUrl} alt="" loading="lazy" className="block max-h-64 w-full object-cover" />
                </div>
              )}

              <div className="mt-auto pt-3">
                <div className="flex items-center justify-between gap-1 border-t border-white/10 pt-2.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => onToggleLike(post.id)}
                    className={`inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg transition-colors ${
                      post.liked ? 'bg-amber-400/15 text-amber-300' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${post.liked ? 'fill-current' : ''}`} />
                    Gostei <span className="tabular-nums">{post.likes}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setOpenCommentsId(commentsOpen ? null : post.id); setCommentDraft(''); }}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-slate-300 hover:bg-white/5"
                  >
                    <MessageCircle className="h-4 w-4" /> Comentar <span className="tabular-nums">{post.comments.length}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleShare(post)}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-slate-300 hover:bg-white/5"
                  >
                    <Share2 className="h-4 w-4" /> Partilhar
                  </button>
                </div>

                {commentsOpen && (
                  <div className="mt-3 space-y-2.5 border-t border-white/10 pt-3">
                    {post.comments.map((c) => (
                      <div key={c.id} className="rounded-xl bg-[#070b17] px-3 py-2 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-white">{c.author}</span>
                          <span className="text-[10px] text-slate-400">{c.timeLabel}</span>
                        </div>
                        <p className="mt-0.5 text-slate-200">{c.text}</p>
                      </div>
                    ))}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const clean = commentDraft.trim();
                        if (!clean) return;
                        onAddComment(post.id, clean);
                        setCommentDraft('');
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        value={commentDraft}
                        onChange={(e) => setCommentDraft(e.target.value)}
                        placeholder="Escreve um comentário..."
                        className="h-9 flex-1 rounded-lg border border-white/15 bg-[#070b17] px-3 text-xs text-white focus:border-amber-400 focus:outline-none"
                      />
                      <button type="submit" className={`h-9 rounded-lg px-3 text-xs font-bold ${isGold ? 'bg-amber-400 text-slate-950' : 'bg-violet-600 text-white'}`}>
                        Enviar
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

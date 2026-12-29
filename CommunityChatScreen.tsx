import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, ExternalLink, Film, Globe, GraduationCap, ImagePlus,
  MessageCircle, Mic, Music, Plus, Send, Square, Trophy, Users, X,
} from 'lucide-react';
import type { CommunityGroup, CommunityMessage, UserAccount } from '../types';
import type { TranslationDict } from '../i18n/translations';

interface Props {
  user: UserAccount;
  groups: CommunityGroup[];
  messages: CommunityMessage[];
  t: TranslationDict;
  onBack: () => void;
  onCreateGroup: (name: string, description: string) => void;
  onSendMessage: (groupId: string, text: string, mediaType?: 'image' | 'audio' | 'video', mediaUrl?: string) => void;
  onSaveWhatsApp: (phone: string) => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

function GroupIcon({ icon }: { icon: CommunityGroup['icon'] }) {
  if (icon === 'trophy') return <Trophy className="h-4 w-4 text-emerald-300" />;
  if (icon === 'music') return <Music className="h-4 w-4 text-fuchsia-300" />;
  if (icon === 'school') return <GraduationCap className="h-4 w-4 text-blue-300" />;
  if (icon === 'users') return <Users className="h-4 w-4 text-violet-300" />;
  return <Globe className="h-4 w-4 text-sky-300" />;
}

export function CommunityChatScreen({
  user,
  groups,
  messages,
  t,
  onBack,
  onCreateGroup,
  onSendMessage,
  onSaveWhatsApp,
  onNotify,
}: Props) {
  const [activeGroupId, setActiveGroupId] = useState(groups[0]?.id ?? 'grp-geral');
  const [text, setText] = useState('');
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [showWaModal, setShowWaModal] = useState(false);
  const [waPhone, setWaPhone] = useState(user.whatsappPhone ?? '');
  const [waDraft, setWaDraft] = useState('Olá! Estou a falar pelo VIVA+.');
  const [recording, setRecording] = useState(false);

  const imgRef = useRef<HTMLInputElement | null>(null);
  const vidRef = useRef<HTMLInputElement | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  const activeGroup = groups.find((g) => g.id === activeGroupId) ?? groups[0];
  const groupMessages = messages.filter((m) => m.groupId === activeGroup?.id);

  useEffect(() => {
    if (!showWaModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowWaModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showWaModal]);

  const sendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !activeGroup) return;
    onSendMessage(activeGroup.id, text.trim());
    setText('');
  };

  const handleFile = (kind: 'image' | 'video') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeGroup) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSendMessage(activeGroup.id, kind === 'image' ? 'Foto enviada' : 'Vídeo enviado', kind, reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const toggleVoiceRecord = async () => {
    if (recording && recRef.current) {
      recRef.current.stop();
      setRecording(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onNotify('Gravação de áudio não suportada neste dispositivo.', 'info');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (ev) => { if (ev.data.size > 0) chunksRef.current.push(ev.data); };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        if (activeGroup) onSendMessage(activeGroup.id, 'Áudio de voz', 'audio', url);
        stream.getTracks().forEach((tr) => tr.stop());
      };
      recRef.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      onNotify('Permissão de microfone necessária para enviar áudio.', 'error');
    }
  };

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    onCreateGroup(groupName.trim(), groupDesc.trim() || 'Grupo criado no VIVA+');
    setGroupName(''); setGroupDesc(''); setShowNewGroup(false);
  };

  const handleOpenWhatsAppDirect = () => {
    const digits = waPhone.replace(/\D/g, '');
    if (digits.length < 7) {
      onNotify('Insere um número com código do país (ex: 244923000000).', 'error');
      return;
    }
    onSaveWhatsApp(digits);
    const url = `https://wa.me/${digits}?text=${encodeURIComponent(waDraft.trim() || 'Olá!')}`;
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.click();
    onNotify('A abrir conversa direta no WhatsApp.', 'success');
  };

  return (
    <div className="screen-enter space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
            <ArrowLeft className="h-4 w-4" /> {t.back}
          </button>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.btnCommunity}</h1>
            <p className="text-sm text-slate-300">Grupos, fotos, áudios, vídeos e atalho direto para o teu WhatsApp.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowWaModal(true)}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-500"
        >
          <MessageCircle className="h-4 w-4" /> Conectar meu WhatsApp com VIVA+
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[290px_1fr]">
        {/* Sidebar Groups */}
        <aside className="space-y-3 rounded-2xl border border-white/10 bg-[#0f162b] p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-white">Grupos e Salas</h2>
            <button type="button" onClick={() => setShowNewGroup((s) => !s)} className="inline-flex h-8 items-center gap-1 rounded-lg bg-violet-600 px-2.5 text-[11px] font-bold text-white">
              <Plus className="h-3.5 w-3.5" /> Novo
            </button>
          </div>

          {showNewGroup && (
            <form onSubmit={handleCreateGroup} className="space-y-2 rounded-xl border border-white/10 bg-[#070b17] p-3">
              <input type="text" value={groupName} onChange={(e) => setGroupName(e.target.value)} placeholder="Nome do grupo" className="h-9 w-full rounded-lg border border-white/15 bg-[#0f162b] px-3 text-xs text-white focus:outline-none" />
              <input type="text" value={groupDesc} onChange={(e) => setGroupDesc(e.target.value)} placeholder="Descrição breve" className="h-9 w-full rounded-lg border border-white/15 bg-[#0f162b] px-3 text-xs text-white focus:outline-none" />
              <button type="submit" className="h-9 w-full rounded-lg bg-violet-600 text-xs font-bold text-white">Criar grupo</button>
            </form>
          )}

          <div className="space-y-1.5">
            {groups.map((g) => {
              const active = g.id === activeGroup?.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveGroupId(g.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${active ? 'bg-violet-600/25 border border-violet-400/40' : 'border border-transparent hover:bg-white/5'}`}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#16203d]">
                    <GroupIcon icon={g.icon} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-white">{g.name}</div>
                    <div className="truncate text-[11px] text-slate-400">{g.membersCount} membros</div>
                  </div>
                </button>
              );
            })}
          </div>
          <p className="border-t border-white/10 pt-3 text-[11px] text-slate-400 leading-relaxed">
            As mensagens deste dispositivo ficam guardadas localmente. Conversas diretas com contactos externos usam o botão verde do WhatsApp acima.
          </p>
        </aside>

        {/* Active Room */}
        <section className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b]">
          <div className="flex items-center justify-between border-b border-white/10 bg-[#0b1124] px-5 py-3.5">
            <div>
              <h2 className="font-display text-base font-bold text-white">{activeGroup?.name}</h2>
              <p className="text-xs text-slate-400">{activeGroup?.description}</p>
            </div>
          </div>

          <div className="h-[380px] space-y-3 overflow-y-auto p-4 sm:p-5" data-testid="community-messages">
            {groupMessages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.fromMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm ${msg.fromMe ? 'bg-violet-600 text-white' : 'border border-white/10 bg-[#16203d] text-slate-100'}`}>
                  {!msg.fromMe && <div className="mb-0.5 text-[11px] font-bold text-violet-300">{msg.sender}</div>}
                  {msg.mediaType === 'image' && msg.mediaUrl && (
                    <img src={msg.mediaUrl} alt="Foto partilhada" className="mb-2 max-h-48 rounded-xl object-cover" />
                  )}
                  {msg.mediaType === 'video' && msg.mediaUrl && (
                    <video src={msg.mediaUrl} controls className="mb-2 max-h-48 rounded-xl" />
                  )}
                  {msg.mediaType === 'audio' && msg.mediaUrl && (
                    <audio src={msg.mediaUrl} controls className="mb-1 h-9 w-56" />
                  )}
                  <div>{msg.text}</div>
                  <div className="mt-1 text-right text-[10px] opacity-70">{msg.time}</div>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={sendText} className="flex items-center gap-2 border-t border-white/10 bg-[#0b1124] p-3">
            <input ref={imgRef} type="file" accept="image/*" onChange={handleFile('image')} className="hidden" />
            <input ref={vidRef} type="file" accept="video/*" onChange={handleFile('video')} className="hidden" />
            <button type="button" onClick={() => imgRef.current?.click()} aria-label="Enviar foto" className="flex h-11 w-10 shrink-0 items-center justify-center rounded-xl bg-[#16203d] text-slate-200 hover:bg-white/10">
              <ImagePlus className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => vidRef.current?.click()} aria-label="Enviar vídeo" className="flex h-11 w-10 shrink-0 items-center justify-center rounded-xl bg-[#16203d] text-slate-200 hover:bg-white/10">
              <Film className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => void toggleVoiceRecord()} aria-label={recording ? 'Parar gravação' : 'Gravar áudio'} className={`flex h-11 w-10 shrink-0 items-center justify-center rounded-xl ${recording ? 'bg-rose-600 text-white' : 'bg-[#16203d] text-slate-200 hover:bg-white/10'}`}>
              {recording ? <Square className="h-3.5 w-3.5 fill-current" /> : <Mic className="h-4 w-4" />}
            </button>
            <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Escreve uma mensagem..." className="h-11 min-w-0 flex-1 rounded-xl border border-white/15 bg-[#070b17] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none" />
            <button type="submit" disabled={!text.trim()} className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-violet-600 px-4 text-sm font-bold text-white hover:bg-violet-500 disabled:opacity-50">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      </div>

      {/* Honest WhatsApp Connection Modal */}
      {showWaModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => { if (e.target === e.currentTarget) setShowWaModal(false); }}
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-emerald-400/35 bg-[#0f162b] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-white">Conectar WhatsApp ao VIVA+</h2>
              <button type="button" onClick={() => setShowWaModal(false)} aria-label={t.close} className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10"><X className="h-4 w-4" /></button>
            </div>
            <p className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200 leading-relaxed">
              Nota importante: a sincronização automática da caixa de entrada privada do WhatsApp requer credenciais oficiais da <strong>Meta WhatsApp Business API</strong>. Enquanto isso, podes enviar mensagens diretas e rápidas a qualquer contacto pelo WhatsApp oficial abaixo:
            </p>
            <div className="space-y-3">
              <div>
                <label htmlFor="wa-phone" className="mb-1 block text-xs font-medium text-slate-300">Número com código do país (ex: 244923000000)</label>
                <input id="wa-phone" type="tel" value={waPhone} onChange={(e) => setWaPhone(e.target.value)} placeholder="244923000000" className="h-11 w-full rounded-xl border border-white/15 bg-[#070b17] px-3.5 text-sm text-white focus:border-emerald-500 focus:outline-none" />
              </div>
              <div>
                <label htmlFor="wa-msg" className="mb-1 block text-xs font-medium text-slate-300">Mensagem inicial</label>
                <textarea id="wa-msg" rows={2} value={waDraft} onChange={(e) => setWaDraft(e.target.value)} className="w-full rounded-xl border border-white/15 bg-[#070b17] p-3 text-sm text-white focus:border-emerald-500 focus:outline-none" />
              </div>
              <button type="button" onClick={handleOpenWhatsAppDirect} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-bold text-white hover:bg-emerald-500">
                Abrir conversa no WhatsApp <ExternalLink className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

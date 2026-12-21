import type { ChatRow } from '../types/index.ts';
import { loadRows, profileRows } from '../utils/list.ts';
import { useEffect, useMemo, useState } from 'react';
import type { Client, Conversation, Message } from '../types/index.ts';
import { useLoad } from './use-load.ts';
import { readable } from '../utils/format.ts';
import { requiredText } from '../utils/validators.ts';
import { config } from '../constants/config.ts';
export function useChat(id: string, initial: Conversation | undefined, remote: Client, userId: string, revision: number) {
  const [conversation, setConversation] = useState(initial);
  const [deleted, setDeleted] = useState(false);
  const [showPeople, setShowPeople] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [title, setTitle] = useState(initial?.title ?? '');
  const [body, setBody] = useState('');
  const [editing, setEditing] = useState<Message>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [undo, setUndo] = useState<{ label: string; action: () => Promise<void> }>();
  const list = useLoad(() => remote.messages(id, deleted), [remote, id, deleted, revision]);
  const context = useLoad(async () => {
    const profile = await remote.context(id);
    if (profile.conversationId !== id) throw new Error('No se confirmó el contexto de esta conversación.');
    return profile;
  }, [remote, id]);
  const details = useLoad(async () => (await remote.conversations(false)).find(item => item.id === id), [remote, id]);
  useEffect(() => {
    if (!initial && details.data) {
      setConversation(details.data);
      setTitle(details.data.title);
    }
  }, [details.data, initial]);
  const profile = context.data;
  const sender = profile?.participants.find(person => person.id === userId);
  const ownConversation = conversation?.createdBy === userId;
  async function perform(task: () => Promise<void>) {
    setBusy(true); setError(undefined);
    try { await task(); } catch (failure) { setError(readable(failure)); }
    finally { setBusy(false); }
  }
  const messages = useMemo(() => (list.data ?? []).map(message => ({ ...message, own: message.senderUserId === userId })), [list.data, userId]);
  function requireOwner() {
    if (!ownConversation) throw new Error('Solo puedes modificar tu propia conversación.');
  }
  function requireOwnMessage(message: Message) {
    if (message.senderUserId !== userId) throw new Error('Solo puedes modificar tus propios mensajes.');
  }
  const markRead = () => perform(async () => { await remote.conversationRead(id); await list.refresh(); });
  const pin = () => perform(async () => {
    if (!conversation) return;
    await remote.pin(id, !conversation.isPinned);
    setConversation({ ...conversation, isPinned: !conversation.isPinned });
  });
  const rename = () => perform(async () => {
    requireOwner(); setConversation(await remote.rename(id, requiredText(title, config.limits.title, 'El título')));
  });
  const trash = () => perform(async () => {
    requireOwner();
    if (!conversation) return;
    await remote.trash(id); setConversation({ ...conversation, isActive: false });
    setUndo({ label: 'Conversación movida a eliminadas.', action: async () => { setConversation(await remote.restore(id)); } });
  });
  const restore = () => perform(async () => { requireOwner(); setConversation(await remote.restore(id)); setUndo(undefined); });
  const undoLast = () => perform(async () => { await undo?.action(); setUndo(undefined); });
  const restoreMessage = (message: Message) => perform(async () => {
    requireOwnMessage(message); await remote.restoreMessage(id, message.id); await list.refresh();
  });
  const startEditing = (message: Message) => {
    if (message.senderUserId !== userId) return;
    setEditing(message); setBody(message.body);
  };
  const cancelEditing = () => { setEditing(undefined); setBody(''); };
  const trashMessage = (message: Message) => perform(async () => {
    requireOwnMessage(message); await remote.trashMessage(id, message.id);
    setUndo({ label: 'Mensaje movido a eliminados.', action: async () => { await remote.restoreMessage(id, message.id); await list.refresh(); } });
    await list.refresh();
  });
  const send = () => perform(async () => {
    if (deleted || conversation?.isActive === false) throw new Error('Esta conversación no permite enviar mensajes.');
    const normalizedMessage = requiredText(body, config.limits.message, 'El mensaje');
    if (editing) { requireOwnMessage(editing); await remote.edit(id, editing.id, normalizedMessage); }
    else await remote.send(id, sender?.fullName ?? 'Apoderado', normalizedMessage);
    cancelEditing(); await list.refresh();
  });
  const families = useMemo(() => profileRows(profile), [profile]);
  const rows: ChatRow[] = [
    ...(showPeople ? [ ...families,
      ...loadRows('context', context, profile?.participants.length === 0 ? 'No hay participantes vinculados.' : undefined) ] : []),
    ...(showActions ? [{ kind: 'actions' as const, key: 'actions' }] : []),
    ...(undo ? [{ kind: 'undo' as const, key: 'undo' }] : []),
    { kind: 'filters', key: 'filters' },
    ...loadRows('messages', list, list.data?.length === 0 ? 'No hay mensajes en esta vista.' : undefined),
    ...messages.map(value => ({ kind: 'message' as const, key: `message:${value.id}`, value })),
  ];
  return { rows, conversation, deleted, setDeleted, showPeople, setShowPeople, showActions, setShowActions,
    title, setTitle, body, setBody, editing, busy, error, undo, list, context, profile, ownConversation, messages,
    canSend: !busy && !!body.trim(), canRename: !busy && !!title.trim(),
    canTrash: !busy && conversation?.isActive !== false,
    canCompose: !deleted && conversation?.isActive !== false,
    canRestore: ownConversation && conversation?.isActive === false,
    markRead, pin, rename, trash, restore, undoLast, restoreMessage, startEditing, cancelEditing, trashMessage, send,
  };
}

import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useAccess } from '../hooks/use-access';
import { useJustification } from '../hooks/use-justification';
import { useChat } from '../hooks/use-chat';
import { useAttendance } from '../hooks/use-attendance';
import { ApiError } from '../services/api.service';
import { selectEvidence } from '../services/evidence.service';

jest.mock('../utils/storage', () => ({ installationId: jest.fn(async () => 'installation') }));
jest.mock('../services/evidence.service', () => ({ selectEvidence: jest.fn() }));
afterEach(() => { jest.useRealTimers(); jest.clearAllMocks(); });
const deferred = () => { let resolve; const promise = new Promise(next => { resolve = next; }); return { promise, resolve }; };

test('access validates before sending and polls approval before entering', async () => {
  jest.useFakeTimers();
  const remote = { access: jest.fn(async () => ({ requestId: 'request', requestProof: 'proof', status: 'PENDING' })),
    status: jest.fn(async () => ({ status: 'APPROVED' })) };
  const enter = jest.fn(async () => {});
  const { result } = await renderHook(() => useAccess(remote, enter));
  await act(() => result.current.submit());
  expect(remote.access).not.toHaveBeenCalled();
  expect(result.current.error).toMatch(/DNI/);
  await act(() => { result.current.changeNationalId('12-345-678'); result.current.changePhone('912 345 678'); });
  await act(() => result.current.submit());
  expect(remote.access).toHaveBeenCalledWith('12345678', '912345678', 'installation', expect.any(String));
  await act(() => jest.advanceTimersByTimeAsync(2500));
  expect(result.current.request.status).toBe('APPROVED');
  expect(remote.status).toHaveBeenCalledWith('request', 'proof');
  expect(result.current.request.requestProof).toBe('proof');
  await act(() => result.current.enter());
  expect(enter).toHaveBeenCalledWith('request', 'proof');
});

test('reset cancels polling and discards a status response already in flight', async () => {
  jest.useFakeTimers();
  const status = deferred();
  const remote = { access: jest.fn(async () => ({ requestId: 'request', requestProof: 'proof', status: 'PENDING' })), status: jest.fn(() => status.promise) };
  const { result } = await renderHook(() => useAccess(remote, async () => {}));
  await act(() => { result.current.changeNationalId('12345678'); result.current.changePhone('912345678'); });
  await act(() => result.current.submit());
  await act(() => jest.advanceTimersByTimeAsync(2500));
  await act(() => result.current.reset());
  await act(async () => { status.resolve({ status: 'APPROVED' }); });
  expect(result.current.request).toBeUndefined();
  await act(() => jest.advanceTimersByTimeAsync(20000));
  expect(remote.status).toHaveBeenCalledTimes(1);
});

test('offline polling is bounded and can be explicitly retried', async () => {
  jest.useFakeTimers();
  const remote = { access: jest.fn(async () => ({ requestId: 'request', requestProof: 'proof', status: 'PENDING' })),
    status: jest.fn(async () => { throw new ApiError(0, 'Sin conexión'); }) };
  const { result } = await renderHook(() => useAccess(remote, async () => {}));
  await act(() => { result.current.changeNationalId('12345678'); result.current.changePhone('912345678'); });
  await act(() => result.current.submit());
  await act(() => jest.advanceTimersByTimeAsync(60000));
  expect(remote.status).toHaveBeenCalledTimes(4);
  expect(result.current.error).toBe('Sin conexión');
  remote.status.mockResolvedValue({ status: 'REJECTED' });
  await act(() => result.current.retry());
  await act(() => jest.advanceTimersByTimeAsync(1));
  expect(result.current.request.status).toBe('REJECTED');
});

test('justification retry reuses uploaded evidence after a rejected submission', async () => {
  const file = { uri: 'file:///fixture.pdf', name: 'fixture.pdf', type: 'application/pdf' };
  selectEvidence.mockResolvedValue(file);
  const remote = { upload: jest.fn(async () => ({ url: 'https://example.test/evidence.pdf' })),
    justify: jest.fn().mockRejectedValueOnce(new Error('Try again')).mockResolvedValue(undefined) };
  const done = jest.fn();
  const { result } = await renderHook(() => useJustification({ attendanceId: 3 }, remote, done));
  await act(() => result.current.submit());
  expect(remote.upload).not.toHaveBeenCalled();
  await act(() => result.current.setNote('  Atención médica  '));
  await act(() => result.current.pick('file'));
  await act(() => result.current.submit());
  expect(done).not.toHaveBeenCalled();
  await act(() => result.current.submit());
  expect(remote.upload).toHaveBeenCalledTimes(1);
  expect(remote.justify).toHaveBeenLastCalledWith(3, 'Atención médica', 'https://example.test/evidence.pdf');
  expect(done).toHaveBeenCalledTimes(1);
});

test('attendance hides review capability on 403 but keeps real service errors visible', async () => {
  const remote = { attendance: async () => [], absences: async () => [], justifications: async () => [],
    pending: jest.fn(async () => { throw new ApiError(403, 'Forbidden'); }), decideRequest: jest.fn() };
  const { result } = await renderHook(() => useAttendance(remote, 0));
  await waitFor(() => expect(result.current.pending.busy).toBe(false));
  expect(result.current.pending.data).toBeNull();
  expect(result.current.pending.error).toBeUndefined();
  remote.pending.mockRejectedValue(new ApiError(500, 'Unavailable'));
  await act(() => result.current.pending.refresh());
  expect(result.current.pending.error).toBe('Unavailable');
  await act(() => result.current.decideRequest('request', false));
  expect(remote.decideRequest).not.toHaveBeenCalled();
});

test('chat ownership and message validation run in the hook before mutations', async () => {
  const conversation = { id: 'conversation', title: 'Title', createdBy: 'other', isActive: true };
  const remote = { messages: async () => [], context: async () => ({ conversationId: 'conversation', participants: [] }),
    conversations: async () => [conversation], rename: jest.fn(), trashMessage: jest.fn(), send: jest.fn() };
  const { result } = await renderHook(() => useChat('conversation', conversation, remote, 'parent', 0));
  await waitFor(() => expect(result.current.list.busy).toBe(false));
  await act(() => result.current.rename());
  expect(remote.rename).not.toHaveBeenCalled();
  await act(() => result.current.trashMessage({ id: 'message', senderUserId: 'other' }));
  expect(remote.trashMessage).not.toHaveBeenCalled();
  await act(() => result.current.send());
  expect(remote.send).not.toHaveBeenCalled();
  await act(() => result.current.setBody(' Hello '));
  await act(() => result.current.send());
  expect(remote.send).toHaveBeenCalledWith('conversation', 'Apoderado', 'Hello');
});

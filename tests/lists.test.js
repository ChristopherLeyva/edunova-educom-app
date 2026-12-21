import React from 'react';
import { Text } from 'react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { ApiError } from '../services/api.service';
import { HistoryScreen } from '../screens/notices';
import { Chats } from '../screens/chat';
import { Inbox } from '../screens/notices';
import { ListScreen } from '../components/common/list-screen.component';
import { profileRows } from '../utils/list';

jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

test('large collections mount a window rather than every row and retain refresh and navigation', async () => {
  const refresh = jest.fn();
  const back = jest.fn();
  const data = Array.from({ length: 1000 }, (_, id) => ({ id: String(id) }));
  const view = await render(<ListScreen title="Colección" data={data} keyExtractor={item => item.id}
    refresh={refresh} back={back} renderItem={({ item }) => <Text>{`Registro ${item.id}`}</Text>} />);
  expect(view.getByText('Registro 0')).toBeTruthy();
  expect(view.queryByText('Registro 999')).toBeNull();
  expect(view.getAllByText(/^Registro /).length).toBeLessThan(100);
  await fireEvent.press(view.getByText('Volver'));
  expect(back).toHaveBeenCalledTimes(1);
  await fireEvent(view.getByLabelText('Colección'), 'refresh');
  expect(refresh).toHaveBeenCalledTimes(1);
});

test('shared children get independent stable rows while families reorder', () => {
  const child = { id: 'child', fullName: 'Estudiante' };
  const first = { id: 'a', fullName: 'Ana', role: 'PARENT', children: [child] };
  const second = { id: 'b', fullName: 'Luis', role: 'PARENT', children: [child] };
  const rows = profileRows({ participants: [first, second] });
  expect(new Set(rows.map(row => row.key)).size).toBe(4);
  expect(profileRows({ participants: [second, first] }).map(row => row.key).sort())
    .toEqual(rows.map(row => row.key).sort());
  expect(rows.filter(row => row.kind === 'child').map(row => row.parentName)).toEqual(['Ana', 'Luis']);
});


test('inbox keeps opening, pagination and offline feedback after virtualizing', async () => {
  const first = Array.from({ length: 20 }, (_, index) => ({ id: `notice-${index}`, title: `Aviso ${index}`, body: 'Comunicado' }));
  const service = { inbox: jest.fn(async offset => ({ items: offset ? [] : first, offline: true })), read: jest.fn() };
  const remote = { counts: async () => ({ unread: 20, total: 20 }) };
  const open = jest.fn();
  const view = await render(<Inbox service={service} remote={remote} open={open} revision={0} />);
  await waitFor(() => expect(view.getByText('Aviso 0')).toBeTruthy());
  expect(view.getByText('Sin conexión · Mostrando avisos guardados')).toBeTruthy();
  await fireEvent.press(view.getAllByText('Ver aviso')[0]);
  expect(open).toHaveBeenCalledWith(first[0]);
  await fireEvent.press(view.getByText('Siguiente'));
  await waitFor(() => expect(service.inbox).toHaveBeenLastCalledWith(20));
  await waitFor(() => expect(view.getByText('No hay avisos en esta página.')).toBeTruthy());
  await fireEvent.press(view.getByText('Anterior'));
  await waitFor(() => expect(service.inbox).toHaveBeenLastCalledWith(0));
});


test('inbox and history explain missing offline data and recover through retry', async () => {
  const failure = new ApiError(0, 'Network unavailable');
  const service = { inbox: jest.fn().mockRejectedValueOnce(failure).mockResolvedValue({items:[],offline:false}),
    history: jest.fn().mockRejectedValueOnce(failure).mockResolvedValue({content:[],number:0,totalPages:0,totalElements:0,offline:false}) };
  const remote = { counts: async () => ({total:0,unread:0,read:0}) };
  const inbox = await render(<Inbox service={service} remote={remote} open={jest.fn()} revision={0} />);
  await waitFor(() => expect(inbox.getByText('Sin conexión · No hay avisos guardados. Conéctate y reintenta.')).toBeTruthy());
  expect(inbox.queryByText('No hay avisos en esta página.')).toBeNull();
  await fireEvent.press(inbox.getByText('Reintentar'));
  await waitFor(() => expect(inbox.getByText('No hay avisos en esta página.')).toBeTruthy());
  expect(inbox.queryByText('Sin conexión · No hay avisos guardados. Conéctate y reintenta.')).toBeNull();
  await inbox.unmount();
  const history = await render(<HistoryScreen service={service} revision={0} open={jest.fn()} />);
  await waitFor(() => expect(history.getByText('Sin conexión · No hay historial guardado. Conéctate y reintenta.')).toBeTruthy());
  await fireEvent.press(history.getByText('Reintentar'));
  await waitFor(() => expect(history.getByText('No hay avisos en el historial.')).toBeTruthy());
});

test('conversations show offline failure without claiming an empty successful result', async () => {
  const remote={ conversations:async()=>{throw new ApiError(0,'Network unavailable');}, institution:async()=>({id:'school',name:'School'}) };
  const view=await render(<Chats remote={remote} revision={0} open={jest.fn()} />);
  await waitFor(()=>expect(view.getByText('Sin conexión · Comprueba tu acceso a internet.')).toBeTruthy());
  expect(view.queryByText('Aún no tienes conversaciones.')).toBeNull();
});

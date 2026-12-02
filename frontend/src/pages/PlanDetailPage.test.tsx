import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { tokenStore } from '../api/client';
import { AuthProvider } from '../auth/AuthContext';
import { jsonResponse } from '../test/helpers';
import { PlanDetailPage } from './PlanDetailPage';

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  tokenStore.set('test-token');
  fetchMock.mockImplementation((url: string, init?: RequestInit) => {
    if (url.endsWith('/api/v1/auth/me')) {
      return Promise.resolve(jsonResponse(200, {
        id: 'organizer', email: 'organizer@example.test', name: 'Organizer', role: 'ORGANIZER', status: 'ACTIVE',
      }));
    }
    if (url.endsWith('/api/v1/plans/p-1')) {
      return Promise.resolve(jsonResponse(200, {
        id: 'p-1', title: 'Planning', ownerId: 'organizer', ownerName: 'Organizer', status: 'ACTIVE',
        visibility: 'PRIVATE', canEdit: true, canManage: true, eventCount: 0, taskCount: 0,
        openTaskCount: 0, openIncidentCount: 0,
      }));
    }
    if (url.endsWith('/api/v1/plans/p-1/event-invitees')) {
      return Promise.resolve(jsonResponse(200, [{
        userId: 'invitee', name: 'Invitee', email: 'invitee@example.test', userRole: 'TEAM_MEMBER',
      }]));
    }
    if (url.endsWith('/api/v1/plans/p-1/events') && init?.method === 'POST') {
      return Promise.resolve(jsonResponse(201, {}));
    }
    if (url.endsWith('/api/v1/plans/p-1/events')) {
      return Promise.resolve(jsonResponse(200, []));
    }
    return Promise.resolve(jsonResponse(200, {}));
  });
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  tokenStore.clear();
});

describe('PlanDetailPage events', () => {
  it('creates a meeting with a location, link, and invited plan reader', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/plans/p-1']}>
        <AuthProvider>
          <Routes><Route path="/plans/:planId" element={<PlanDetailPage />} /></Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    await user.click(await screen.findByRole('tab', { name: 'events' }));
    await screen.findByRole('option', { name: 'Invitee (invitee@example.test)' });
    await user.type(screen.getByLabelText('Event title'), 'Kickoff meeting');
    fireEvent.change(screen.getByLabelText('Starts'), { target: { value: '2030-06-01T10:00' } });
    fireEvent.change(screen.getByLabelText('Ends'), { target: { value: '2030-06-01T11:00' } });
    await user.type(screen.getByLabelText('Location'), 'Room 2');
    await user.type(screen.getByLabelText('Meeting link (HTTP(S))'), 'https://meet.example.test/1');
    await user.selectOptions(screen.getByLabelText('Invite plan readers'), 'invitee');
    await user.click(screen.getByRole('button', { name: 'Add event' }));

    await waitFor(() => {
      const request = fetchMock.mock.calls.find(([, init]) => (init as RequestInit | undefined)?.method === 'POST');
      expect(request).toBeDefined();
      const body = JSON.parse((request?.[1] as RequestInit).body as string);
      expect(body).toMatchObject({
        title: 'Kickoff meeting',
        location: 'Room 2',
        meetingLink: 'https://meet.example.test/1',
        attendeeIds: ['invitee'],
      });
      expect(new Date(body.startAt).toISOString()).toBe(body.startAt);
      expect(new Date(body.endAt).toISOString()).toBe(body.endAt);
    });
  });
});

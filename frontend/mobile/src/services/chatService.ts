import { supabase } from '../lib/supabase';

import type { ChatResponse } from '../types/chat';

const API_URL = (
  process.env.EXPO_PUBLIC_API_URL ?? ''
).replace(/\/+$/, '');


async function authenticatedRequest(
  path: string,
  options: RequestInit = {},
  timeoutMs = 120000
) {
  if (!API_URL) {
    throw new Error('Backend API URL is missing.');
  }

  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error || !session) {
    throw new Error('Please log in again.');
  }

  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    timeoutMs
  );

  try {
    const response = await fetch(
      `${API_URL}${path}`,
      {
        ...options,

        headers: {
          'Content-Type': 'application/json',

          Authorization:
            `Bearer ${session.access_token}`,
        },

        signal: controller.signal,
      }
    );

    if (response.status === 401) {
      throw new Error(
        'Your session has expired. Please log in again.'
      );
    }

    if (response.status === 429) {
      throw new Error(
        'Too many messages. Please wait a moment.'
      );
    }

    if (!response.ok) {
      throw new Error(
        'MindBridge AI is temporarily unavailable.'
      );
    }

    return await response.json();

  } catch (error) {
    if (
      error instanceof Error &&
      error.name === 'AbortError'
    ) {
      throw new Error(
        'The request took too long. Please try again.'
      );
    }

    throw error;

  } finally {
    clearTimeout(timeout);
  }
}


export async function getChatResponse(
  message: string
): Promise<ChatResponse> {

  const data = await authenticatedRequest(
    '/api/chat',
    {
      method: 'POST',

      body: JSON.stringify({
        message,
      }),
    }
  );

  if (typeof data.response !== 'string') {
    throw new Error('Invalid AI response.');
  }

  return {
    response: data.response,

    risk_level: data.risk_level ?? 'normal',

    professionals: Array.isArray(data.professionals)
      ? data.professionals
      : [],

    professional_details:
      data.professional_details ?? null,

    action:
      data.action === 'breathing'
        ? 'breathing'
        : null,
  };
}


export async function clearChatHistory() {

  return authenticatedRequest(
    '/api/chat/history',
    {
      method: 'DELETE',
    },
    15000
  );
}
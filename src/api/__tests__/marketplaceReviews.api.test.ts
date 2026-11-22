import { describe, expect, it, vi, beforeEach } from 'vitest';
import { marketplaceReviewsApi } from '../marketplaceReviews.api';
import { apiRequest } from '../http/client';

vi.mock('../http/client', () => ({
  apiRequest: vi.fn(),
}));

describe('marketplaceReviewsApi', () => {
  const mockedApiRequest = vi.mocked(apiRequest);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists reviews for a tool with query params', async () => {
    const mockResponse = {
      success: true,
      rating_summary: {
        rating_avg: 4.5,
        rating_count: 10,
        distribution: { '5': 6, '4': 3, '3': 1, '2': 0, '1': 0 },
      },
      reviews: [],
      pagination: { limit: 20, has_more: false, next_cursor: null },
    };
    mockedApiRequest.mockResolvedValueOnce(mockResponse);

    const res = await marketplaceReviewsApi.list('tool', 'tool-123', {
      sort: 'highest',
      limit: 10,
    });

    expect(mockedApiRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        path: '/marketplace/tool/tool-123/reviews',
        query: { sort: 'highest', cursor: undefined, limit: 10 },
        security: 'bearer',
      })
    );
    expect(res).toEqual(mockResponse);
  });

  it('submits a review with auth bearer', async () => {
    const mockResponse = {
      success: true,
      message: 'Review submitted',
      review: {
        id: 'rev-1',
        rating: 5,
        title: 'Excellent',
        comment: 'Worked out of the box',
        is_verified_installer: true,
        created_at: '2026-11-22T00:00:00Z',
        updated_at: '2026-11-22T00:00:00Z',
        author: { id: 'user-1', handle: 'tester', display_name: 'Tester' },
      },
    };
    mockedApiRequest.mockResolvedValueOnce(mockResponse);

    const res = await marketplaceReviewsApi.submit('agent', 'agent-456', {
      rating: 5,
      title: 'Excellent',
      comment: 'Worked out of the box',
    });

    expect(mockedApiRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'POST',
        path: '/marketplace/agent/agent-456/reviews',
        body: { rating: 5, title: 'Excellent', comment: 'Worked out of the box' },
        security: 'bearer',
      })
    );
    expect(res).toEqual(mockResponse);
  });

  it('deletes own review with auth bearer', async () => {
    const mockResponse = { success: true, message: 'Review deleted' };
    mockedApiRequest.mockResolvedValueOnce(mockResponse);

    const res = await marketplaceReviewsApi.deleteMine('tool', 'tool-123');

    expect(mockedApiRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'DELETE',
        path: '/marketplace/tool/tool-123/reviews/mine',
        security: 'bearer',
      })
    );
    expect(res).toEqual(mockResponse);
  });
});

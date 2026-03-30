'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getToken, clearToken, authHeaders } from '@/lib/auth';

interface Feedback {
  _id: string;
  title: string;
  category: string;
  status: 'New' | 'In Review' | 'Resolved';
  ai_sentiment?: 'Positive' | 'Neutral' | 'Negative';
  ai_priority?: number;
  ai_summary?: string;
  ai_tags?: string[];
  ai_processed: boolean;
  createdAt: string;
  submitterName?: string;
}

const API = process.env.NEXT_PUBLIC_API_URL;

const SENTIMENT_COLORS: Record<string, string> = {
  Positive: 'bg-green-100 text-green-800',
  Neutral: 'bg-gray-100 text-gray-700',
  Negative: 'bg-red-100 text-red-800',
};

const STATUS_OPTIONS = ['New', 'In Review', 'Resolved'];

export default function Dashboard() {
  const router = useRouter();
  const [items, setItems] = useState<Feedback[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ category: '', status: '', sort: 'createdAt', search: '' });
  const [summary, setSummary] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(false);

  const fetchFeedback = useCallback(async () => {
    if (!getToken()) { router.push('/login'); return; }
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: '10', ...filters });
    Object.keys(filters).forEach(k => { if (!filters[k as keyof typeof filters]) params.delete(k); });
    try {
      const res = await fetch(`${API}/api/feedback?${params}`, { headers: authHeaders() });
      if (res.status === 401) { clearToken(); router.push('/login'); return; }
      const data = await res.json();
      setItems(data.data.items);
      setTotal(data.data.total);
      setPages(data.data.pages);
    } catch { /* handle silently */ }
    setLoading(false);
  }, [page, filters, router]);

  useEffect(() => { fetchFeedback(); }, [fetchFeedback]);

  const updateStatus = async (id: string, status: string) => {
    await fetch(`${API}/api/feedback/${id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    fetchFeedback();
  };

  const deleteItem = async (id: string) => {
    if (!confirm('Delete this feedback?')) return;
    await fetch(`${API}/api/feedback/${id}`, { method: 'DELETE', headers: authHeaders() });
    fetchFeedback();
  };

  const retrigger = async (id: string) => {
    await fetch(`${API}/api/feedback/${id}/retrigger`, { method: 'POST', headers: authHeaders() });
    fetchFeedback();
  };

  const fetchSummary = async () => {
    setSummaryLoading(true);
    const res = await fetch(`${API}/api/feedback/summary`, { headers: authHeaders() });
    const data = await res.json();
    setSummary(data.data.summary);
    setSummaryLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">FeedPulse Dashboard</h1>
          <p className="text-sm text-gray-500">{total} total submissions</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchSummary}
            className="text-sm bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-4 py-2 rounded-lg transition-colors"
          >
            {summaryLoading ? 'Generating...' : 'AI Weekly Summary'}
          </button>
          <button
            onClick={() => { clearToken(); router.push('/login'); }}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* AI Summary box */}
        {summary && (
          <div className="mb-6 p-4 bg-indigo-50 border border-indigo-200 rounded-xl text-sm text-indigo-900">
            <p className="font-medium mb-1">Weekly AI Summary</p>
            <p>{summary}</p>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-4 flex flex-wrap gap-3 items-center">
          <input
            placeholder="Search title or summary..."
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 flex-1 min-w-48 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={filters.search}
            onChange={e => { setFilters(f => ({ ...f, search: e.target.value })); setPage(1); }}
          />
          <select
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={filters.category}
            onChange={e => { setFilters(f => ({ ...f, category: e.target.value })); setPage(1); }}
          >
            <option value="">All categories</option>
            {['Bug', 'Feature Request', 'Improvement', 'Other'].map(c => <option key={c}>{c}</option>)}
          </select>
          <select
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={filters.status}
            onChange={e => { setFilters(f => ({ ...f, status: e.target.value })); setPage(1); }}
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
          </select>
          <select
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={filters.sort}
            onChange={e => setFilters(f => ({ ...f, sort: e.target.value }))}
          >
            <option value="createdAt">Sort: Newest</option>
            <option value="priority">Sort: Priority</option>
            <option value="sentiment">Sort: Sentiment</option>
          </select>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-400 text-sm">Loading...</div>
          ) : items.length === 0 ? (
            <div className="p-12 text-center text-gray-400 text-sm">No feedback found</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Title', 'Category', 'Sentiment', 'Priority', 'Status', 'Date', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {items.map(item => (
                  <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 truncate max-w-48">{item.title}</p>
                      {item.ai_summary && (
                        <p className="text-xs text-gray-400 truncate max-w-48 mt-0.5">{item.ai_summary}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{item.category}</td>
                    <td className="px-4 py-3">
                      {item.ai_sentiment ? (
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${SENTIMENT_COLORS[item.ai_sentiment]}`}>
                          {item.ai_sentiment}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-300">Processing...</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {item.ai_priority ? (
                        <span className={`font-bold text-sm ${item.ai_priority >= 8 ? 'text-red-600' : item.ai_priority >= 5 ? 'text-amber-600' : 'text-green-600'}`}>
                          {item.ai_priority}/10
                        </span>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        className="border border-gray-200 rounded-lg px-2 py-1 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={item.status}
                        onChange={e => updateStatus(item._id, e.target.value)}
                      >
                        {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        {!item.ai_processed && (
                          <button
                            onClick={() => retrigger(item._id)}
                            className="text-xs text-indigo-600 hover:text-indigo-800"
                          >
                            Re-analyze
                          </button>
                        )}
                        <button
                          onClick={() => deleteItem(item._id)}
                          className="text-xs text-red-400 hover:text-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
              <span>{total} results</span>
              <div className="flex gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}
                  className="px-3 py-1 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50 text-gray-700"
                >
                  Previous
                </button>
                <span className="px-3 py-1">Page {page} of {pages}</span>
                <button
                  disabled={page === pages}
                  onClick={() => setPage(p => p + 1)}
                  className="px-3 py-1 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50 text-gray-700"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
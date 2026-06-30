"use client";
import { useState, useEffect, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function Home() {
  const [requests, setRequests] = useState<any[]>([]);
  const [subject, setSubject] = useState('');
  const [requestText, setRequestText] = useState('');
  const [dueDate, setDueDate] = useState('');
  
  // Filtering and Sorting state
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'open', 'closed'
  const [sortBy, setSortBy] = useState('due_date'); // 'due_date', 'created_at'

  const fetchData = async () => {
    const { data } = await supabase.from('prayer_requests').select('*');
    if (data) setRequests(data);
  };

  useEffect(() => { fetchData(); }, []);

  // Computed list based on filters and sort
  const processedRequests = useMemo(() => {
    let filtered = [...requests];
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(r => r.status === statusFilter);
    }
    
    filtered.sort((a, b) => {
      if (sortBy === 'due_date') return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
    
    return filtered;
  }, [requests, statusFilter, sortBy]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await supabase.from('prayer_requests').insert([{ subject, request_text: requestText, due_date: dueDate }]);
    setSubject(''); setRequestText(''); setDueDate('');
    fetchData();
  };

  const toggleStatus = async (req: any) => {
    const newStatus = req.status === 'open' ? 'closed' : 'open';
    await supabase.from('prayer_requests').update({ status: newStatus }).eq('id', req.id);
    fetchData();
  };

  const handleDelete = async (id: number) => {
    await supabase.from('prayer_requests').delete().eq('id', id);
    fetchData();
  };

  return (
    <main className="p-8 bg-gray-50 min-h-screen max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Prayer Manager</h1>
      
      <form onSubmit={handleSubmit} className="mb-8 p-6 bg-white rounded-xl shadow-sm border space-y-3">
        <input className="w-full p-2 border rounded" placeholder="Who is this for?" value={subject} onChange={(e) => setSubject(e.target.value)} required />
        <textarea className="w-full p-2 border rounded" placeholder="Prayer request..." value={requestText} onChange={(e) => setRequestText(e.target.value)} required />
        <input type="date" className="w-full p-2 border rounded" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
        <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded">Save Prayer</button>
      </form>

      {/* Filter and Sort Controls */}
      <div className="flex gap-4 mb-6">
        <select onChange={(e) => setStatusFilter(e.target.value)} className="p-2 border rounded">
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
        </select>
        <select onChange={(e) => setSortBy(e.target.value)} className="p-2 border rounded">
          <option value="due_date">Sort by Due Date</option>
          <option value="created_at">Sort by Newest</option>
        </select>
      </div>

      <div className="grid gap-4">
        {processedRequests.map((req) => (
          <div key={req.id} className="p-4 bg-white border rounded-lg shadow-sm">
            <div className="flex justify-between items-start">
              <h2 className="font-bold text-lg">{req.subject}</h2>
              <button onClick={() => toggleStatus(req)} className={`px-2 py-1 rounded text-xs ${req.status === 'open' ? 'bg-green-100' : 'bg-gray-200'}`}>
                {req.status}
              </button>
            </div>
            <p className="text-gray-600 my-2">{req.request_text}</p>
            <div className="flex justify-between items-center text-sm text-gray-400">
              <span>Due: {req.due_date}</span>
              <button onClick={() => handleDelete(req.id)} className="text-red-500 hover:underline">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
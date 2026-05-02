export type Post = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  category: string;
  tags: string;
  status: string;
  coverImage: string;
  readingTime: number;
  createdAt: string;
  updatedAt: string;
};

export type Subscriber = {
  id: number;
  email: string;
  name: string;
  subscribedAt: string;
};

const base = '/api';

export const api = {
  getPosts: async (params?: { category?: string; tag?: string; status?: string }): Promise<Post[]> => {
    const q = new URLSearchParams();
    if (params?.category) q.set('category', params.category);
    if (params?.tag) q.set('tag', params.tag);
    if (params?.status) q.set('status', params.status);
    const res = await fetch(`${base}/posts?${q}`);
    return res.json();
  },
  getPost: async (slug: string): Promise<Post> => {
    const res = await fetch(`${base}/posts/${slug}`);
    return res.json();
  },
  createPost: async (data: Partial<Post>): Promise<Post> => {
    const res = await fetch(`${base}/posts`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    return res.json();
  },
  updatePost: async (id: number, data: Partial<Post>): Promise<Post> => {
    const res = await fetch(`${base}/posts/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    return res.json();
  },
  deletePost: async (id: number): Promise<void> => {
    await fetch(`${base}/posts/${id}`, { method: 'DELETE' });
  },
  getTags: async (): Promise<string[]> => {
    const res = await fetch(`${base}/tags`);
    return res.json();
  },
  subscribe: async (email: string, name: string) => {
    const res = await fetch(`${base}/subscribe`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, name }) });
    if (!res.ok) throw new Error('Already subscribed');
    return res.json();
  },
  getSubscribers: async (): Promise<Subscriber[]> => {
    const res = await fetch(`${base}/subscribers`);
    return res.json();
  },
  contact: async (name: string, email: string, message: string) => {
    const res = await fetch(`${base}/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, message }) });
    return res.json();
  },
  seed: async () => {
    const res = await fetch(`${base}/seed`, { method: 'POST' });
    return res.json();
  },
};

export function formatDate(iso: string) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

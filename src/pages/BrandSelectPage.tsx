import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { brandsService } from '../services/brands.service';
import type { Brand } from '../types/brand.types';
import { useAuth } from '../auth/AuthContext';

export default function BrandSelectPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await brandsService.list();
      setBrands(result);
    } catch {
      setError('Gagal memuat daftar brand.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    setError('');
    try {
      const created = await brandsService.create({ name: name.trim() });
      setName('');
      setBrands((prev) => [...prev, created]);
    } catch {
      setError('Gagal membuat brand.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0d0c12] p-6 text-white">
      <div className="mx-auto max-w-3xl">
        <header className="mb-10 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Brand kamu</h1>
            <p className="mt-1 text-sm text-gray-400">
              Pilih brand untuk hubungkan akun sosial dan buat jadwal.
            </p>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-400">
            <span>{user?.email}</span>
            <button
              onClick={logout}
              className="rounded-lg border border-white/10 px-3 py-2 hover:bg-white/5"
            >
              Logout
            </button>
          </div>
        </header>

        {error && (
          <p className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <section className="mb-8 rounded-2xl border border-white/10 bg-[#17151f] p-6">
          <h2 className="mb-3 text-lg font-semibold">Buat brand baru</h2>
          <form onSubmit={handleCreate} className="flex gap-3">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Nama brand"
              className="flex-1 rounded-lg border border-white/10 bg-[#0d0c12] px-4 py-2 outline-none focus:border-purple-500"
            />
            <button
              type="submit"
              disabled={creating || !name.trim()}
              className="rounded-lg bg-purple-600 px-5 py-2 font-semibold hover:bg-purple-500 disabled:opacity-50"
            >
              {creating ? 'Membuat...' : 'Buat'}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#17151f] p-6">
          <h2 className="mb-4 text-lg font-semibold">Daftar brand</h2>
          {loading ? (
            <p className="text-sm text-gray-400">Memuat...</p>
          ) : brands.length === 0 ? (
            <p className="text-sm text-gray-400">Belum ada brand.</p>
          ) : (
            <ul className="divide-y divide-white/10">
              {brands.map((brand) => (
                <li
                  key={brand.id}
                  className="flex items-center justify-between py-3"
                >
                  <div>
                    <p className="font-medium">{brand.name}</p>
                    <p className="text-xs text-gray-500">{brand.id}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        navigate(`/brand/${brand.id}/connections`)
                      }
                      className="rounded-lg border border-white/10 px-3 py-2 text-sm hover:bg-white/5"
                    >
                      Connections
                    </button>
                    <button
                      onClick={() => navigate(`/brand/${brand.id}/schedule`)}
                      className="rounded-lg bg-purple-600 px-3 py-2 text-sm font-semibold hover:bg-purple-500"
                    >
                      Create schedule
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

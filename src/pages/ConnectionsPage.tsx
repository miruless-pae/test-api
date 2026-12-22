import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { socialOauthService } from '../services/social-oauth.service';
import { socialAccountsService } from '../services/social-accounts.service';
import type { Platform, SocialAccount } from '../types/social.types';
import { useAuth } from '../auth/AuthContext';

const PLATFORMS: { key: Platform; label: string }[] = [
  { key: 'facebook', label: 'Facebook' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'threads', label: 'Threads' },
];

export default function ConnectionsPage() {
  const { brandId = '' } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [supported, setSupported] = useState<Platform[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<Platform | null>(null);
  const [error, setError] = useState('');

  // Backend me-redirect callback ke {FRONTEND_URL}/brand/:brandId/connections
  // dengan ?status=ok&platform=... — tampilkan notifikasi.
  const status = searchParams.get('status');
  const statusPlatform = searchParams.get('platform');
  const statusCount = searchParams.get('count');

  const load = async () => {
    setLoading(true);
    try {
      const [accountsResult, providersResult] = await Promise.all([
        socialAccountsService.list(brandId),
        socialOauthService.providers().catch(() => [] as Platform[]),
      ]);
      setAccounts(accountsResult);
      setSupported(providersResult);
    } catch {
      setError('Gagal memuat koneksi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandId]);

  const handleConnect = async (platform: Platform) => {
    setProcessing(platform);
    setError('');
    try {
      const result = await socialOauthService.startConnect(platform, brandId);
      window.location.assign(result.url);
    } catch {
      setError(`Gagal memulai koneksi ${platform}.`);
      setProcessing(null);
    }
  };

  const handleDisconnect = async (account: SocialAccount) => {
    const confirmed = window.confirm(
      `Putuskan ${account.accountName} dari ${account.platform}?`,
    );
    if (!confirmed) return;
    setProcessing(account.platform);
    try {
      await socialAccountsService.disconnect(account.id);
      await load();
    } catch {
      setError('Gagal memutuskan koneksi.');
    } finally {
      setProcessing(null);
    }
  };

  const accountsByPlatform = (platform: Platform) =>
    accounts.filter((a) => a.platform === platform);

  return (
    <main className="min-h-screen bg-[#0d0c12] p-6 text-white">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Connections</h1>
            <p className="mt-1 text-sm text-gray-400">
              Kelola akun sosial brand ini. Masuk sebagai {user?.email}.
            </p>
          </div>
          <Link
            to="/"
            className="rounded-lg border border-white/10 px-4 py-2 text-sm hover:bg-white/5"
          >
            Back
          </Link>
        </header>

        {status === 'ok' && (
          <div className="mb-6 rounded-lg border border-green-500/40 bg-green-500/10 p-3 text-sm text-green-300">
            Koneksi {statusPlatform ?? ''} berhasil — {statusCount ?? 0} akun
            terhubung.
          </div>
        )}
        {error && (
          <div className="mb-6 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <section className="space-y-4">
          {PLATFORMS.map(({ key, label }) => {
            const isSupported = supported.includes(key);
            const platformAccounts = accountsByPlatform(key);
            const connected = platformAccounts.some(
              (a) => a.status === 'connected',
            );

            return (
              <div
                key={key}
                className="rounded-2xl border border-white/10 bg-[#17151f] p-6"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">{label}</h2>
                    <p className="mt-1 text-sm text-gray-400">
                      {isSupported
                        ? connected
                          ? 'Akun terhubung.'
                          : 'Belum terhubung.'
                        : 'Backend belum mengkonfigurasi OAuth untuk platform ini.'}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      connected
                        ? 'bg-green-500/10 text-green-400'
                        : 'bg-yellow-500/10 text-yellow-400'
                    }`}
                  >
                    {connected ? 'Connected' : 'Disconnected'}
                  </span>
                </div>

                {platformAccounts.length > 0 && (
                  <ul className="mt-5 divide-y divide-white/10 border-t border-white/10">
                    {platformAccounts.map((account) => (
                      <li
                        key={account.id}
                        className="flex items-center justify-between py-3 text-sm"
                      >
                        <div>
                          <p className="font-medium">{account.accountName}</p>
                          <p className="text-xs text-gray-500">
                            {account.accountId} · {account.status}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDisconnect(account)}
                          disabled={processing === key}
                          className="rounded-lg border border-red-500/30 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                        >
                          Disconnect
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-5">
                  <button
                    onClick={() => handleConnect(key)}
                    disabled={!isSupported || processing === key || loading}
                    className="rounded-lg bg-purple-600 px-5 py-3 font-semibold hover:bg-purple-500 disabled:opacity-50"
                  >
                    {processing === key
                      ? 'Mengarahkan...'
                      : connected
                        ? `Tambah akun ${label} lain`
                        : `Connect ${label}`}
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </main>
  );
}

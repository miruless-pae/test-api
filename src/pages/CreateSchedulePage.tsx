import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { socialAccountsService } from '../services/social-accounts.service';
import { storageService } from '../services/storage.service';
import { mediaService } from '../services/media.service';
import { schedulesService } from '../services/schedules.service';
import type { PostType, SocialAccount } from '../types/social.types';

function defaultScheduleValue() {
  const d = new Date(Date.now() + 10 * 60 * 1000);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function CreateSchedulePage() {
  const { brandId = '' } = useParams();

  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [title, setTitle] = useState('Test schedule from vibr-fe');
  const [caption, setCaption] = useState(
    'Orbit ungu. Kilau mint. ✦\nTest publish lewat vibr-fe.\n#IdeSegar #Desain',
  );
  const [postType, setPostType] = useState<PostType>('post');
  const [scheduledAt, setScheduledAt] = useState(defaultScheduleValue());
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const result = await socialAccountsService.list(brandId);
        setAccounts(result.filter((a) => a.status === 'connected'));
      } catch {
        setError('Gagal memuat akun sosial.');
      } finally {
        setLoadingAccounts(false);
      }
    })();
  }, [brandId]);

  const toggleAccount = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const canSubmit = useMemo(
    () => selectedIds.length > 0 && !!title.trim() && !submitting,
    [selectedIds, title, submitting],
  );

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError('');
    setSuccess('');
    setProgress('');

    try {
      // 1. Upload file (opsional).
      let mediaAssetId: string | null = null;
      if (file) {
        setProgress('Membuat upload intent...');
        const intent = await storageService.createUploadIntent(brandId, {
          filename: file.name,
          mimeType: file.type || 'application/octet-stream',
          size: file.size,
        });

        setProgress('Mengunggah ke storage...');
        await storageService.upload(intent, file);

        setProgress('Mendaftarkan media...');
        const media = await mediaService.register(brandId, {
          storageKey: intent.storageKey,
          filename: file.name,
          mimeType: file.type || 'application/octet-stream',
          size: file.size,
          type: file.type.startsWith('video/') ? 'video' : 'image',
        });
        mediaAssetId = media.id;
      }

      // 2. Buat schedule per akun terpilih.
      setProgress('Membuat jadwal...');
      const iso = new Date(scheduledAt).toISOString();
      let created = 0;
      const failed: string[] = [];
      for (const accountId of selectedIds) {
        try {
          await schedulesService.create(brandId, {
            socialAccountId: accountId,
            title: title.trim(),
            caption: caption.trim(),
            postType,
            scheduledAt: iso,
            mediaAssetIds: mediaAssetId ? [mediaAssetId] : [],
          });
          created++;
        } catch (apiError) {
          const name = accounts.find((a) => a.id === accountId)?.accountName ?? accountId;
          failed.push(`${name}: ${(apiError as Error).message}`);
        }
      }

      setProgress('');
      if (created > 0) {
        setSuccess(`Berhasil membuat ${created} jadwal.`);
      }
      if (failed.length > 0) {
        setError(failed.join('\n'));
      }
    } catch (apiError) {
      setProgress('');
      setError((apiError as Error).message ?? 'Gagal membuat jadwal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0d0c12] p-6 text-white">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">New Schedule</h1>
            <p className="mt-1 text-sm text-gray-400">
              Upload media, tulis caption, pilih waktu — semua langsung ke backend.
            </p>
          </div>
          <Link
            to={`/brand/${brandId}/connections`}
            className="rounded-lg border border-white/10 px-4 py-2 text-sm hover:bg-white/5"
          >
            Connections
          </Link>
        </header>

        {error && (
          <pre className="mb-4 whitespace-pre-wrap rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </pre>
        )}
        {success && (
          <div className="mb-4 rounded-lg border border-green-500/40 bg-green-500/10 p-3 text-sm text-green-300">
            {success}
          </div>
        )}
        {progress && (
          <div className="mb-4 rounded-lg border border-white/10 bg-[#17151f] p-3 text-sm text-gray-300">
            {progress}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-white/10 bg-[#17151f] p-6"
        >
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Media (opsional)
            </label>
            <input
              type="file"
              accept="image/*,video/*"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              className="block w-full rounded-lg border border-white/10 bg-[#0d0c12] px-4 py-2 text-sm"
            />
            {file && (
              <p className="mt-2 text-xs text-gray-500">
                {file.name} · {(file.size / 1024).toFixed(1)} KB · {file.type}
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Title
            </label>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="block w-full rounded-lg border border-white/10 bg-[#0d0c12] px-4 py-2 outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Caption
            </label>
            <textarea
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              rows={5}
              className="block w-full rounded-lg border border-white/10 bg-[#0d0c12] px-4 py-2 outline-none focus:border-purple-500"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Content type
              </label>
              <div className="flex gap-2">
                {(['post', 'reel', 'story'] as PostType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setPostType(type)}
                    className={`rounded-lg border px-4 py-2 text-sm capitalize ${
                      postType === type
                        ? 'border-purple-500 bg-purple-600 text-white'
                        : 'border-white/10 text-gray-300 hover:bg-white/5'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Scheduled at (local time)
              </label>
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(event) => setScheduledAt(event.target.value)}
                className="block w-full rounded-lg border border-white/10 bg-[#0d0c12] px-4 py-2 outline-none focus:border-purple-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Target accounts ({selectedIds.length} selected)
            </label>
            {loadingAccounts ? (
              <p className="text-sm text-gray-500">Memuat akun...</p>
            ) : accounts.length === 0 ? (
              <p className="text-sm text-gray-500">
                Belum ada akun terhubung. Buka Connections dulu.
              </p>
            ) : (
              <ul className="space-y-2">
                {accounts.map((account) => (
                  <li key={account.id}>
                    <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 bg-[#0d0c12] p-3 hover:border-purple-500/50">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(account.id)}
                        onChange={() => toggleAccount(account.id)}
                        className="h-4 w-4 accent-purple-500"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium">
                          {account.accountName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {account.platform} · {account.accountId}
                        </p>
                      </div>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full rounded-lg bg-purple-600 px-5 py-3 font-semibold hover:bg-purple-500 disabled:opacity-50"
          >
            {submitting ? 'Memproses...' : 'Schedule'}
          </button>
        </form>
      </div>
    </main>
  );
}

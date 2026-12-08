'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { parseCricHeroesMessage } from '@/lib/parser/cricheroesParser';
import {
  Opportunity,
  OpportunityStatus,
  RequirementType,
} from '@/types/opportunity';
import {
  Sparkles,
  CheckCircle2,
  Trash2,
  LogOut,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  Eye,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [rawPaste, setRawPaste] = useState('');
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);

  // Structured Form State
  const [title, setTitle] = useState('');
  const [organizerName, setOrganizerName] = useState('');
  const [tournamentName, setTournamentName] = useState('');
  const [requirementType, setRequirementType] =
    useState<RequirementType>('Umpire');
  const [matchDate, setMatchDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState('Full Day (2 Matches)');
  const [groundName, setGroundName] = useState('');
  const [city, setCity] = useState('Pune');
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [umpiresRequired, setUmpiresRequired] = useState<number>(1);
  const [matchFormat, setMatchFormat] = useState('T20 (20 Overs)');
  const [contactNumber, setContactNumber] = useState('');
  const [instructions, setInstructions] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');

  async function loadOpportunities() {
    setLoadingList(true);
    const { data } = await supabase
      .from('opportunities')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) setOpportunities(data as Opportunity[]);
    setLoadingList(false);
  }

  useEffect(() => {
    loadOpportunities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  }

  function handleAutoArrange() {
    if (!rawPaste.trim()) return;
    const parsed = parseCricHeroesMessage(rawPaste);

    setTitle(parsed.title);
    setOrganizerName(parsed.organizer_name);
    setTournamentName(parsed.tournament_name);
    setRequirementType(parsed.requirement_type);
    setMatchDate(parsed.match_date);
    setStartTime(parsed.start_time);
    setDuration(parsed.duration);
    setGroundName(parsed.ground_name);
    setCity(parsed.city);
    setPaymentAmount(parsed.payment_amount);
    setUmpiresRequired(parsed.umpires_required);
    setMatchFormat(parsed.match_format);
    setContactNumber(parsed.contact_number);
    setSourceUrl(parsed.source_url);

    // Duplicate check on CricHeroes URL
    if (parsed.source_url) {
      const existing = opportunities.find(
        (o) => o.source_url && o.source_url === parsed.source_url
      );
      if (existing) {
        setDuplicateWarning(
          `Duplicate CricHeroes link detected! Already posted as "${existing.title}".`
        );
      } else {
        setDuplicateWarning(null);
      }
    } else {
      setDuplicateWarning(null);
    }

    showToast('Auto-arranged! Verify Ground, Fee & Contact below.');
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const { error } = await supabase.from('opportunities').insert([
      {
        title: title.trim(),
        organizer_name: organizerName.trim(),
        tournament_name: tournamentName.trim() || null,
        requirement_type: requirementType,
        match_date: matchDate,
        start_time: startTime.trim() || null,
        duration: duration.trim(),
        ground_name: groundName.trim(),
        city: city.trim(),
        state: 'Maharashtra',
        payment_amount: Number(paymentAmount) || 0,
        currency: 'INR',
        umpires_required: Number(umpiresRequired) || 1,
        match_format: matchFormat.trim() || null,
        contact_number: contactNumber.trim() || null,
        instructions: instructions.trim() || null,
        source_url: sourceUrl.trim() || null,
        original_message: rawPaste.trim() || null,
        status: 'Open',
        is_published: true,
      },
    ]);

    setSaving(false);

    if (error) {
      showToast(`Error: ${error.message}`);
      return;
    }

    showToast('Published live to OFFICIATEX!');
    setRawPaste('');
    setTitle('');
    setOrganizerName('');
    setTournamentName('');
    setGroundName('');
    setPaymentAmount(0);
    setContactNumber('');
    setInstructions('');
    setSourceUrl('');
    setDuplicateWarning(null);
    loadOpportunities();
  }

  async function handleStatusChange(id: string, newStatus: OpportunityStatus) {
    await supabase
      .from('opportunities')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', id);
    loadOpportunities();
    showToast(`Status updated to ${newStatus}`);
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this posting permanently?')) return;
    await supabase.from('opportunities').delete().eq('id', id);
    loadOpportunities();
    showToast('Opportunity deleted.');
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#090d16]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-emerald-400" />
            <span className="text-base font-extrabold text-white">
              OFFICIATEX <span className="text-emerald-400">ADMIN</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-500/40"
            >
              <Eye className="h-3.5 w-3.5" />
              View Live Board
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-slate-900 px-4 py-3 text-xs font-bold text-emerald-300 shadow-2xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-12">
        {/* Left: Paste-to-Auto-Arrange & Form */}
        <section className="space-y-6 lg:col-span-7">
          {/* Step 1: Paste Box */}
          <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-emerald-400">
                1. Paste CricHeroes / WhatsApp Message
              </h2>
              <button
                type="button"
                onClick={handleAutoArrange}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
              >
                <Sparkles className="h-3.5 w-3.5" />
                AUTO ARRANGE
              </button>
            </div>

            <textarea
              rows={4}
              value={rawPaste}
              onChange={(e) => setRawPaste(e.target.value)}
              placeholder="Paste raw CricHeroes requirement share text or WhatsApp message here..."
              className="mt-3 w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs leading-relaxed text-slate-200 placeholder-slate-600 outline-none focus:border-emerald-500"
            />

            {duplicateWarning && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {duplicateWarning}
              </div>
            )}
          </div>

          {/* Step 2: Verify & Publish Form */}
          <form
            onSubmit={handlePublish}
            className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5"
          >
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
              2. Verify Details &amp; Publish Live
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-400">
                  Post Headline *
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Umpire Required — Pune Premier League"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400">
                  Organizer Name *
                </label>
                <input
                  required
                  value={organizerName}
                  onChange={(e) => setOrganizerName(e.target.value)}
                  placeholder="Organizer / Club Name"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400">
                  Official Role *
                </label>
                <select
                  value={requirementType}
                  onChange={(e) =>
                    setRequirementType(e.target.value as RequirementType)
                  }
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                >
                  <option value="Umpire">Umpire</option>
                  <option value="Scorer">Scorer</option>
                  <option value="Commentator">Commentator</option>
                  <option value="Match Referee">Match Referee</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400">
                  Match Date *
                </label>
                <input
                  type="date"
                  required
                  value={matchDate}
                  onChange={(e) => setMatchDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400">
                  Start Time &amp; Duration *
                </label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <input
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    placeholder="07:30 AM"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                  />
                  <input
                    required
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="2 Matches"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400">
                  Ground / Venue Name *
                </label>
                <input
                  required
                  value={groundName}
                  onChange={(e) => setGroundName(e.target.value)}
                  placeholder="e.g. Walke Sports Ground, Bhosari"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400">
                  City (Maharashtra) *
                </label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Pune"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400">
                  Match Fee (₹ INR) *
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(Number(e.target.value))}
                  placeholder="1500"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400">
                  Officials Needed &amp; Format
                </label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={1}
                    value={umpiresRequired}
                    onChange={(e) => setUmpiresRequired(Number(e.target.value))}
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                  />
                  <input
                    value={matchFormat}
                    onChange={(e) => setMatchFormat(e.target.value)}
                    placeholder="20 Overs"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400">
                  Organizer Mobile (10-digit)
                </label>
                <input
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="98XXXXXXXX"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400">
                  CricHeroes Link (Optional)
                </label>
                <input
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://cricheroes.com/..."
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-400">
                  Extra Instructions (Dress code, food, travel allowance)
                </label>
                <input
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="e.g. White uniform compulsory, breakfast & lunch included"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
            >
              {saving ? 'Publishing...' : 'Confirm & Publish Opportunity'}
            </button>
          </form>
        </section>

        {/* Right: Manage Existing Postings */}
        <section className="space-y-4 lg:col-span-5">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-300">
            Active &amp; Past Postings ({opportunities.length})
          </h2>

          {loadingList ? (
            <div className="h-40 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50" />
          ) : opportunities.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center text-xs text-slate-400">
              No postings yet. Paste a CricHeroes requirement on the left to
              publish your first listing!
            </div>
          ) : (
            <div className="space-y-3">
              {opportunities.map((opp) => (
                <div
                  key={opp.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        {opp.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {opp.city} • {opp.match_date} • ₹{opp.payment_amount}
                      </p>
                    </div>

                    <button
                      onClick={() => handleDelete(opp.id)}
                      title="Delete posting"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                    <select
                      value={opp.status}
                      onChange={(e) =>
                        handleStatusChange(
                          opp.id,
                          e.target.value as OpportunityStatus
                        )
                      }
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-200 outline-none focus:border-emerald-500"
                    >
                      <option value="Open">Status: Open</option>
                      <option value="Filled">Status: Filled</option>
                      <option value="Cancelled">Status: Cancelled</option>
                      <option value="Expired">Status: Expired</option>
                    </select>

                    {opp.source_url && (
                      <a
                        href={opp.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:underline"
                      >
                        Source <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

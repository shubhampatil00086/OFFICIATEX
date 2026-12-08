'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Opportunity } from '@/types/opportunity';
import {
  Calendar,
  Clock,
  MapPin,
  IndianRupee,
  ShieldCheck,
  Search,
  Phone,
  ExternalLink,
  Users,
  Filter,
  Award,
} from 'lucide-react';

export default function PublicBoardPage() {
  const supabase = useMemo(() => createClient(), []);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  const [selectedRole, setSelectedRole] = useState('All');

  useEffect(() => {
    async function fetchOpportunities() {
      setLoading(true);
      const { data, error } = await supabase
        .from('opportunities')
        .select('*')
        .eq('is_published', true)
        .order('match_date', { ascending: true });

      if (!error && data) {
        setOpportunities(data as Opportunity[]);
      }
      setLoading(false);
    }

    fetchOpportunities();
  }, [supabase]);

  const cities = useMemo(() => {
    const unique = Array.from(new Set(opportunities.map((o) => o.city))).sort();
    return ['All', ...unique];
  }, [opportunities]);

  const filtered = useMemo(() => {
    return opportunities.filter((opp) => {
      const matchesCity = selectedCity === 'All' || opp.city === selectedCity;
      const matchesRole =
        selectedRole === 'All' || opp.requirement_type === selectedRole;
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        opp.title.toLowerCase().includes(q) ||
        opp.ground_name.toLowerCase().includes(q) ||
        opp.city.toLowerCase().includes(q) ||
        opp.organizer_name.toLowerCase().includes(q) ||
        (opp.tournament_name && opp.tournament_name.toLowerCase().includes(q));
      return matchesCity && matchesRole && matchesQuery;
    });
  }, [opportunities, selectedCity, selectedRole, searchQuery]);

  const formatDate = (dateStr: string) => {
    const parsed = new Date(`${dateStr}T00:00:00`);
    return parsed.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090d16]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-white">
                OFFICIATE<span className="text-emerald-400">X</span>
              </h1>
              <p className="text-xs text-slate-400">
                Maharashtra Cricket Officials Board
              </p>
            </div>
          </div>

          <Link
            href="/admin"
            className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-emerald-400"
          >
            Admin Portal
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="border-b border-slate-800/60 bg-gradient-to-b from-emerald-950/20 to-transparent">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <Award className="h-3.5 w-3.5" />
            Verified Match Requirements • Maharashtra
          </div>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Live Cricket Umpiring &amp; Official Openings
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
            Direct tournament postings across Pune, Mumbai, Nashik, Nagpur, and
            Kolhapur. Check match fees, ground details, and contact organizers
            directly.
          </p>

          {/* Search & Filters */}
          <div className="mt-6 grid gap-3 sm:grid-cols-12">
            <div className="relative sm:col-span-6">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ground, tournament, city, or organizer..."
                className="w-full rounded-xl border border-slate-800 bg-slate-900/90 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500"
              />
            </div>

            <div className="relative sm:col-span-3">
              <MapPin className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-900/90 py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-emerald-500"
              >
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city === 'All' ? 'All Cities (MH)' : city}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative sm:col-span-3">
              <Filter className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-900/90 py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-emerald-500"
              >
                <option value="All">All Official Roles</option>
                <option value="Umpire">Umpire</option>
                <option value="Scorer">Scorer</option>
                <option value="Commentator">Commentator</option>
                <option value="Match Referee">Match Referee</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Main Board */}
      <main className="mx-auto max-w-6xl px-4 py-8">
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-56 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-12 text-center">
            <p className="text-base font-semibold text-slate-200">
              No matching opportunities right now
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Try clearing your filters or check back soon for new postings.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filtered.map((opp) => (
              <article
                key={opp.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition hover:border-emerald-500/40"
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-400 ring-1 ring-emerald-500/30">
                        {opp.requirement_type}
                      </span>
                      <span
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                          opp.status === 'Open'
                            ? 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/30'
                            : 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30'
                        }`}
                      >
                        {opp.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 rounded-lg bg-slate-950 px-3 py-1 text-sm font-extrabold text-emerald-400 ring-1 ring-slate-800">
                      <IndianRupee className="h-3.5 w-3.5" />
                      {opp.payment_amount > 0
                        ? `${opp.payment_amount.toLocaleString('en-IN')}`
                        : 'Negotiable'}
                    </div>
                  </div>

                  {/* Title & Organizer */}
                  <h3 className="mt-3 text-lg font-bold text-white">
                    {opp.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Organizer:{' '}
                    <span className="font-medium text-slate-200">
                      {opp.organizer_name}
                    </span>
                    {opp.match_format ? ` • ${opp.match_format}` : ''}
                  </p>

                  {/* Key Info Grid */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3 text-xs text-slate-300">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{formatDate(opp.match_date)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 shrink-0 text-emerald-400" />
                      <span>
                        {opp.start_time ? `${opp.start_time} • ` : ''}
                        {opp.duration}
                      </span>
                    </div>
                    <div className="col-span-2 flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>
                        {opp.ground_name}, <strong className="text-white">{opp.city}</strong>
                      </span>
                    </div>
                    <div className="col-span-2 flex items-center gap-2">
                      <Users className="h-4 w-4 shrink-0 text-emerald-400" />
                      <span>
                        {opp.umpires_required}{' '}
                        {opp.requirement_type}
                        {opp.umpires_required > 1 ? 's' : ''} Needed
                      </span>
                    </div>
                  </div>

                  {opp.instructions && (
                    <p className="mt-3 text-xs leading-relaxed text-slate-400">
                      {opp.instructions}
                    </p>
                  )}
                </div>

                {/* Action Footer */}
                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-4">
                  {opp.contact_number && (
                    <>
                      <a
                        href={`tel:+91${opp.contact_number}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        Call Organizer
                      </a>
                      <a
                        href={`https://wa.me/91${opp.contact_number}?text=${encodeURIComponent(
                          `Hi ${opp.organizer_name}, I saw your ${opp.requirement_type} requirement for ${opp.title} (${opp.match_date}) on OFFICIATEX and would like to apply.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/20"
                      >
                        WhatsApp
                      </a>
                    </>
                  )}

                  {opp.source_url && (
                    <a
                      href={opp.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-slate-600"
                    >
                      CricHeroes
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

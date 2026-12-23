import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  HiOutlineCheck,
  HiOutlineChevronRight,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlineGift,
  HiOutlineHeart,
  HiOutlineMagnifyingGlass,
  HiOutlineSparkles,
} from 'react-icons/hi2';
import { updateSiteSettingsApi } from '../../api/marketingApi.js';
import { getActiveFestivalApi } from '../../api/festivalApi.js';
import Toggle from '../common/Toggle.jsx';
import { HOMEPAGE_SECTIONS as SECTIONS } from '../../utils/homepageSections.js';

const ManagementOverview = ({ settings, onRefresh }) => {
  const [localSettings, setLocalSettings] = useState(settings);
  const [activeFestival, setActiveFestival] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [savedSection, setSavedSection] = useState(null);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  useEffect(() => {
    loadActiveFestival();
  }, []);

  const loadActiveFestival = async () => {
    try {
      const { data } = await getActiveFestivalApi().catch(() => ({ data: { data: { festival: null } } }));
      setActiveFestival(data.data.festival);
    } catch (error) {
      console.error('Failed to load festival:', error);
      toast.error('Failed to load active festival');
    }
  };

  const handleToggleSection = async (sectionKey) => {
    if (!localSettings) return;

    const homepageConfig = localSettings.homepageConfig || {};
    const newConfig = {
      ...homepageConfig,
      [sectionKey]: !homepageConfig[sectionKey],
    };

    setIsSaving(true);
    try {
      await updateSiteSettingsApi({ homepageConfig: newConfig });
      setLocalSettings(prev => ({ ...prev, homepageConfig: newConfig }));
      setSavedSection(sectionKey);
      // Clear the "Saved" badge shortly after so it doesn't linger forever
      setTimeout(() => setSavedSection(null), 2000);
      onRefresh?.();
    } catch (error) {
      console.error('Failed to update settings:', error);
      toast.error(error.response?.data?.message || 'Failed to update settings');
    } finally {
      setIsSaving(false);
    }
  };

  const isSectionVisible = (sectionKey) => {
    return localSettings?.homepageConfig?.[sectionKey] !== false;
  };

  const visibleCount = useMemo(
    () => SECTIONS.filter(section => isSectionVisible(section.key)).length,
    [localSettings]
  );

  const filteredSections = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return SECTIONS.filter(section => {
      const visible = isSectionVisible(section.key);
      const matchesFilter =
        filter === 'all' ||
        (filter === 'visible' && visible) ||
        (filter === 'hidden' && !visible);
      const matchesSearch =
        !normalizedQuery ||
        section.label.toLowerCase().includes(normalizedQuery) ||
        section.description?.toLowerCase().includes(normalizedQuery);

      return matchesFilter && matchesSearch;
    });
  }, [localSettings, searchQuery, filter]);

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#7f1d1d] via-[#be123c] to-[#ec4899] p-6 text-white shadow-[0_24px_60px_-28px_rgba(190,18,60,0.8)] sm:p-8">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-24 left-1/3 h-52 w-52 rounded-full bg-[#fda4af]/25 blur-3xl" />
          <HiOutlineHeart className="absolute right-[18%] top-7 h-8 w-8 animate-valentine-heart text-pink-100/50" />
          <HiOutlineHeart className="absolute bottom-8 right-10 h-5 w-5 animate-valentine-heart-delayed text-pink-100/40" />
          <HiOutlineSparkles className="absolute left-[42%] top-10 h-6 w-6 animate-pulse text-pink-100/60" />
        </div>

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-pink-100 backdrop-blur">
              <HiOutlineHeart className="h-4 w-4 fill-current" />
              Valentine storefront
            </div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Make every gift feel unforgettable
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-pink-50/85 sm:text-base">
              Shape a romantic homepage experience, then switch sections live without interrupting customers.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:flex">
            <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur transition-transform duration-300 hover:-translate-y-1">
              <p className="text-2xl font-bold">{visibleCount}</p>
              <p className="mt-1 text-xs text-pink-100/80">Sections live</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur transition-transform duration-300 hover:-translate-y-1">
              <p className="text-2xl font-bold">{SECTIONS.length - visibleCount}</p>
              <p className="mt-1 text-xs text-pink-100/80">Sections hidden</p>
            </div>
          </div>
        </div>
      </section>

      {activeFestival ? (
        <div className="group relative overflow-hidden rounded-2xl border border-rose-200/70 bg-gradient-to-r from-rose-50 via-pink-50 to-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
          <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-rose-200/40 blur-2xl transition-transform duration-500 group-hover:scale-125" />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-300/40">
                <HiOutlineGift size={24} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-rose-950">Active campaign: {activeFestival.name}</p>
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  </span>
                </div>
                <p className="mt-1 text-sm text-rose-900/60">
                  {new Date(activeFestival.startDate).toLocaleDateString()} – {new Date(activeFestival.endDate).toLocaleDateString()}
                </p>
              </div>
            </div>
            <Link
              to={`/festivals/${activeFestival._id}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-200 transition-all hover:-translate-y-0.5 hover:bg-rose-700 hover:shadow-lg"
            >
              Edit campaign
              <HiOutlineChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-rose-200 bg-gradient-to-r from-rose-50/60 to-pink-50/60 p-5">
          <div className="flex items-center gap-3 text-rose-900/70">
            <HiOutlineHeart className="h-5 w-5 text-rose-500" />
            <p className="text-sm">No Valentine campaign is active. Create one to give the homepage a seasonal spotlight.</p>
          </div>
        </div>
      )}

      {/* Section Visibility */}
      <div className="overflow-hidden rounded-[2rem] border border-rose-100 bg-white shadow-sm">
        <div className="border-b border-rose-100 bg-gradient-to-r from-rose-50/80 to-pink-50/40 p-5 sm:p-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <h3 className="text-xl font-bold text-rose-950">Homepage sections</h3>
              <p className="mt-1 text-sm text-rose-900/60">
                Choose what customers see, with changes saved instantly.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="relative block">
                <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-rose-400" />
                <input
                  value={searchQuery}
                  onChange={event => setSearchQuery(event.target.value)}
                  placeholder="Search sections..."
                  className="h-10 w-full rounded-xl border border-rose-200 bg-white pl-9 pr-3 text-sm text-rose-950 outline-none transition-all placeholder:text-rose-900/35 focus:border-rose-400 focus:ring-4 focus:ring-rose-100 sm:w-52"
                />
              </label>
              <div className="flex rounded-xl bg-rose-100/70 p-1">
                {['all', 'visible', 'hidden'].map(option => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setFilter(option)}
                    className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold capitalize transition-all ${
                      filter === option
                        ? 'bg-white text-rose-700 shadow-sm'
                        : 'text-rose-900/55 hover:text-rose-700'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-3 p-4 sm:p-6 md:grid-cols-2">
          {filteredSections.map((section, index) => {
            const visible = isSectionVisible(section.key);
            const justSaved = savedSection === section.key;

            return (
              <div
                key={section.key}
                className={`group relative overflow-hidden rounded-2xl border p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                  visible
                    ? 'border-rose-100 bg-gradient-to-br from-white to-rose-50/60 hover:border-rose-200'
                    : 'border-ink/10 bg-surface/70'
                }`}
                style={{ animationDelay: `${index * 45}ms` }}
              >
                {justSaved && (
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                    <HiOutlineCheck className="h-3 w-3" />
                    Saved
                  </span>
                )}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-110 ${
                        visible
                          ? 'bg-gradient-to-br from-rose-500 to-pink-500 text-white shadow-md shadow-rose-200'
                          : 'bg-ink/10 text-ink/40'
                      }`}
                    >
                      {visible ? <HiOutlineEye size={19} /> : <HiOutlineEyeSlash size={19} />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">{section.label}</p>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-ink/55">{section.description}</p>
                    </div>
                  </div>
                  <Toggle
                    checked={visible}
                    onChange={() => handleToggleSection(section.key)}
                    disabled={isSaving}
                    label=""
                  />
                </div>
              </div>
            );
          })}
        </div>

        {filteredSections.length === 0 && (
          <div className="p-10 text-center">
            <HiOutlineMagnifyingGlass className="mx-auto h-8 w-8 text-rose-300" />
            <p className="mt-3 font-semibold text-rose-950">No matching sections</p>
            <p className="mt-1 text-sm text-rose-900/55">Try another search or filter.</p>
          </div>
        )}
      </div>

      {/* Tips */}
      <div className="rounded-[2rem] border border-rose-100 bg-gradient-to-br from-white to-rose-50/70 p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
            <HiOutlineSparkles className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-semibold text-rose-950">Valentine launch tips</h4>
            <p className="text-xs text-rose-900/55">A few details that help the campaign feel special.</p>
          </div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[
            'Keep hero, featured gifts, and recipient sections visible.',
            'Use a campaign banner with a clear gift-shopping call to action.',
            'Hidden sections keep their content and can return anytime.',
            'Live changes are synchronized across the customer website.',
          ].map(tip => (
            <div key={tip} className="flex items-start gap-3 rounded-xl bg-white/80 p-3 text-sm text-rose-950/70 shadow-sm">
              <HiOutlineCheck className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              {tip}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ManagementOverview;
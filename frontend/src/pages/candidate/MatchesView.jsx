import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  Briefcase, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Download, 
  ExternalLink, 
  BookOpen, 
  RefreshCw, 
  ChevronRight, 
  Sparkles,
  Layers,
  Building,
  MapPin,
  Search,
  Filter,
  X,
  Clock,
  DollarSign,
  Award,
  ArrowRight,
  RotateCcw
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/ui/PageHeader';
import matchService from '../../services/match.service';

const ITEMS_PER_PAGE = 6;

export default function MatchesView() {
  const [rankedJobs, setRankedJobs] = useState([]);
  const [hasProfileSkills, setHasProfileSkills] = useState(true);
  const [selectedJobMatch, setSelectedJobMatch] = useState(null);
  const [matchDetails, setMatchDetails] = useState(null);
  const [learningResources, setLearningResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  // Search, Filter, and Sort states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedExperience, setSelectedExperience] = useState('All');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [sortBy, setSortBy] = useState('relevance'); // 'relevance' | 'newest' | 'score'
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  const fetchRankedJobs = async () => {
    try {
      setLoading(true);
      const data = await matchService.getRankedJobs();
      if (data.success) {
        setRankedJobs(data.rankedJobs || []);
        const profileReady = data.hasProfileSkills !== false; // true when backend confirms skills exist
        setHasProfileSkills(profileReady);
        // Auto-select first job only when candidate has confirmed skills and a matchId is available
        if (profileReady && data.rankedJobs && data.rankedJobs.length > 0 && !selectedJobMatch) {
          handleSelectMatch(data.rankedJobs[0]);
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load ranked jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRankedJobs();
  }, []);

  const handleSelectMatch = async (item) => {
    setSelectedJobMatch(item);
    if (!item.job?._id) return;

    // If candidate has no confirmed skills, don't attempt a match API call — the banner already explains it.
    if (!hasProfileSkills) {
      setMatchDetails(null);
      setLearningResources([]);
      return;
    }

    try {
      setDetailsLoading(true);
      // Either retrieve by existing matchId or calculate
      if (item.matchId) {
        const res = await matchService.getMatchDetails(item.matchId);
        setMatchDetails(res.matchResult);
        setLearningResources(res.learningResources || []);
      } else {
        const res = await matchService.calculateMatch(item.job._id);
        setMatchDetails(res.matchResult);
        setLearningResources(res.learningResources || []);
        // Update rankedJobs with matchId & score
        setRankedJobs((prev) =>
          prev.map((pj) =>
            pj.job._id === item.job._id
              ? {
                  ...pj,
                  matchId: res.matchResult._id,
                  overallScore: res.matchResult.overallScore,
                  skillOverlapScore: res.matchResult.skillOverlapScore,
                  semanticSimilarityScore: res.matchResult.semanticSimilarityScore,
                  matchedCount: (res.matchResult.matchedSkills || []).length,
                  partialCount: (res.matchResult.partialSkills || []).length,
                  missingCount: (res.matchResult.missingSkills || []).length,
                }
              : pj
          )
        );
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to compute match details';
      toast.error(msg);
      console.error('[MATCH] handleSelectMatch error:', err);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleDownloadPdf = async (matchId) => {
    if (!matchId) {
      toast.error('No match record available to generate PDF');
      return;
    }
    try {
      setDownloadingPdf(true);
      toast.loading('Generating PDF report...', { id: 'pdf-toast' });
      await matchService.downloadMatchPdf(matchId);
      toast.success('Report downloaded successfully!', { id: 'pdf-toast' });
    } catch (err) {
      toast.error('Failed to download PDF report', { id: 'pdf-toast' });
    } finally {
      setDownloadingPdf(false);
    }
  };

  // Derive available filter options dynamically
  const categories = useMemo(() => {
    const set = new Set();
    rankedJobs.forEach((rj) => {
      if (rj.job?.category) set.add(rj.job.category);
    });
    return ['All', ...Array.from(set)];
  }, [rankedJobs]);

  const experienceLevels = useMemo(() => {
    const set = new Set();
    rankedJobs.forEach((rj) => {
      if (rj.job?.experienceLevel) set.add(rj.job.experienceLevel);
    });
    return ['All', ...Array.from(set)];
  }, [rankedJobs]);

  const employmentTypes = useMemo(() => {
    const set = new Set();
    rankedJobs.forEach((rj) => {
      const type = rj.job?.employmentType || rj.job?.jobType;
      if (type) set.add(type);
    });
    return ['All', ...Array.from(set)];
  }, [rankedJobs]);

  // Filter and sort jobs
  const filteredJobs = useMemo(() => {
    return rankedJobs
      .filter((item) => {
        const job = item.job || {};
        const title = (job.title || '').toLowerCase();
        const company = (job.company || '').toLowerCase();
        const category = (job.category || '').toLowerCase();
        const location = (job.location || '').toLowerCase();
        const skills = [
          ...(job.requiredSkills || []).map((s) => s.skillName || s.normalizedName),
          ...(job.preferredSkills || []).map((s) => s.skillName || s.normalizedName),
        ]
          .join(' ')
          .toLowerCase();

        // 1. Search term
        if (searchTerm.trim()) {
          const term = searchTerm.toLowerCase();
          const matches =
            title.includes(term) ||
            company.includes(term) ||
            category.includes(term) ||
            location.includes(term) ||
            skills.includes(term);
          if (!matches) return false;
        }

        // 2. Category filter
        if (selectedCategory !== 'All' && job.category !== selectedCategory) {
          return false;
        }

        // 3. Experience level filter
        if (selectedExperience !== 'All' && job.experienceLevel !== selectedExperience) {
          return false;
        }

        // 4. Employment type filter
        if (selectedType !== 'All') {
          const type = job.employmentType || job.jobType;
          if (type?.toLowerCase() !== selectedType.toLowerCase()) {
            return false;
          }
        }

        // 5. Location filter (Remote, Hybrid, On-site, etc.)
        if (selectedLocation !== 'All') {
          if (selectedLocation === 'Remote' && !location.includes('remote')) return false;
          if (selectedLocation === 'Hybrid' && !location.includes('hybrid')) return false;
          if (selectedLocation === 'On-site' && (location.includes('remote') || location.includes('hybrid'))) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          const dateA = new Date(a.job?.postedDate || a.job?.createdAt || 0);
          const dateB = new Date(b.job?.postedDate || b.job?.createdAt || 0);
          return dateB - dateA;
        }
        if (sortBy === 'score') {
          return (b.overallScore || 0) - (a.overallScore || 0);
        }
        // default 'relevance' (highest fit score first, then newest)
        if ((b.overallScore || 0) !== (a.overallScore || 0)) {
          return (b.overallScore || 0) - (a.overallScore || 0);
        }
        return new Date(b.job?.createdAt || 0) - new Date(a.job?.createdAt || 0);
      });
  }, [
    rankedJobs,
    searchTerm,
    selectedCategory,
    selectedExperience,
    selectedType,
    selectedLocation,
    sortBy,
  ]);

  // Paginated slice
  const displayedJobs = useMemo(() => {
    return filteredJobs.slice(0, visibleCount);
  }, [filteredJobs, visibleCount]);

  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    selectedCategory !== 'All' ||
    selectedExperience !== 'All' ||
    selectedType !== 'All' ||
    selectedLocation !== 'All';

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSelectedExperience('All');
    setSelectedType('All');
    setSelectedLocation('All');
    setSortBy('relevance');
    setVisibleCount(ITEMS_PER_PAGE);
  };

  const getScoreBadge = (score) => {
    if (!hasProfileSkills && score === 0) {
      return 'bg-gray-50 text-gray-500 border-gray-200';
    }
    if (score >= 75) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (score >= 50) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-rose-50 text-rose-700 border-rose-200';
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Browse Jobs & AI Match Analysis"
        description="Explore curated software engineering positions with explainable AI compatibility scores based on 60% skill overlap and 40% semantic text similarity."
        actions={
          <button
            onClick={fetchRankedJobs}
            disabled={loading}
            className="btn-outline text-xs flex items-center gap-1.5"
            title="Refresh job rankings"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        }
      />

      {/* CV Missing / Incomplete Banner */}
      {!hasProfileSkills && !loading && (
        <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/70 text-amber-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-amber-900">
                Personalized AI Matching Inactive
              </p>
              <p className="text-xs text-amber-700 mt-0.5">
                You haven&apos;t confirmed your CV skills yet. Upload and review your CV to unlock customized fit scores, skill-gap analysis, and curated learning recommendations.
              </p>
            </div>
          </div>
          <Link
            to="/candidate/cv"
            className="btn-primary text-xs flex-shrink-0 whitespace-nowrap bg-amber-600 hover:bg-amber-700 text-white border-none"
          >
            Upload / Review CV
            <ArrowRight className="w-3.5 h-3.5 ml-1 inline" />
          </Link>
        </div>
      )}

      {/* Search & Filter Controls Card */}
      <div className="card p-4 bg-white border border-gray-200 shadow-sm space-y-3">
        {/* Top Row: Search Input & Sort Selector */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setVisibleCount(ITEMS_PER_PAGE);
              }}
              placeholder="Search by job title, company, technology (e.g. Python, React, Docker)..."
              className="input text-xs pl-9 pr-8 py-2 w-full"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-xs text-gray-500 font-medium whitespace-nowrap">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input text-xs py-2 pr-8 font-medium text-gray-700 bg-gray-50 border-gray-200"
            >
              <option value="relevance">Best Match (Relevance)</option>
              <option value="score">Highest Fit Score</option>
              <option value="newest">Newest Posted</option>
            </select>
          </div>
        </div>

        {/* Filter Selectors Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-gray-100">
          {/* Category */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1 block">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setVisibleCount(ITEMS_PER_PAGE);
              }}
              className="input text-xs py-1.5 w-full bg-white"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Categories' : c}
                </option>
              ))}
            </select>
          </div>

          {/* Experience Level */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1 block">
              Experience Level
            </label>
            <select
              value={selectedExperience}
              onChange={(e) => {
                setSelectedExperience(e.target.value);
                setVisibleCount(ITEMS_PER_PAGE);
              }}
              className="input text-xs py-1.5 w-full bg-white"
            >
              {experienceLevels.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl === 'All' ? 'All Experience Levels' : lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Employment Type */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1 block">
              Employment Type
            </label>
            <select
              value={selectedType}
              onChange={(e) => {
                setSelectedType(e.target.value);
                setVisibleCount(ITEMS_PER_PAGE);
              }}
              className="input text-xs py-1.5 w-full bg-white"
            >
              {employmentTypes.map((t) => (
                <option key={t} value={t}>
                  {t === 'All' ? 'All Types' : t}
                </option>
              ))}
            </select>
          </div>

          {/* Location Mode */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1 block">
              Work Location
            </label>
            <select
              value={selectedLocation}
              onChange={(e) => {
                setSelectedLocation(e.target.value);
                setVisibleCount(ITEMS_PER_PAGE);
              }}
              className="input text-xs py-1.5 w-full bg-white"
            >
              <option value="All">All Locations</option>
              <option value="Remote">Remote Only</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>
        </div>

        {/* Filter Summary & Reset Pill */}
        <div className="flex items-center justify-between pt-1 text-xs text-gray-500">
          <p className="flex items-center gap-1.5">
            <span className="font-semibold text-gray-800">{filteredJobs.length}</span>
            <span>of {rankedJobs.length} total positions match your criteria</span>
          </p>

          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="text-primary-600 hover:text-primary-800 font-medium inline-flex items-center gap-1 text-xs"
            >
              <RotateCcw className="w-3 h-3" />
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area: Left (Jobs List) + Right (Match Analysis) */}
      {loading ? (
        <div className="card p-12 text-center text-gray-500">
          <RefreshCw className="w-8 h-8 mx-auto animate-spin text-primary-600 mb-3" />
          <p className="text-sm font-medium">Evaluating semantic compatibility across active positions...</p>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="card p-12 text-center text-gray-500 border border-dashed border-gray-300">
          <Briefcase className="w-10 h-10 mx-auto text-gray-300 mb-3" />
          <h4 className="text-sm font-bold text-gray-800">No Positions Match Your Filters</h4>
          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
            We couldn&apos;t find any job postings matching your current search or filter combination.
          </p>
          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="btn-outline text-xs mt-4 inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Ranked List */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Available Positions ({filteredJobs.length})
              </h3>
              <span className="text-[11px] text-gray-400">
                Showing {Math.min(visibleCount, filteredJobs.length)} of {filteredJobs.length}
              </span>
            </div>

            <div className="space-y-3">
              {displayedJobs.map((item, idx) => {
                const isSelected = selectedJobMatch?.job?._id === item.job._id;
                const score = Math.round(item.overallScore || 0);

                return (
                  <div
                    key={item.job._id}
                    onClick={() => handleSelectMatch(item)}
                    className={`card p-4 cursor-pointer transition-all border ${
                      isSelected
                        ? 'border-primary-500 ring-2 ring-primary-100 bg-primary-50/20 shadow-sm'
                        : 'hover:border-gray-300 bg-white shadow-xs'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="text-[10px] font-bold text-gray-400">#{idx + 1}</span>
                          <h4 className="text-sm font-bold text-gray-900 truncate">
                            {item.job.title}
                          </h4>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                          <span className="flex items-center gap-1 font-medium text-gray-700">
                            <Building className="w-3 h-3 text-gray-400 flex-shrink-0" />
                            {item.job.company}
                          </span>
                          {item.job.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0" />
                              <span className="truncate max-w-[140px]">{item.job.location}</span>
                            </span>
                          )}
                        </div>

                        {/* Badges row: Category, Level, Salary */}
                        <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                          {item.job.category && (
                            <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-medium">
                              {item.job.category}
                            </span>
                          )}
                          {item.job.experienceLevel && (
                            <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-medium">
                              {item.job.experienceLevel}
                            </span>
                          )}
                          {item.job.salaryRange && (
                            <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-medium flex items-center gap-0.5">
                              <DollarSign className="w-2.5 h-2.5" />
                              {item.job.salaryRange}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Fit Score Badge */}
                      <div
                        className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex flex-col items-center flex-shrink-0 ${getScoreBadge(
                          score
                        )}`}
                      >
                        <span className="text-sm font-black">{hasProfileSkills ? `${score}%` : 'N/A'}</span>
                        <span className="text-[9px] font-normal uppercase opacity-80">
                          {hasProfileSkills ? 'Fit' : 'Unranked'}
                        </span>
                      </div>
                    </div>

                    {/* Bottom stats row */}
                    <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 text-emerald-600 font-medium">
                          <CheckCircle className="w-3 h-3 text-emerald-500" />
                          {item.matchedCount || 0} matched
                        </span>
                        <span className="flex items-center gap-1 text-rose-500 font-medium">
                          <XCircle className="w-3 h-3 text-rose-400" />
                          {item.missingCount || 0} missing
                        </span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Load More Button */}
            {visibleCount < filteredJobs.length && (
              <div className="pt-2 text-center">
                <button
                  onClick={() => setVisibleCount((prev) => prev + ITEMS_PER_PAGE)}
                  className="btn-outline text-xs w-full py-2"
                >
                  Load More Positions ({filteredJobs.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Detailed Match Breakdown & Analysis */}
          <div className="lg:col-span-7 space-y-5">
            {detailsLoading ? (
              <div className="card p-12 text-center text-gray-500">
                <RefreshCw className="w-7 h-7 mx-auto animate-spin text-primary-500 mb-2" />
                <p className="text-xs">Computing hybrid match breakdown & learning pathways...</p>
              </div>
            ) : matchDetails ? (
              <>
                {/* Score Summary Card */}
                <div className="card p-5 border-l-4 border-l-primary-600 bg-white shadow-sm">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary-700 bg-primary-50 px-2 py-0.5 rounded mb-1">
                        <Sparkles className="w-3 h-3" />
                        Hybrid AI Fit Analysis
                      </span>
                      <h3 className="text-lg font-bold text-gray-900 leading-tight">
                        {selectedJobMatch?.job?.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 mt-1">
                        <span className="font-medium text-gray-800">{selectedJobMatch?.job?.company}</span>
                        {selectedJobMatch?.job?.location && <span>• {selectedJobMatch?.job?.location}</span>}
                        {selectedJobMatch?.job?.salaryRange && (
                          <span className="text-emerald-700 font-semibold">• {selectedJobMatch?.job?.salaryRange}</span>
                        )}
                      </div>
                    </div>

                    {matchDetails._id && (
                      <button
                        onClick={() => handleDownloadPdf(matchDetails._id)}
                        disabled={downloadingPdf}
                        className="btn-primary text-xs flex items-center gap-1.5 flex-shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {downloadingPdf ? 'Exporting...' : 'Export PDF'}
                      </button>
                    )}
                  </div>

                  {/* 3 Metrics Cards */}
                  <div className="grid grid-cols-3 gap-3 mt-4">
                    <div className="bg-blue-50/70 border border-blue-100 rounded-lg p-3 text-center">
                      <p className="text-[10px] font-bold text-blue-600 uppercase">Overall Fit</p>
                      <p className="text-xl font-black text-blue-800 mt-0.5">
                        {Math.round(matchDetails.overallScore || 0)}
                        <span className="text-xs font-normal text-blue-600">/100</span>
                      </p>
                    </div>

                    <div className="bg-emerald-50/70 border border-emerald-100 rounded-lg p-3 text-center">
                      <p className="text-[10px] font-bold text-emerald-600 uppercase">Skill Overlap (60%)</p>
                      <p className="text-xl font-black text-emerald-800 mt-0.5">
                        {Math.round(matchDetails.skillOverlapScore || 0)}%
                      </p>
                    </div>

                    <div className="bg-purple-50/70 border border-purple-100 rounded-lg p-3 text-center">
                      <p className="text-[10px] font-bold text-purple-600 uppercase">Semantic Sim (40%)</p>
                      <p className="text-xl font-black text-purple-800 mt-0.5">
                        {Math.round(matchDetails.semanticSimilarityScore || 0)}%
                      </p>
                    </div>
                  </div>

                  {matchDetails.explanation && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-100 text-xs text-gray-700 leading-relaxed">
                      <span className="font-semibold text-gray-900">Summary Assessment: </span>
                      {matchDetails.explanation}
                    </div>
                  )}
                </div>

                {/* Job Description & Responsibilities Card */}
                {selectedJobMatch?.job?.description && (
                  <div className="card p-5 bg-white shadow-sm space-y-3">
                    <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                      Role Overview & Responsibilities
                    </h4>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {selectedJobMatch?.job?.description}
                    </p>
                    {selectedJobMatch?.job?.responsibilities && (
                      <div className="pt-2 border-t border-gray-100">
                        <p className="text-[11px] font-semibold text-gray-800 mb-1">Key Responsibilities:</p>
                        <p className="text-xs text-gray-600 leading-relaxed">
                          {selectedJobMatch?.job?.responsibilities}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Skill Categorization Grid */}
                <div className="space-y-4">
                  {/* Matched Skills */}
                  <div className="card p-4 bg-white shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                        Matched Skills ({(matchDetails.matchedSkills || []).length})
                      </h4>
                    </div>
                    {(matchDetails.matchedSkills || []).length === 0 ? (
                      <p className="text-xs text-gray-400 italic">No matching skills detected in CV profile.</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {matchDetails.matchedSkills.map((s, idx) => (
                          <div
                            key={idx}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200"
                            title={s.explanation || s.evidence}
                          >
                            <span>{s.normalizedName || s.skillName}</span>
                            <span className="text-[10px] bg-emerald-200/60 px-1 py-0.2 rounded text-emerald-900 font-semibold">
                              {s.category || 'Skill'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Partial Skills */}
                  {(matchDetails.partialSkills || []).length > 0 && (
                    <div className="card p-4 bg-white shadow-sm">
                      <div className="flex items-center gap-2 mb-3">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                          Partially Matched Skills ({matchDetails.partialSkills.length})
                        </h4>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {matchDetails.partialSkills.map((s, idx) => (
                          <div
                            key={idx}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200"
                            title={s.explanation}
                          >
                            <span>{s.normalizedName || s.skillName}</span>
                            <span className="text-[10px] bg-amber-200/60 px-1 py-0.2 rounded text-amber-900 font-semibold">
                              {s.category || 'Skill'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Missing Skills */}
                  <div className="card p-4 bg-white shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                      <XCircle className="w-4 h-4 text-rose-500" />
                      <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                        Missing Skills ({(matchDetails.missingSkills || []).length})
                      </h4>
                    </div>
                    {(matchDetails.missingSkills || []).length === 0 ? (
                      <p className="text-xs text-emerald-600 font-medium">
                        All required position skills are satisfied by your profile!
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {matchDetails.missingSkills.map((s, idx) => (
                          <div
                            key={idx}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-rose-50 text-rose-800 border border-rose-200"
                            title={s.explanation}
                          >
                            <span>{s.normalizedName || s.skillName}</span>
                            <span className="text-[10px] bg-rose-200/60 px-1 py-0.2 rounded text-rose-900 font-semibold">
                              {s.requirement === 'required' ? 'Required' : 'Preferred'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Curated Learning Resources Section */}
                {learningResources.length > 0 && (
                  <div className="card p-5 bg-white shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                      <BookOpen className="w-4 h-4 text-primary-600" />
                      <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                        Recommended Learning Pathways for Skill Gaps
                      </h4>
                    </div>
                    <p className="text-xs text-gray-500 mb-4">
                      Curated documentation and interactive tutorials retrieved from MongoDB to help close your missing skill gaps:
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {learningResources.map((res) => (
                        <a
                          key={res._id}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-3 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50/20 transition-all flex flex-col justify-between group"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-primary-700 bg-primary-100/60 px-1.5 py-0.5 rounded">
                                {res.skillTag || res.normalizedSkill}
                              </span>
                              <span className="text-[10px] text-gray-400 capitalize">
                                {res.resourceType || res.type || 'Guide'}
                              </span>
                            </div>
                            <h5 className="text-xs font-bold text-gray-900 mt-1.5 group-hover:text-primary-600 line-clamp-2">
                              {res.title}
                            </h5>
                            <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">
                              {res.description}
                            </p>
                          </div>
                          <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-400">
                            <span>{res.provider || 'Official Documentation'}</span>
                            <span className="flex items-center gap-1 text-primary-600 font-medium">
                              Explore <ExternalLink className="w-2.5 h-2.5" />
                            </span>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="card p-12 text-center text-gray-400 bg-white shadow-sm">
                <Layers className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-xs">Select a position from the left to view detailed matching analytics.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

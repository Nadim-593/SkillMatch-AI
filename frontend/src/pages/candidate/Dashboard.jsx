import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { 
  Briefcase, 
  FileText, 
  BarChart2, 
  TrendingUp, 
  ArrowUpRight, 
  RefreshCw,
  CheckCircle2,
  Clock,
  AlertCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/ui/PageHeader';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { cvService } from '../../services/cv.service';

export default function CandidateDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState({
    cv: {
      uploaded: false,
      status: 'not_uploaded',
      skillsCount: 0,
      lastUploadedAt: null,
      filename: null,
      errorMessage: null,
      message: 'Upload your CV to get started.',
    },
    jobs: {
      activeCount: 0,
    },
    matchReports: {
      total: 0,
      lastMatchedAt: null,
    },
    careerPathway: {
      status: 'not_set',
      targetRole: null,
      targetCategory: null,
      topScore: null,
      recommendedSkills: [],
      suggestedCategories: [],
      message: 'Upload your CV to discover your career pathway.',
    },
  });

  const fetchDashboardData = useCallback(async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) setRefreshing(true);
      else setLoading(true);

      const res = await cvService.getDashboardSummary();
      if (res.success && res.summary) {
        setSummary(res.summary);
      }
    } catch (err) {
      console.error('[DASHBOARD] Failed to load dashboard metrics:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const formatDate = (dateString) => {
    if (!dateString) return null;
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return null;
    }
  };

  // 1. CV Extraction Card State
  const getCvCardProps = () => {
    const { cv } = summary;
    if (!cv.uploaded || cv.status === 'not_uploaded') {
      return {
        value: 'Not Uploaded',
        message: 'Upload your CV to get started.',
        actionLabel: 'Upload CV',
        actionTo: '/candidate/cv',
        dateText: null,
        badge: { text: 'Not Uploaded', className: 'bg-gray-100 text-gray-600' },
      };
    }
    if (cv.status === 'processing') {
      return {
        value: 'Processing',
        message: 'Your CV is being analyzed.',
        actionLabel: 'View Status',
        actionTo: '/candidate/cv',
        dateText: formatDate(cv.lastUploadedAt),
        badge: { text: 'Processing', className: 'bg-yellow-100 text-yellow-700' },
      };
    }
    if (cv.status === 'failed') {
      return {
        value: 'Failed',
        message: cv.errorMessage || 'Text extraction failed. Try uploading again.',
        actionLabel: 'Retry Upload',
        actionTo: '/candidate/cv',
        dateText: formatDate(cv.lastUploadedAt),
        badge: { text: 'Failed', className: 'bg-rose-100 text-rose-700' },
      };
    }
    // Completed
    return {
      value: 'Completed',
      message: `${cv.skillsCount} skills identified`,
      actionLabel: 'Review CV',
      actionTo: '/candidate/cv',
      dateText: formatDate(cv.lastUploadedAt),
      badge: { text: `${cv.skillsCount} Skills`, className: 'bg-emerald-100 text-emerald-700' },
    };
  };

  // 2. Available Jobs Card State
  const getJobsCardProps = () => {
    const { jobs } = summary;
    const count = jobs.activeCount || 0;
    return {
      value: `${count} Available`,
      message: count > 0 ? 'Verified opportunities ready' : 'No active job postings',
      actionLabel: 'Browse Jobs',
      actionTo: '/candidate/jobs',
      badge: { text: 'Active Jobs', className: 'bg-purple-100 text-purple-700' },
    };
  };

  // 3. Match Reports Card State
  const getMatchReportsCardProps = () => {
    const { matchReports } = summary;
    const count = matchReports.total || 0;
    return {
      value: `${count} Generated`,
      message: count > 0 ? 'Stored evaluations ready to review' : 'No match reports generated yet',
      actionLabel: 'Match Reports',
      actionTo: '/candidate/matches',
      dateText: formatDate(matchReports.lastMatchedAt),
      badge: { text: count > 0 ? `${count} Reports` : '0 Reports', className: 'bg-emerald-100 text-emerald-700' },
    };
  };

  // 4. Target Pathway Card State
  const getPathwayCardProps = () => {
    const { careerPathway, cv } = summary;
    if (!cv.uploaded || careerPathway.status === 'not_set') {
      return {
        value: 'Not Set',
        message: 'Upload your CV to discover your career pathway.',
        actionLabel: 'Upload CV',
        actionTo: '/candidate/cv',
        badge: { text: 'Not Set', className: 'bg-gray-100 text-gray-600' },
      };
    }
    if (careerPathway.status === 'ready_to_explore') {
      const suggestedText = careerPathway.suggestedCategories?.length > 0 
        ? `Suggested: ${careerPathway.suggestedCategories.join(', ')}`
        : 'Run AI match to identify best pathway';
      return {
        value: 'Ready to Explore',
        message: suggestedText,
        actionLabel: 'Explore Roles',
        actionTo: '/candidate/jobs',
        badge: { text: 'Ready', className: 'bg-blue-100 text-blue-700' },
      };
    }
    // Active pathway from real matches
    const skillGaps = careerPathway.recommendedSkills?.length > 0
      ? `Gaps: ${careerPathway.recommendedSkills.join(', ')}`
      : `${careerPathway.topScore}% Match Fit`;

    return {
      value: careerPathway.targetRole || 'Active',
      message: skillGaps,
      actionLabel: 'View Pathway',
      actionTo: '/candidate/matches',
      badge: { 
        text: careerPathway.topScore ? `${careerPathway.topScore}% Fit` : 'Active', 
        className: 'bg-amber-100 text-amber-800' 
      },
    };
  };

  const cvCard = getCvCardProps();
  const jobsCard = getJobsCardProps();
  const reportsCard = getMatchReportsCardProps();
  const pathwayCard = getPathwayCardProps();

  const cards = [
    {
      icon: FileText,
      label: 'CV Extraction',
      value: cvCard.value,
      message: cvCard.message,
      actionLabel: cvCard.actionLabel,
      actionTo: cvCard.actionTo,
      dateText: cvCard.dateText,
      badge: cvCard.badge,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      icon: Briefcase,
      label: 'Available Jobs',
      value: jobsCard.value,
      message: jobsCard.message,
      actionLabel: jobsCard.actionLabel,
      actionTo: jobsCard.actionTo,
      dateText: null,
      badge: jobsCard.badge,
      color: 'text-purple-600 bg-purple-50',
    },
    {
      icon: BarChart2,
      label: 'Match Reports',
      value: reportsCard.value,
      message: reportsCard.message,
      actionLabel: reportsCard.actionLabel,
      actionTo: reportsCard.actionTo,
      dateText: reportsCard.dateText,
      badge: reportsCard.badge,
      color: 'text-green-600 bg-green-50',
    },
    {
      icon: TrendingUp,
      label: 'Target Pathway',
      value: pathwayCard.value,
      message: pathwayCard.message,
      actionLabel: pathwayCard.actionLabel,
      actionTo: pathwayCard.actionTo,
      dateText: null,
      badge: pathwayCard.badge,
      color: 'text-yellow-600 bg-yellow-50',
    },
  ];

  const cvUploaded = summary.cv.uploaded && summary.cv.status === 'completed';

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.name || 'Candidate'}!`}
        description="Monitor your CV extraction status, job matches, and skill gaps in real time."
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchDashboardData(true)}
              disabled={refreshing || loading}
              className="btn-outline text-xs px-2.5 py-1.5 flex items-center gap-1.5"
              title="Refresh Dashboard Data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link to="/candidate/cv" className="btn-primary text-xs">
              <FileText className="w-3.5 h-3.5 mr-1" />
              Upload / Review CV
            </Link>
          </div>
        }
      />

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner size="lg" className="text-primary-600" />
        </div>
      ) : (
        <>
          {/* Top 4 Dynamic Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {cards.map(({ icon: Icon, label, value, message, actionLabel, actionTo, dateText, badge, color }) => (
              <div 
                key={label} 
                className="card p-4 flex flex-col justify-between hover:border-gray-300 transition-all hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center`}>
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    {badge && (
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${badge.className}`}>
                        {badge.text}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 font-medium">{label}</p>
                  <p className="text-lg font-bold text-gray-900 mt-0.5 truncate" title={value}>
                    {value}
                  </p>
                  {message && (
                    <p className="text-[11px] text-gray-500 mt-1 line-clamp-1" title={message}>
                      {message}
                    </p>
                  )}
                </div>

                <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between text-xs">
                  <Link 
                    to={actionTo} 
                    className="font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1 transition-colors"
                  >
                    <span>{actionLabel}</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </Link>
                  {dateText && (
                    <span className="text-[10px] text-gray-400 font-medium">{dateText}</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions & Pipeline Status */}
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 card p-5">
              <h3 className="font-semibold text-gray-900 text-sm mb-3">Quick Actions</h3>
              <div className="space-y-3">
                <Link 
                  to="/candidate/cv" 
                  className="flex items-center justify-between p-3 border rounded-lg hover:border-primary-300 hover:bg-primary-50/30 transition-colors"
                >
                  <div className="pr-2">
                    <p className="text-xs font-semibold text-gray-900 flex items-center gap-1.5">
                      {cvUploaded ? 'Review Confirmed Skills' : 'Upload Your CV'}
                      {cvUploaded && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      {cvUploaded 
                        ? `${summary.cv.skillsCount} skills currently confirmed in profile (${summary.cv.filename || 'active CV'})` 
                        : 'Upload PDF or DOCX file to extract skills automatically'}
                    </p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                </Link>

                <Link 
                  to="/candidate/jobs" 
                  className="flex items-center justify-between p-3 border rounded-lg hover:border-primary-300 hover:bg-primary-50/30 transition-colors"
                >
                  <div className="pr-2">
                    <p className="text-xs font-semibold text-gray-900">Explore Jobs & Run Matching</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      {summary.jobs.activeCount > 0 
                        ? `${summary.jobs.activeCount} open positions available for semantic skill matching`
                        : 'Calculate semantic similarity and identify skill gaps'}
                    </p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                </Link>

                {summary.matchReports.total > 0 && (
                  <Link 
                    to="/candidate/matches" 
                    className="flex items-center justify-between p-3 border rounded-lg hover:border-primary-300 hover:bg-primary-50/30 transition-colors"
                  >
                    <div className="pr-2">
                      <p className="text-xs font-semibold text-gray-900">View Match Analytics & Reports</p>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {summary.matchReports.total} saved compatibility evaluation reports with learning pathways
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  </Link>
                )}
              </div>
            </div>

            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 text-sm mb-3">Matching Pipeline</h3>
              <ol className="space-y-3 text-xs text-gray-600">
                <li className="flex gap-2.5 items-start">
                  <span className={`w-5 h-5 rounded-full font-bold flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5 ${
                    cvUploaded ? 'bg-emerald-100 text-emerald-700' : 'bg-primary-100 text-primary-700'
                  }`}>
                    {cvUploaded ? '✓' : '1'}
                  </span>
                  <div>
                    <span className={cvUploaded ? 'text-gray-900 font-medium' : ''}>Upload CV document</span>
                    {cvUploaded && (
                      <p className="text-[10px] text-gray-400">{summary.cv.filename}</p>
                    )}
                  </div>
                </li>
                <li className="flex gap-2.5 items-start">
                  <span className={`w-5 h-5 rounded-full font-bold flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5 ${
                    summary.cv.skillsCount > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-primary-100 text-primary-700'
                  }`}>
                    {summary.cv.skillsCount > 0 ? '✓' : '2'}
                  </span>
                  <div>
                    <span className={summary.cv.skillsCount > 0 ? 'text-gray-900 font-medium' : ''}>Confirm extracted skills</span>
                    {summary.cv.skillsCount > 0 && (
                      <p className="text-[10px] text-emerald-600 font-medium">{summary.cv.skillsCount} skills confirmed</p>
                    )}
                  </div>
                </li>
                <li className="flex gap-2.5 items-start">
                  <span className={`w-5 h-5 rounded-full font-bold flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5 ${
                    summary.matchReports.total > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-primary-100 text-primary-700'
                  }`}>
                    {summary.matchReports.total > 0 ? '✓' : '3'}
                  </span>
                  <div>
                    <span className={summary.matchReports.total > 0 ? 'text-gray-900 font-medium' : ''}>Review match scores & skill gaps</span>
                    {summary.matchReports.total > 0 && (
                      <p className="text-[10px] text-emerald-600 font-medium">{summary.matchReports.total} reports saved</p>
                    )}
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

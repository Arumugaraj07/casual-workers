
import { useEffect, useState } from 'react';
import AuthModal from './components/AuthModal';
import Footer from './components/Footer';
import Navbar from './components/Navbar';

import {
  SAMPLE_EMPLOYER,
  SAMPLE_ENQUIRIES,
  SAMPLE_JOBS,
  SAMPLE_NOTIFICATIONS,
  SAMPLE_WORKER,
} from './data/sampleData';

import AIAssistantPage from './pages/AIAssistantPage';
import EmployerDashboard from './pages/EmployerDashboard';
import HomePage from './pages/HomePage';
import WorkerDashboard from './pages/WorkerDashboard';

import {
  fetchJobs,
  createJobAPI,
  fetchEmployerJobs,
  deleteJobAPI,
  createApplicationAPI,
  fetchWorkerApplications,
  fetchEmployerApplications,
  updateApplicationStatusAPI,
  fetchNotificationsAPI,
  markNotificationReadAPI,
} from './services/api';

import { supabase } from './supabaseClient';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');

  const [jobs, setJobs] = useState(SAMPLE_JOBS);
  const [employerJobs, setEmployerJobs] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('All Locations');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [savedJobIds, setSavedJobIds] = useState([2]);

  const [applications, setApplications] = useState([]);
  const [employerApplications, setEmployerApplications] = useState([]);

  const [notifications, setNotifications] = useState(
    SAMPLE_NOTIFICATIONS
  );

  const [enquiries, setEnquiries] = useState(SAMPLE_ENQUIRIES);

  const [workerProfile, setWorkerProfile] = useState(SAMPLE_WORKER);
  const [employerProfile] = useState(SAMPLE_EMPLOYER);

  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toast, setToast] = useState('');

  // Display toast message
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  // Convert Supabase notification into frontend format
  const mapNotification = (notification) => ({
    id: notification.id,
    title: notification.title,
    message: notification.message,
    time: notification.created_at
      ? new Date(notification.created_at).toLocaleString()
      : 'Recently',
    read: notification.is_read,
    is_read: notification.is_read,
    type: 'status',
  });

  // Restore Supabase login session
  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) throw error;

        if (session?.user && active) {
          const authUser = session.user;

          const { data: profile, error: profileError } =
            await supabase
              .from('users')
              .select('*')
              .eq('id', authUser.id)
              .maybeSingle();

          if (profileError) {
            console.error(
              'Profile restore error:',
              profileError.message
            );
          }

          if (active) {
            const restoredUser = {
              id: authUser.id,
              name:
                profile?.full_name ||
                authUser.user_metadata?.full_name ||
                authUser.email,
              email: authUser.email,
              role:
                profile?.role ||
                authUser.user_metadata?.role ||
                'worker',
              location: profile?.location || '',
              phone: profile?.phone || '',
            };

            setCurrentUser(restoredUser);

            setCurrentPage(
              restoredUser.role === 'employer'
                ? 'employer'
                : 'worker'
            );
          }
        }
      } catch (error) {
        console.error('Session restore error:', error.message);
      } finally {
        if (active) {
          setAuthLoading(false);
        }
      }
    };

    restoreSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;

      if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        setEmployerJobs([]);
        setApplications([]);
        setEmployerApplications([]);
        setNotifications([]);
        setCurrentPage('home');
        setAuthLoading(false);
      } else if (event === 'SIGNED_IN' && session?.user) {
        const authUser = session.user;

        setCurrentUser({
          id: authUser.id,
          name:
            authUser.user_metadata?.full_name ||
            authUser.email,
          email: authUser.email,
          role: authUser.user_metadata?.role || 'worker',
          location: authUser.user_metadata?.location || '',
        });

        setCurrentPage(
          authUser.user_metadata?.role === 'employer'
            ? 'employer'
            : 'worker'
        );

        setAuthLoading(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Load public jobs
  useEffect(() => {
    let active = true;

    async function checkSupabase() {
      const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .limit(5);

      if (!active) return;

      if (error) {
        console.error('Supabase Error:', error.message);
      } else {
        console.log('Supabase Connected Successfully!');
        console.log('Jobs:', data);
      }
    }

    checkSupabase();

    fetchJobs()
      .then((res) => {
        if (active && res.source === 'api') {
          setJobs(res.jobs);
        }
      })
      .catch((error) => {
        console.error('API Error:', error);
      });

    return () => {
      active = false;
    };
  }, []);

  // Load employer jobs and applications
  useEffect(() => {
    let active = true;

    const loadEmployerData = async () => {
      if (!currentUser || currentUser.role !== 'employer') {
        setEmployerJobs([]);
        setEmployerApplications([]);
        return;
      }

      try {
        const [myJobs, myApplications] = await Promise.all([
          fetchEmployerJobs(),
          fetchEmployerApplications(),
        ]);

        if (active) {
          setEmployerJobs(myJobs);
          setEmployerApplications(myApplications);
        }
      } catch (error) {
        console.error('Employer data loading error:', error);

        if (active) {
          showToast(
            error.message || 'Could not load employer data.'
          );
        }
      }
    };

    loadEmployerData();

    return () => {
      active = false;
    };
  }, [currentUser?.id, currentUser?.role]);

  // Load worker applications
  useEffect(() => {
    let active = true;

    const loadWorkerApplications = async () => {
      if (!currentUser || currentUser.role !== 'worker') {
        setApplications([]);
        return;
      }

      try {
        const myApplications = await fetchWorkerApplications();

        if (active) {
          setApplications(myApplications);
        }
      } catch (error) {
        console.error(
          'Worker applications loading error:',
          error
        );

        if (active) {
          showToast(
            error.message || 'Could not load your applications.'
          );
        }
      }
    };

    loadWorkerApplications();

    return () => {
      active = false;
    };
  }, [currentUser?.id, currentUser?.role]);

  // Load and listen for real-time worker notifications
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'worker') {
      return;
    }

    let active = true;

    const loadNotifications = async () => {
      try {
        const data = await fetchNotificationsAPI();

        if (active) {
          setNotifications(data.map(mapNotification));
        }
      } catch (error) {
        console.error('Notification loading error:', error);
      }
    };

    loadNotifications();

    const channel = supabase
      .channel(`worker-notifications-${currentUser.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${currentUser.id}`,
        },
        () => {
          loadNotifications();
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [currentUser?.id, currentUser?.role]);

  // IDs of jobs already applied by worker
  const appliedJobIds = applications.map((app) => app.jobId);

  // Save and unsave jobs
  const handleToggleSave = (jobId) => {
    setSavedJobIds((prev) => {
      const exists = prev.includes(jobId);

      showToast(
        exists
          ? 'Removed from saved jobs.'
          : 'Job saved to your Worker Dashboard.'
      );

      return exists
        ? prev.filter((id) => id !== jobId)
        : [...prev, jobId];
    });
  };

  // Worker applies for a job
  const handleApply = async (job) => {
    if (!currentUser) {
      showToast('Please login as a worker to apply.');
      setAuthModalOpen(true);
      return;
    }

    if (currentUser.role !== 'worker') {
      showToast('Only workers can apply for jobs.');
      return;
    }

    if (appliedJobIds.includes(job.id)) {
      showToast('You have already applied for this job.');
      return;
    }

    try {
      const savedApplication = await createApplicationAPI(job.id);

      const newApplication = {
        id: savedApplication.id,
        jobId: savedApplication.job_id,
        jobTitle: job.title,
        employer: job.employer,
        appliedAt: savedApplication.applied_at
          ? new Date(savedApplication.applied_at).toLocaleDateString()
          : new Date().toLocaleDateString(),
        status: 'Pending',
        note: 'Applied via Casual Workers platform.',
      };

      setApplications((prev) => [
        newApplication,
        ...prev,
      ]);

      showToast(`Applied to "${job.title}" successfully!`);
    } catch (error) {
      console.error('Application submission error:', error);

      showToast(
        error.message || 'Could not submit your application.'
      );
    }
  };

  // Employer posts a job
  const handleAddJob = async (newJob) => {
    try {
      const savedJob = await createJobAPI(newJob);

      setJobs((prev) => [savedJob, ...prev]);
      setEmployerJobs((prev) => [savedJob, ...prev]);

      showToast(`Posted "${savedJob.title}" successfully.`);

      return savedJob;
    } catch (error) {
      console.error('Job posting error:', error);
      throw error;
    }
  };

  // Employer deletes own job
  const handleDeleteJob = async (jobId) => {
    try {
      await deleteJobAPI(jobId);

      setJobs((prev) =>
        prev.filter((job) => job.id !== jobId)
      );

      setEmployerJobs((prev) =>
        prev.filter((job) => job.id !== jobId)
      );

      showToast('Job listing deleted successfully.');
    } catch (error) {
      console.error('Job deletion error:', error);

      showToast(
        error.message || 'Could not delete job listing.'
      );
    }
  };

  // Employer accepts or declines an application
  const handleUpdateApplicationStatus = async (
    appId,
    status
  ) => {
    try {
      const updatedApplication =
        await updateApplicationStatusAPI(appId, status);

      setEmployerApplications((prev) =>
        prev.map((app) =>
          app.id === appId
            ? {
              ...app,
              status:
                updatedApplication.status ||
                updatedApplication.application_status,
            }
            : app
        )
      );

      showToast(`Application marked as ${status}.`);
    } catch (error) {
      console.error(
        'Application status update error:',
        error
      );

      showToast(
        error.message || 'Could not update application status.'
      );
    }
  };

  // Reply to worker enquiries
  const handleReplyEnquiry = (enquiryId, reply) => {
    setEnquiries((prev) =>
      prev.map((enquiry) =>
        enquiry.id === enquiryId
          ? {
            ...enquiry,
            reply,
            status: 'Replied',
          }
          : enquiry
      )
    );

    showToast('Reply sent to worker.');
  };

  // Mark notification as read in Supabase
  const handleMarkNotificationRead = async (id) => {
    try {
      await markNotificationReadAPI(id);

      setNotifications((prev) =>
        prev.map((notification) =>
          notification.id === id
            ? {
              ...notification,
              read: true,
              is_read: true,
            }
            : notification
        )
      );
    } catch (error) {
      console.error('Mark notification read error:', error);

      showToast(
        error.message || 'Could not update notification.'
      );
    }
  };

  // Wait until Supabase checks saved session
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-medium text-slate-600">
          Restoring your session...
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        currentUser={currentUser}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={async () => {
          const { error } = await supabase.auth.signOut();

          if (error) {
            console.error('Logout error:', error.message);
            showToast('Could not sign out. Please try again.');
            return;
          }

          setCurrentUser(null);
          setEmployerJobs([]);
          setApplications([]);
          setEmployerApplications([]);
          setNotifications([]);
          setCurrentPage('home');

          showToast('Signed out.');
        }}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            jobs={jobs}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedLocation={selectedLocation}
            setSelectedLocation={setSelectedLocation}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            savedJobIds={savedJobIds}
            appliedJobIds={appliedJobIds}
            onToggleSave={handleToggleSave}
            onApply={handleApply}
            onNavigate={setCurrentPage}
          />
        )}

        {currentPage === 'worker' && (
          <WorkerDashboard
            workerProfile={workerProfile}
            setWorkerProfile={setWorkerProfile}
            jobs={jobs}
            savedJobIds={savedJobIds}
            appliedJobIds={appliedJobIds}
            applications={applications}
            notifications={notifications}
            onMarkNotificationRead={handleMarkNotificationRead}
            onToggleSave={handleToggleSave}
            onApply={handleApply}
          />
        )}

        {currentPage === 'employer' && (
          <EmployerDashboard
            employerProfile={employerProfile}
            jobs={employerJobs}
            onAddJob={handleAddJob}
            onDeleteJob={handleDeleteJob}
            applications={employerApplications}
            onUpdateApplicationStatus={handleUpdateApplicationStatus}
            enquiries={enquiries}
            onReplyEnquiry={handleReplyEnquiry}
          />
        )}

        {currentPage === 'assistant' && (
          <AIAssistantPage
            jobs={jobs}
            savedJobIds={savedJobIds}
            appliedJobIds={appliedJobIds}
            onToggleSave={handleToggleSave}
            onApply={handleApply}
          />
        )}
      </main>

      <Footer
        onNavigate={setCurrentPage}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user);

          setCurrentPage(
            user.role === 'employer'
              ? 'employer'
              : 'worker'
          );

          showToast(
            `Signed in as ${user.name} (${user.role}).`
          );
        }}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}


import { supabase } from '../supabaseClient';
import { SAMPLE_JOBS } from '../data/sampleData';

// ==========================================
// JOB DATA MAPPING
// ==========================================

function mapSupabaseJob(job) {
  return {
    id: job.id,
    title: job.title,
    employer: job.employer_name || 'Employer',
    category: job.category,
    location: job.location,
    salary: Number(job.salary || 0),
    salaryUnit: 'day',
    workingHours: job.working_hours || '',
    jobDate: job.work_date,
    availability: 'Immediate',
    description: job.description || '',
    verified: true,
    verificationFlags: [],
    featured: false,
    isSample: false,
  };
}

// ==========================================
// 1. FETCH ALL PUBLIC JOBS
// ==========================================

export async function fetchJobs() {
  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return {
      jobs: (data || []).map(mapSupabaseJob),
      source: 'api',
    };
  } catch (error) {
    console.error('Fetch Jobs Error:', error);

    return {
      jobs: SAMPLE_JOBS,
      source: 'fallback',
    };
  }
}

// ==========================================
// 2. CREATE JOB
// ==========================================

export async function createJobAPI(newJob) {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error('Please login before posting a job.');
  }

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('full_name, role')
    .eq('id', user.id)
    .single();

  if (profileError) throw profileError;

  if (profile.role !== 'employer') {
    throw new Error('Only employers can post jobs.');
  }

  const { data, error } = await supabase
    .from('jobs')
    .insert({
      title: newJob.title,
      description: newJob.description,
      category: newJob.category,
      location: newJob.location,
      salary: newJob.salary,
      work_date: newJob.jobDate,
      working_hours: newJob.workingHours,
      employer_name: profile.full_name,
      employer_id: user.id,
      status: 'active',
    })
    .select()
    .single();

  if (error) throw error;

  return mapSupabaseJob(data);
}

// ==========================================
// 3. FETCH EMPLOYER JOBS
// ==========================================

export async function fetchEmployerJobs() {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return [];
  }

  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('employer_id', user.id)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data || []).map(mapSupabaseJob);
}

// ==========================================
// 4. DELETE JOB
// ==========================================

export async function deleteJobAPI(jobId) {
  const { error } = await supabase
    .from('jobs')
    .delete()
    .eq('id', jobId);

  if (error) throw error;

  return true;
}

// ==========================================
// APPLICATION STATUS MAPPING
// ==========================================

function mapApplicationStatus(status) {
  if (status === 'Rejected') return 'Declined';
  return status || 'Pending';
}

// ==========================================
// APPLICATION DATA MAPPING
// ==========================================

async function mapApplications(applications = []) {
  if (!applications.length) return [];

  const jobIds = [...new Set(applications.map(app => app.job_id))];
  const workerIds = [...new Set(applications.map(app => app.worker_id))];

  const [
    { data: jobs, error: jobsError },
    { data: workers, error: workersError },
  ] = await Promise.all([
    supabase.from('jobs').select('*').in('id', jobIds),
    supabase.from('users').select('*').in('id', workerIds),
  ]);

  if (jobsError) throw jobsError;
  if (workersError) throw workersError;

  return applications.map(app => {
    const job = jobs?.find(item => item.id === app.job_id);
    const worker = workers?.find(item => item.id === app.worker_id);

    return {
      id: app.id,
      workerId: app.worker_id,
      jobId: app.job_id,
      workerName: worker?.full_name || 'Worker',
      workerLocation: worker?.location || '',
      jobTitle: job?.title || 'Job',
      employer: job?.employer_name || 'Employer',
      appliedAt: app.applied_at,
      status: mapApplicationStatus(app.application_status),
      note: '',
    };
  });
}

// ==========================================
// 5. WORKER APPLIES FOR A JOB
// ==========================================

export async function createApplicationAPI(jobId) {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error('Please login to apply.');
  }

  const { data: existing, error: checkError } = await supabase
    .from('applications')
    .select('id')
    .eq('worker_id', user.id)
    .eq('job_id', jobId)
    .maybeSingle();

  if (checkError) throw checkError;

  if (existing) {
    throw new Error('You have already applied for this job.');
  }

  const { data, error } = await supabase
    .from('applications')
    .insert({
      worker_id: user.id,
      job_id: jobId,
      application_status: 'Pending',
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

// ==========================================
// 6. FETCH WORKER APPLICATIONS
// ==========================================

export async function fetchWorkerApplications() {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return [];

  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .eq('worker_id', user.id)
    .order('applied_at', { ascending: false });

  if (error) throw error;

  return mapApplications(data || []);
}

// ==========================================
// 7. FETCH EMPLOYER APPLICATIONS
// ==========================================

export async function fetchEmployerApplications() {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return [];

  const { data: employerJobs, error: jobsError } = await supabase
    .from('jobs')
    .select('id')
    .eq('employer_id', user.id);

  if (jobsError) throw jobsError;

  const jobIds = (employerJobs || []).map(job => job.id);

  if (!jobIds.length) return [];

  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .in('job_id', jobIds)
    .order('applied_at', { ascending: false });

  if (error) throw error;

  return mapApplications(data || []);
}

// ==========================================
// 8. EMPLOYER UPDATES APPLICATION STATUS
// ==========================================

export async function updateApplicationStatusAPI(
  applicationId,
  status
) {
  const { data, error } = await supabase
    .from('applications')
    .update({
      application_status: status,
    })
    .eq('id', applicationId)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// ==========================================
// 9. LOCAL AI JOB MATCHING
// ==========================================

function runLocalAIAssistantFallback(message, jobs = []) {
  const query = message.toLowerCase();

  const keywords = [
    'catering',
    'housekeeping',
    'cleaning',
    'delivery',
    'event',
    'construction',
    'helper',
    'hotel',
    'office',
    'packing',
  ];

  const matchedKeywords = keywords.filter(keyword =>
    query.includes(keyword)
  );

  const locationWords = [
    'madurai',
    'chennai',
    'coimbatore',
    'trichy',
    'salem',
    'erode',
    'tirunelveli',
  ];

  const matchedLocation = locationWords.find(location =>
    query.includes(location)
  );

  let matches = jobs.filter(job => {
    const category = (job.category || '').toLowerCase();
    const title = (job.title || '').toLowerCase();
    const description = (job.description || '').toLowerCase();
    const location = (job.location || '').toLowerCase();

    const keywordMatch =
      matchedKeywords.length === 0 ||
      matchedKeywords.some(keyword =>
        category.includes(keyword) ||
        title.includes(keyword) ||
        description.includes(keyword)
      );

    const locationMatch =
      !matchedLocation || location.includes(matchedLocation);

    return keywordMatch && locationMatch;
  });

  if (query.includes('today')) {
    matches = matches.filter(
      job => job.jobDate === new Date().toISOString().slice(0, 10)
    );
  }

  let reply;

  if (matches.length > 0) {
    reply = `I found ${matches.length} matching job(s) based on your search. Here are the available opportunities.`;
  } else {
    reply = 'I could not find matching jobs right now. Try another job category or location.';
  }

  return {
    reply,
    agents: [
      {
        name: 'Job Search Agent',
        status: 'completed',
      },
      {
        name: 'Job Matching Agent',
        status: 'completed',
      },
    ],
    matches,
    source: 'fallback',
  };
}

// ==========================================
// 10. AI ASSISTANT - DJANGO BACKEND
// ==========================================

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export async function askAIAssistant(message, jobs = []) {
  try {
    const response = await fetch(`${API_BASE_URL}/ai-assistant/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: message,
        jobs: jobs,
      }),
    });

    if (!response.ok) {
      throw new Error(`AI API Error: ${response.status}`);
    }

    const result = await response.json();

    return {
      ...result,
      agents: result.agents || [],
      matches: result.matches || [],
      source: 'django',
    };
  } catch (error) {
    console.error('AI Assistant Error:', error);

    return runLocalAIAssistantFallback(message, jobs);
  }
}

// ==========================================
// 11. FETCH WORKER NOTIFICATIONS
// ==========================================

export async function fetchNotificationsAPI() {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return [];

  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return data || [];
}

// ==========================================
// 12. MARK NOTIFICATION AS READ
// ==========================================

export async function markNotificationReadAPI(notificationId) {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error('Please login first.');
  }

  const { data, error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) throw error;

  return data;
}

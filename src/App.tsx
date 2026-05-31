import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import {
  Users,
  Briefcase,
  Building2,
  Settings,
  Plus,
  Search,
  Download,
  Trash2,
  Edit2,
  Check,
  X,
  AlertTriangle,
  Award,
  Database,
  Grid,
  FileSpreadsheet,
  ChevronRight,
  Shield,
  HelpCircle,
  FileText,
  Clock,
  ExternalLink,
  Info
} from 'lucide-react';
import {
  UserRole,
  Project,
  Company,
  ProjectCompany,
  Category,
  ProjectQuota,
  Worker,
  WorkerState
} from './types';

// Storage keys
const STORAGE_KEYS = {
  PROJECTS: 'wt_projects_v2',
  COMPANIES: 'wt_companies_v2',
  PROJECT_COMPANIES: 'wt_project_companies_v2',
  CATEGORIES: 'wt_categories_v2',
  PROJECT_QUOTAS: 'wt_project_quotas_v2',
  WORKERS: 'wt_workers_v2'
};

// Initial Seed Data (matches schema.sql perfectly)
const SEED_PROJECTS: Project[] = [
  { id: 'proj-1', name: 'Marina Harbor Infrastructure', description: 'Civil dredging, utility pipelines, and deep concrete piling layout.', created_at: '2026-01-10T00:00:00Z' },
  { id: 'proj-2', name: 'Jubilee Commercial Center', description: 'Civil foundation and shuttering construction for premium commercial hub.', created_at: '2026-02-15T00:00:00Z' },
  { id: 'proj-3', name: 'Metro Transit System Phase 5', description: 'Underground rail steel fixing and heavy utilities scaffolding.', created_at: '2026-03-20T00:00:00Z' }
];

const SEED_COMPANIES: Company[] = [
  { id: 'comp-1', name: 'Apex Global Talent', created_at: '2026-01-01T00:00:00Z' },
  { id: 'comp-2', name: 'Nexon Infrastructure Resourcing', created_at: '2026-01-05T00:00:00Z' },
  { id: 'comp-3', name: 'West Horizon Guild', created_at: '2026-01-12T00:00:00Z' }
];

const SEED_PROJECT_COMPANIES: ProjectCompany[] = [
  { id: 'pc-1', project_id: 'proj-1', company_id: 'comp-1', created_at: '2026-01-12T00:00:00Z' },
  { id: 'pc-2', project_id: 'proj-1', company_id: 'comp-2', created_at: '2026-01-12T00:00:00Z' },
  { id: 'pc-3', project_id: 'proj-2', company_id: 'comp-2', created_at: '2026-02-16T00:00:00Z' },
  { id: 'pc-4', project_id: 'proj-2', company_id: 'comp-3', created_at: '2026-02-16T00:00:00Z' },
  { id: 'pc-5', project_id: 'proj-3', company_id: 'comp-1', created_at: '2026-03-21T00:00:00Z' },
  { id: 'pc-6', project_id: 'proj-3', company_id: 'comp-3', created_at: '2026-03-21T00:00:00Z' }
];

const SEED_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'LABOUR', created_at: '2026-01-01T00:00:00Z' },
  { id: 'cat-2', name: 'MASON', created_at: '2026-01-01T00:00:00Z' },
  { id: 'cat-3', name: 'CARPENTER - SHUTTERING', created_at: '2026-01-01T00:00:00Z' },
  { id: 'cat-4', name: 'PLUMBER', created_at: '2026-01-01T00:00:00Z' },
  { id: 'cat-5', name: 'ELECTRICIAN', created_at: '2026-01-01T00:00:00Z' },
  { id: 'cat-6', name: 'STEEL FIXER', created_at: '2026-01-01T00:00:00Z' },
  { id: 'cat-7', name: 'Site Manager', created_at: '2026-01-01T00:00:00Z' },
  { id: 'cat-8', name: 'Technical Officer', created_at: '2026-01-01T00:00:00Z' }
];

const SEED_PROJECT_QUOTAS: ProjectQuota[] = [
  // Marina Harbor Infrastructure (proj-1)
  { id: 'pq-1', project_id: 'proj-1', category_id: 'cat-7', max_quota: 2, created_at: '2026-01-11T00:00:00Z' }, // Site Manager
  { id: 'pq-2', project_id: 'proj-1', category_id: 'cat-8', max_quota: 3, created_at: '2026-01-11T00:00:00Z' }, // Technical Officer
  { id: 'pq-3', project_id: 'proj-1', category_id: 'cat-1', max_quota: 5, created_at: '2026-01-11T00:00:00Z' }, // LABOUR

  // Jubilee Commercial Center (proj-2)
  { id: 'pq-4', project_id: 'proj-2', category_id: 'cat-2', max_quota: 8, created_at: '2026-02-16T00:00:00Z' }, // MASON
  { id: 'pq-5', project_id: 'proj-2', category_id: 'cat-3', max_quota: 12, created_at: '2026-02-16T00:00:00Z' }, // CARPENTER
  { id: 'pq-6', project_id: 'proj-2', category_id: 'cat-5', max_quota: 4, created_at: '2026-02-16T00:00:00Z' }, // ELECTRICIAN

  // Metro Transit (proj-3)
  { id: 'pq-7', project_id: 'proj-3', category_id: 'cat-6', max_quota: 1, created_at: '2026-03-22T00:00:00Z' }, // STEEL FIXER (Limit 1 to test quota blocking)
  { id: 'pq-8', project_id: 'proj-3', category_id: 'cat-1', max_quota: 15, created_at: '2026-03-22T00:00:00Z' } // LABOUR
];

const SEED_WORKERS: Worker[] = [
  {
    id: 'w-1',
    name: 'Sarah Jenkins',
    passport: 'P98210A',
    category: 'Site Manager',
    project_id: 'proj-1',
    supply_company_id: 'comp-1',
    sending_batch: 'BATCH-2026-001',
    visa_doc_date: '2026-05-15',
    state: 'active',
    doc_upload_wa: 'Yes',
    last_updated: '2026-05-16',
    status: 'Visa Approved (xpact)',
    bureau: 'Complete',
    final_status: 'Arrived',
    created_at: '2026-05-01T10:00:00Z'
  },
  {
    id: 'w-2',
    name: 'Marcus Thorne',
    passport: 'P7412EA',
    category: 'Technical Officer',
    project_id: 'proj-1',
    supply_company_id: 'comp-2',
    sending_batch: 'BATCH-2026-001',
    visa_doc_date: '2026-05-18',
    state: 'active',
    doc_upload_wa: 'No',
    last_updated: '2026-05-18',
    status: 'Visa Approved (xpact)',
    bureau: 'Pending',
    final_status: 'Booked',
    created_at: '2026-05-02T11:30:00Z'
  },
  {
    id: 'w-3',
    name: 'Linda Chen',
    passport: 'P12345B',
    category: 'LABOUR',
    project_id: 'proj-1',
    supply_company_id: 'comp-1',
    sending_batch: 'BATCH-2026-001',
    visa_doc_date: '2026-05-15',
    state: 'active',
    doc_upload_wa: 'Yes',
    last_updated: '2026-05-20',
    status: 'Visa Approved (xpact)',
    bureau: 'Complete',
    final_status: 'Arrived',
    created_at: '2026-05-03T14:15:00Z'
  },
  {
    id: 'w-4',
    name: 'David Rossum',
    passport: 'P89211C',
    category: 'LABOUR',
    project_id: 'proj-1',
    supply_company_id: 'comp-1',
    sending_batch: 'BATCH-2026-002',
    visa_doc_date: '2026-05-15',
    state: 'active',
    doc_upload_wa: 'Yes',
    last_updated: '2026-05-15',
    status: 'Visa Approved (xpact)',
    bureau: 'Complete',
    final_status: 'Pending',
    created_at: '2026-05-04T09:00:00Z'
  },
  {
    id: 'w-5',
    name: 'Anita Blake',
    passport: 'P45678X',
    category: 'LABOUR',
    project_id: 'proj-1',
    supply_company_id: 'comp-2',
    sending_batch: 'BATCH-2026-003',
    visa_doc_date: '2026-05-22',
    state: 'active',
    doc_upload_wa: 'No',
    last_updated: '2026-05-22',
    status: 'Visa Approved (xpact)',
    bureau: 'Pending',
    final_status: 'Pending',
    created_at: '2026-05-05T16:45:00Z'
  },
  {
    id: 'w-5b',
    name: 'Robert Vance',
    passport: 'P67512K',
    category: 'LABOUR',
    project_id: 'proj-1',
    supply_company_id: 'comp-2',
    sending_batch: 'BATCH-2026-003',
    visa_doc_date: '2026-05-22',
    state: 'active',
    doc_upload_wa: 'No',
    last_updated: '2026-05-22',
    status: 'Visa Approved (xpact)',
    bureau: 'Pending',
    final_status: 'Pending',
    created_at: '2026-05-06T10:20:00Z'
  },
  // Pending candidates
  {
    id: 'w-6',
    name: 'James Carter',
    passport: 'P23456C',
    category: 'LABOUR',
    project_id: 'proj-1',
    supply_company_id: 'comp-1',
    sending_batch: null,
    visa_doc_date: null,
    state: 'pending',
    doc_upload_wa: 'No',
    last_updated: null,
    status: 'Pending',
    bureau: 'Pending',
    final_status: 'Pending',
    created_at: '2026-05-10T11:00:00Z'
  },
  {
    id: 'w-7',
    name: 'Sophia Loren',
    passport: 'P34567D',
    category: 'LABOUR',
    project_id: 'proj-1',
    supply_company_id: 'comp-2',
    sending_batch: null,
    visa_doc_date: null,
    state: 'pending',
    doc_upload_wa: 'No',
    last_updated: null,
    status: 'Pending',
    bureau: 'Pending',
    final_status: 'Pending',
    created_at: '2026-05-11T12:30:00Z'
  },
  {
    id: 'w-8',
    name: 'Raj Patel',
    passport: 'P45679E',
    category: 'Site Manager',
    project_id: 'proj-1',
    supply_company_id: 'comp-2',
    sending_batch: null,
    visa_doc_date: null,
    state: 'pending',
    doc_upload_wa: 'No',
    last_updated: null,
    status: 'Pending',
    bureau: 'Pending',
    final_status: 'Pending',
    created_at: '2026-05-12T14:15:00Z'
  },
  {
    id: 'w-9',
    name: 'Yuki Tanaka',
    passport: 'P56780F',
    category: 'MASON',
    project_id: 'proj-2',
    supply_company_id: 'comp-2',
    sending_batch: null,
    visa_doc_date: null,
    state: 'pending',
    doc_upload_wa: 'No',
    last_updated: null,
    status: 'Pending',
    bureau: 'Pending',
    final_status: 'Pending',
    created_at: '2026-05-15T09:00:00Z'
  },
  {
    id: 'w-10',
    name: 'Emma Watson',
    passport: 'P67891G',
    category: 'STEEL FIXER',
    project_id: 'proj-3',
    supply_company_id: 'comp-3',
    sending_batch: null,
    visa_doc_date: null,
    state: 'pending',
    doc_upload_wa: 'No',
    last_updated: null,
    status: 'Pending',
    bureau: 'Pending',
    final_status: 'Pending',
    created_at: '2026-05-18T16:00:00Z'
  },
  {
    id: 'w-11',
    name: 'Bruce Wayne',
    passport: 'P112233',
    category: 'STEEL FIXER',
    project_id: 'proj-3',
    supply_company_id: 'comp-1',
    sending_batch: null,
    visa_doc_date: null,
    state: 'pending',
    doc_upload_wa: 'No',
    last_updated: null,
    status: 'Pending',
    bureau: 'Pending',
    final_status: 'Pending',
    created_at: '2026-05-19T10:00:00Z'
  }
];

export default function App() {
  // Database States loaded from Local Storage or default Seed
  const [projects, setProjects] = useState<Project[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [projectCompanies, setProjectCompanies] = useState<ProjectCompany[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [projectQuotas, setProjectQuotas] = useState<ProjectQuota[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);

  // Simulation Role State
  const [currentRole, setCurrentRole] = useState<UserRole>('sysadmin');

  // Navigation Panel Tab State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'workers' | 'quotas' | 'companies'>('dashboard');

  // Worker List State Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [projectFilter, setProjectFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [companyFilter, setCompanyFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [stateFilter, setStateFilter] = useState<'ALL' | 'pending' | 'active'>('ALL');
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>('w-6');

  // Dashboard selections
  const [dashProjectFilter, setDashProjectFilter] = useState<string>('ALL');

  // Forms / Modals state
  const [isNewWorkerOpen, setIsNewWorkerOpen] = useState(false);
  const [newWorkerError, setNewWorkerError] = useState('');
  const [newWorkerData, setNewWorkerData] = useState({
    name: '',
    passport: '',
    category: '',
    project_id: '',
    supply_company_id: '',
  });

  // Project admin form state
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const [newCompany, setNewCompany] = useState({ name: '' });
  const [associateProj, setAssociateProj] = useState({ project_id: '', company_id: '' });
  const [quotaForm, setQuotaForm] = useState({ project_id: '', category_name: '', max_quota: 5 });
  const [newCategoryName, setNewCategoryName] = useState('');

  // Editing Worker temporary fields (for detail panel changes)
  const [editWorkerFields, setEditWorkerFields] = useState<{
    name: string;
    passport: string;
    category: string;
    project_id: string;
    supply_company_id: string;
    sending_batch: string;
    doc_upload_wa: 'Yes' | 'No';
    status: string;
    bureau: string;
    final_status: string;
  } | null>(null);

  const [engineerBatchToken, setEngineerBatchToken] = useState('');
  const [workerActionFeedback, setWorkerActionFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Initialize DB
  useEffect(() => {
    const loadOrSeed = <T,>(key: string, seed: T[]): T[] => {
      try {
        const stored = localStorage.getItem(key);
        if (stored) return JSON.parse(stored);
      } catch (e) {
        console.error("Local storage read failure", e);
      }
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    };

    setProjects(loadOrSeed(STORAGE_KEYS.PROJECTS, SEED_PROJECTS));
    setCompanies(loadOrSeed(STORAGE_KEYS.COMPANIES, SEED_COMPANIES));
    setProjectCompanies(loadOrSeed(STORAGE_KEYS.PROJECT_COMPANIES, SEED_PROJECT_COMPANIES));
    setCategories(loadOrSeed(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES));
    setProjectQuotas(loadOrSeed(STORAGE_KEYS.PROJECT_QUOTAS, SEED_PROJECT_QUOTAS));
    setWorkers(loadOrSeed(STORAGE_KEYS.WORKERS, SEED_WORKERS));
  }, []);

  // Sync to local storage
  const syncAndSetWorkers = (newWorkers: Worker[]) => {
    setWorkers(newWorkers);
    localStorage.setItem(STORAGE_KEYS.WORKERS, JSON.stringify(newWorkers));
  };
  const syncAndSetProjects = (newProjects: Project[]) => {
    setProjects(newProjects);
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(newProjects));
  };
  const syncAndSetCompanies = (newCompanies: Company[]) => {
    setCompanies(newCompanies);
    localStorage.setItem(STORAGE_KEYS.COMPANIES, JSON.stringify(newCompanies));
  };
  const syncAndSetProjectCompanies = (newPC: ProjectCompany[]) => {
    setProjectCompanies(newPC);
    localStorage.setItem(STORAGE_KEYS.PROJECT_COMPANIES, JSON.stringify(newPC));
  };
  const syncAndSetCategories = (newCats: Category[]) => {
    setCategories(newCats);
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(newCats));
  };
  const syncAndSetProjectQuotas = (newQuotas: ProjectQuota[]) => {
    setProjectQuotas(newQuotas);
    localStorage.setItem(STORAGE_KEYS.PROJECT_QUOTAS, JSON.stringify(newQuotas));
  };

  // Helper: compute remaining quota vacancy for a project & category
  const getQuotaVacancy = (projectId: string, categoryName: string) => {
    const categoryObj = categories.find(c => c.name.toUpperCase() === categoryName.toUpperCase());
    if (!categoryObj) return { max: 0, activeCount: 0, remaining: 0, found: false };

    const quotaRecord = projectQuotas.find(
      q => q.project_id === projectId && q.category_id === categoryObj.id
    );

    if (!quotaRecord) {
      return { max: 0, activeCount: 0, remaining: 0, found: false };
    }

    const activeCount = workers.filter(
      w => w.project_id === projectId && w.category.toUpperCase() === categoryName.toUpperCase() && w.state === 'active'
    ).length;

    const remaining = Math.max(0, quotaRecord.max_quota - activeCount);
    return {
      id: quotaRecord.id,
      max: quotaRecord.max_quota,
      activeCount,
      remaining,
      found: true
    };
  };

  // Auto-seed forms when selected worker changes
  useEffect(() => {
    const workerObj = workers.find(w => w.id === selectedWorkerId);
    if (workerObj) {
      setEditWorkerFields({
        name: workerObj.name,
        passport: workerObj.passport,
        category: workerObj.category,
        project_id: workerObj.project_id,
        supply_company_id: workerObj.supply_company_id,
        sending_batch: workerObj.sending_batch || '',
        doc_upload_wa: workerObj.doc_upload_wa,
        status: workerObj.status,
        bureau: workerObj.bureau,
        final_status: workerObj.final_status
      });
      setEngineerBatchToken('');
      setWorkerActionFeedback(null);
    } else {
      setEditWorkerFields(null);
    }
  }, [selectedWorkerId, workers]);

  // Handle Recruiter New Worker Submit (stamps state='pending')
  const handleCreateWorker = (e: React.FormEvent) => {
    e.preventDefault();
    setNewWorkerError('');

    const { name, passport, category, project_id, supply_company_id } = newWorkerData;
    if (!name || !passport || !category || !project_id || !supply_company_id) {
      setNewWorkerError('Please fill out all engineering candidate fields.');
      return;
    }

    if (passport.trim().length < 5) {
      setNewWorkerError('Passport must be at least 5 alphanumeric characters.');
      return;
    }

    const passportExists = workers.some(w => w.passport.toUpperCase() === passport.trim().toUpperCase());
    if (passportExists) {
      setNewWorkerError('A deployment candidate with this passport number already exists.');
      return;
    }

    // Recruiter insert rules: inserts as state='pending'
    const newWorker: Worker = {
      id: 'w-' + Date.now(),
      name: name.trim(),
      passport: passport.trim().toUpperCase(),
      category,
      project_id,
      supply_company_id,
      sending_batch: null,
      visa_doc_date: null,
      state: 'pending',
      doc_upload_wa: 'No',
      last_updated: null,
      status: 'Pending',
      bureau: 'Pending',
      final_status: 'Pending',
      created_at: new Date().toISOString()
    };

    const updated = [newWorker, ...workers];
    syncAndSetWorkers(updated);
    setSelectedWorkerId(newWorker.id);
    setIsNewWorkerOpen(false);
    setNewWorkerData({
      name: '',
      passport: '',
      category: '',
      project_id: '',
      supply_company_id: ''
    });
  };

  // Recruiter Update Rules & Actions
  const handleRecruiterUpdatePending = () => {
    if (!selectedWorkerId || !editWorkerFields) return;
    const original = workers.find(w => w.id === selectedWorkerId);
    if (!original || original.state !== 'pending') return;

    if (!editWorkerFields.name || !editWorkerFields.passport || !editWorkerFields.category) {
      setWorkerActionFeedback({ type: 'error', message: 'Fields cannot be empty.' });
      return;
    }

    // Check passport uniqueness if changed
    if (editWorkerFields.passport.toUpperCase() !== original.passport.toUpperCase()) {
      const exists = workers.some(w => w.id !== original.id && w.passport.toUpperCase() === editWorkerFields.passport.toUpperCase());
      if (exists) {
        setWorkerActionFeedback({ type: 'error', message: 'Passport already exists.' });
        return;
      }
    }

    const updated = workers.map(w => {
      if (w.id === selectedWorkerId) {
        return {
          ...w,
          name: editWorkerFields.name,
          passport: editWorkerFields.passport.toUpperCase(),
          category: editWorkerFields.category,
          project_id: editWorkerFields.project_id,
          supply_company_id: editWorkerFields.supply_company_id
        };
      }
      return w;
    });

    syncAndSetWorkers(updated);
    setWorkerActionFeedback({ type: 'success', message: 'Candidate specifications updated successfully as recruiter.' });
  };

  // Recruiter update bureau on approved worker only
  const handleRecruiterUpdateBureau = (bureauVal: string) => {
    if (!selectedWorkerId) return;
    const original = workers.find(w => w.id === selectedWorkerId);
    if (!original) return;

    if (original.state !== 'active' || original.status !== 'Visa Approved (xpact)') {
      setWorkerActionFeedback({
        type: 'error',
        message: 'Recruiters can only update Bureau status when Worker is ACTIVE and status is "Visa Approved (xpact)".'
      });
      return;
    }

    const updated = workers.map(w => {
      if (w.id === selectedWorkerId) {
        return { ...w, bureau: bureauVal };
      }
      return w;
    });

    syncAndSetWorkers(updated);
    setWorkerActionFeedback({ type: 'success', message: `Bureau status updated to ${bureauVal}.` });
  };

  // Engineer Action: Approve worker (pending -> active) by entering sending_batch
  const handleEngineerApprove = () => {
    if (!selectedWorkerId) return;
    const workerObj = workers.find(w => w.id === selectedWorkerId);
    if (!workerObj || workerObj.state !== 'pending') return;

    if (!engineerBatchToken.trim()) {
      setWorkerActionFeedback({ type: 'error', message: 'Batch identifier is strictly required for engineering approval.' });
      return;
    }

    // Quota Enforcement Simulation
    const { max, remaining, found } = getQuotaVacancy(workerObj.project_id, workerObj.category);

    if (!found) {
      setWorkerActionFeedback({
        type: 'error',
        message: `Quota conflict trigger: No quota configuration found for category "${workerObj.category}" in this project. Please configure quota in administrative panel first.`
      });
      return;
    }

    if (remaining <= 0) {
      setWorkerActionFeedback({
        type: 'error',
        message: `Quota Limit Reached: Quota limit reached (0 remaining) for category "${workerObj.category}" in this project. Real-time DB security constraint blocks activation.`
      });
      return;
    }

    // Transition authorized
    const todayStr = new Date().toISOString().substring(0, 10);
    const updated = workers.map(w => {
      if (w.id === selectedWorkerId) {
        return {
          ...w,
          state: 'active' as WorkerState,
          sending_batch: engineerBatchToken.trim(),
          visa_doc_date: todayStr,
          status: 'Visa Approved (xpact)', // Default active starting status
          last_updated: todayStr
        };
      }
      return w;
    });

    syncAndSetWorkers(updated);
    setEngineerBatchToken('');
    setWorkerActionFeedback({
      type: 'success',
      message: `Successfully Approved! Gate passed. Quota allocated. Stamped Batch ${engineerBatchToken.trim()} and date ${todayStr}.`
    });
  };

  // Admin2 Change Handlers
  const handleAdmin2Update = (field: 'doc_upload_wa' | 'status' | 'final_status', value: string) => {
    if (!selectedWorkerId) return;
    const workerObj = workers.find(w => w.id === selectedWorkerId);
    if (!workerObj || workerObj.state !== 'active') {
      setWorkerActionFeedback({ type: 'error', message: 'Admin2 operations can only modify active worker parameters.' });
      return;
    }

    const todayStr = new Date().toISOString().substring(0, 10);
    const updated = workers.map(w => {
      if (w.id === selectedWorkerId) {
        const item = { ...w };
        if (field === 'doc_upload_wa') {
          const oldWA = item.doc_upload_wa;
          item.doc_upload_wa = value as 'Yes' | 'No';
          // trigger: auto stamp last_updated on doc_upload_wa change
          if (oldWA !== value) {
            item.last_updated = todayStr;
          }
        } else if (field === 'status') {
          item.status = value;
        } else if (field === 'final_status') {
          item.final_status = value;
        }
        return item;
      }
      return w;
    });

    syncAndSetWorkers(updated);
    setWorkerActionFeedback({ type: 'success', message: 'Operations parameter updated. Stamped last_updated log where applicable.' });
  };

  // Sysadmin Complete Modify Handler
  const handleSysadminUpdate = () => {
    if (!selectedWorkerId || !editWorkerFields) return;
    const workerObj = workers.find(w => w.id === selectedWorkerId);
    if (!workerObj) return;

    // Check passport uniqueness if changed
    if (editWorkerFields.passport.toUpperCase() !== workerObj.passport.toUpperCase()) {
      const exists = workers.some(w => w.id !== workerObj.id && w.passport.toUpperCase() === editWorkerFields.passport.toUpperCase());
      if (exists) {
        setWorkerActionFeedback({ type: 'error', message: 'Passport already exists globally.' });
        return;
      }
    }

    const updated = workers.map(w => {
      if (w.id === selectedWorkerId) {
        return {
          ...w,
          name: editWorkerFields.name,
          passport: editWorkerFields.passport.toUpperCase(),
          category: editWorkerFields.category,
          project_id: editWorkerFields.project_id,
          supply_company_id: editWorkerFields.supply_company_id,
          sending_batch: editWorkerFields.sending_batch || null,
          doc_upload_wa: editWorkerFields.doc_upload_wa,
          status: editWorkerFields.status,
          bureau: editWorkerFields.bureau,
          final_status: editWorkerFields.final_status,
          last_updated: new Date().toISOString().substring(0, 10)
        };
      }
      return w;
    });

    syncAndSetWorkers(updated);
    setWorkerActionFeedback({ type: 'success', message: 'SysAdmin master overwrite completed. Bypassed default transition constraints.' });
  };

  // Delete Candidate (Sysadmin only)
  const handleDeleteWorker = (id: string) => {
    if (window.confirm('Are you absolutely sure you want to permanently purge this worker profile? This drops all logs.')) {
      const updated = workers.filter(w => w.id !== id);
      syncAndSetWorkers(updated);
      setSelectedWorkerId(updated[0]?.id || null);
    }
  };

  // Sysadmin setup handlers
  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.name) return;

    if (projects.some(p => p.name.toUpperCase() === newProject.name.toUpperCase())) {
      alert('Project with this name already exists.');
      return;
    }

    const pj: Project = {
      id: 'proj-' + Date.now(),
      name: newProject.name.trim(),
      description: newProject.description.trim(),
      created_at: new Date().toISOString()
    };

    syncAndSetProjects([...projects, pj]);
    setNewProject({ name: '', description: '' });
  };

  const handleAddCompany = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.name) return;

    if (companies.some(c => c.name.toUpperCase() === newCompany.name.toUpperCase())) {
      alert('Company with this name already exists.');
      return;
    }

    const cp: Company = {
      id: 'comp-' + Date.now(),
      name: newCompany.name.trim(),
      created_at: new Date().toISOString()
    };

    syncAndSetCompanies([...companies, cp]);
    setNewCompany({ name: '' });
  };

  const handleAssociateProjectCompany = (e: React.FormEvent) => {
    e.preventDefault();
    const { project_id, company_id } = associateProj;
    if (!project_id || !company_id) return;

    const exists = projectCompanies.some(pc => pc.project_id === project_id && pc.company_id === company_id);
    if (exists) {
      alert('These entities are already associated.');
      return;
    }

    const pc: ProjectCompany = {
      id: 'pc-' + Date.now(),
      project_id,
      company_id,
      created_at: new Date().toISOString()
    };

    syncAndSetProjectCompanies([...projectCompanies, pc]);
    setAssociateProj({ project_id: '', company_id: '' });
  };

  const handleSetQuota = (e: React.FormEvent) => {
    e.preventDefault();
    const { project_id, category_name, max_quota } = quotaForm;
    if (!project_id || !category_name || max_quota < 0) return;

    const categoryObj = categories.find(c => c.name.toUpperCase() === category_name.toUpperCase());
    if (!categoryObj) {
      alert('Category lookup failure.');
      return;
    }

    const existingQuota = projectQuotas.find(q => q.project_id === project_id && q.category_id === categoryObj.id);

    if (existingQuota) {
      const updated = projectQuotas.map(q => {
        if (q.id === existingQuota.id) {
          return { ...q, max_quota };
        }
        return q;
      });
      syncAndSetProjectQuotas(updated);
    } else {
      const newQuota: ProjectQuota = {
        id: 'pq-' + Date.now(),
        project_id,
        category_id: categoryObj.id,
        max_quota,
        created_at: new Date().toISOString()
      };
      syncAndSetProjectQuotas([...projectQuotas, newQuota]);
    }

    alert('Category quota updated successfully.');
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    if (categories.some(c => c.name.toUpperCase() === newCategoryName.trim().toUpperCase())) {
      alert('Category already exists.');
      return;
    }

    const newCat: Category = {
      id: 'cat-' + Date.now(),
      name: newCategoryName.trim().toUpperCase(),
      created_at: new Date().toISOString()
    };

    syncAndSetCategories([...categories, newCat]);
    setNewCategoryName('');
  };

  const handleDeleteCategory = (id: string, name: string) => {
    const isUsing = workers.some(w => w.category.toUpperCase() === name.toUpperCase());
    if (isUsing) {
      alert('Cannot delete this category because active candidates are in training or transit.');
      return;
    }
    const updated = categories.filter(c => c.id !== id);
    syncAndSetCategories(updated);
  };

  // SheetJS Excel/CSV Exporter
  const handleExportExcel = () => {
    // Generate detailed table objects for export
    const exportData = filteredWorkers.map((w, index) => {
      const projectObj = projects.find(p => p.id === w.project_id);
      const companyObj = companies.find(c => c.id === w.supply_company_id);
      return {
        '#': index + 1,
        'Full Name': w.name,
        'Passport Num': w.passport,
        'Category/Role': w.category,
        'Allocated Project': projectObj ? projectObj.name : 'Unallocated',
        'Supply Recruiting Agency': companyObj ? companyObj.name : 'Direct Intake',
        'State': w.state.toUpperCase(),
        'Sending Batch Token': w.sending_batch || 'N/A',
        'Visa Approved/Doc Stamp Date': w.visa_doc_date || 'N/A',
        'Work Authorization (WA) Uploaded': w.doc_upload_wa,
        'Current Stage Status': w.status,
        'Bureau Operations Level': w.bureau,
        'Final Port Status': w.final_status,
        'Last Milestone Change Log': w.last_updated || 'N/A'
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Candidates Export');

    // Generate buffer & trigger download
    XLSX.writeFile(workbook, `Worker_Deployment_System_Export_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  // Workers state calculation with filters
  const filteredWorkers = workers.filter(w => {
    const matchesSearch =
      w.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      w.passport.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProject = projectFilter === 'ALL' || w.project_id === projectFilter;
    const matchesCategory = categoryFilter === 'ALL' || w.category === categoryFilter;
    const matchesCompany = companyFilter === 'ALL' || w.supply_company_id === companyFilter;
    const matchesStatus = statusFilter === 'ALL' || w.status === statusFilter || w.final_status === statusFilter || w.bureau === statusFilter;
    const matchesState = stateFilter === 'ALL' || w.state === stateFilter;
    return matchesSearch && matchesProject && matchesCategory && matchesCompany && matchesStatus && matchesState;
  });

  // Calculate stats based on project filter in dashboard
  const getDashMetrics = () => {
    const subset = dashProjectFilter === 'ALL'
      ? workers
      : workers.filter(w => w.project_id === dashProjectFilter);

    const totalRegistered = subset.length;
    const activeCount = subset.filter(w => w.state === 'active').length;
    const visaApproved = subset.filter(w => w.status === 'Visa Approved (xpact)').length;
    const arrived = subset.filter(w => w.final_status === 'Arrived').length;

    // Get current project quotas total
    let totalMaxQuota = 0;
    const relevantProjects = dashProjectFilter === 'ALL' ? projects.map(p => p.id) : [dashProjectFilter];
    projectQuotas.forEach(pq => {
      if (relevantProjects.includes(pq.project_id)) {
        totalMaxQuota += pq.max_quota;
      }
    });

    return {
      totalRegistered,
      activeCount,
      visaApproved,
      arrived,
      totalMaxQuota
    };
  };

  const metrics = getDashMetrics();

  // Find linked companies for selected project in form
  const availableCompaniesForAddForm = newWorkerData.project_id
    ? projectCompanies
        .filter(pc => pc.project_id === newWorkerData.project_id)
        .map(pc => companies.find(c => c.id === pc.company_id))
        .filter(Boolean) as Company[]
    : [];

  const activeWorkerDetailsObj = workers.find(w => w.id === selectedWorkerId);

  return (
    <div id="app_root" className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-900 overflow-hidden" style={{ height: '100vh' }}>
      
      {/* SIDEBAR NAVIGATION - Styled from Geometric Balance Theme */}
      <aside id="wt_sidebar" className="w-full md:w-64 bg-slate-900 text-white flex flex-col border-b md:border-b-0 md:border-r border-slate-800 shrink-0">
        
        {/* Brand Banner */}
        <div className="p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center font-bold text-lg select-none text-white">
              W
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-md tracking-tight">WDT Console</span>
              <span className="text-[10px] text-slate-400 tracking-wider font-mono">ROLE GATE v1.2</span>
            </div>
          </div>
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" title="Systems Active"></span>
        </div>

        {/* Dynamic Navigation Menu */}
        <nav className="flex-1 p-4 flex flex-col gap-1.5 overflow-y-auto">
          
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mb-2 select-none">
            Main Portal
          </div>

          <button
            id="tab_opt_dash"
            onClick={() => setActiveTab('dashboard')}
            className={`px-3 py-2.5 rounded-lg flex items-center gap-3 text-sm transition-all duration-200 text-left ${
              activeTab === 'dashboard'
                ? 'bg-slate-800 text-indigo-400 font-semibold border-l-4 border-indigo-500 pl-2'
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
            }`}
          >
            <Grid size={16} />
            <span>Overview Dashboard</span>
          </button>

          <button
            id="tab_opt_workers"
            onClick={() => {
              setActiveTab('workers');
              setWorkerActionFeedback(null);
            }}
            className={`px-3 py-2.5 rounded-lg flex items-center gap-3 text-sm transition-all duration-200 text-left ${
              activeTab === 'workers'
                ? 'bg-slate-800 text-indigo-400 font-semibold border-l-4 border-indigo-500 pl-2'
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
            }`}
          >
            <Users size={16} />
            <span>Workers Directory</span>
          </button>

          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-5 mb-2 select-none">
            SysAdmin Controls
          </div>

          <button
            id="tab_opt_quotas"
            onClick={() => setActiveTab('quotas')}
            className={`px-3 py-2.5 rounded-lg flex items-center gap-3 text-sm transition-all duration-200 text-left ${
              activeTab === 'quotas'
                ? 'bg-slate-800 text-indigo-400 font-semibold border-l-4 border-indigo-500 pl-2'
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
            }`}
          >
            <Briefcase size={16} />
            <span>Project Quotas</span>
            {currentRole !== 'sysadmin' && (
              <span className="ml-auto text-[10px] bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded font-mono">LOCK</span>
            )}
          </button>

          <button
            id="tab_opt_companies"
            onClick={() => setActiveTab('companies')}
            className={`px-3 py-2.5 rounded-lg flex items-center gap-3 text-sm transition-all duration-200 text-left ${
              activeTab === 'companies'
                ? 'bg-slate-800 text-indigo-400 font-semibold border-l-4 border-indigo-500 pl-2'
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
            }`}
          >
            <Building2 size={16} />
            <span>Recruiter Guilds</span>
            {currentRole !== 'sysadmin' && (
              <span className="ml-auto text-[10px] bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded font-mono">LOCK</span>
            )}
          </button>

          {/* Role Status Panel Inside Sidebar */}
          <div className="mt-auto bg-slate-950 p-4 rounded-xl border border-slate-800/80 text-xs">
            <div className="flex items-center gap-2 text-indigo-400 font-bold mb-1">
              <Shield size={12} />
              <span>Current Role Rights</span>
            </div>
            <p className="text-slate-400 leading-tight mb-2">
              {currentRole === 'sysadmin' && 'Full superuser. Bypasses triggers, edits dropdown lists, registers roles, updates quotas.'}
              {currentRole === 'recruiter' && 'Registers new deployment candidates. Tracks visa applications, updates Bureau levels.'}
              {currentRole === 'engineer' && 'Authorizes candidate activations. Validates sending batches & enforces remaining quotas.'}
              {currentRole === 'admin2' && 'Operations specialist. Uploads documents, tracks work authorization, update final status.'}
              {currentRole === 'dashboard' && 'Read-only access. Monitor live funnels, export reports to Excel formats.'}
            </p>
            <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-semibold font-mono">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce"></span>
              <span>RLS Active</span>
            </div>
          </div>
        </nav>
      </aside>

      {/* MAIN CONTAINER */}
      <main className="flex-1 flex flex-col h-full overflow-hidden min-w-0" style={{ height: '100%' }}>
        
        {/* TOP HEADER - Integrates Dynamic Role Selection */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <span>National Operations Gateway</span>
              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-semibold font-mono border border-slate-200">
                2026 Admin
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-4">
            
            {/* Interactive simulation controls (Role simulation) */}
            <div className="bg-slate-50 border border-slate-200 px-3 py-1 bg-indigo-50/10 border-indigo-100 rounded-lg flex items-center gap-2">
              <span className="text-xs font-bold text-indigo-700 whitespace-nowrap">Logged Role:</span>
              <select
                id="role_simulator_selector"
                value={currentRole}
                onChange={(e) => {
                  const roleVal = e.target.value as UserRole;
                  setCurrentRole(roleVal);
                  setWorkerActionFeedback(null);
                  if (roleVal !== 'sysadmin' && (activeTab === 'quotas' || activeTab === 'companies')) {
                    setActiveTab('dashboard');
                  }
                }}
                className="bg-white border border-slate-300 rounded text-xs font-semibold py-1 px-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="sysadmin">System Admin (sysadmin)</option>
                <option value="recruiter">Intake Recruiter (recruiter)</option>
                <option value="engineer">Approving Engineer (engineer)</option>
                <option value="admin2">Operations Officer (admin2)</option>
                <option value="dashboard">Executive Viewer (dashboard)</option>
              </select>
            </div>

            <div className="hidden lg:flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full" title="DB connection live"></span>
              <span className="text-xs font-semibold text-slate-500">Live Client DB</span>
            </div>

            <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center font-bold text-xs text-indigo-300 border border-slate-700">
              {currentRole.slice(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        {/* WORKSPACE AREA with customized views */}
        <div className="flex-1 p-6 overflow-y-auto bg-slate-50/50">

          {/* ==================== SCREEN 1: OVERVIEW DASHBOARD ==================== */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              
              {/* Filter Area */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="font-bold text-slate-800 text-base">Analytical Operations Desk</h2>
                  <p className="text-xs text-slate-500">Funnel pipeline, category quotas, and deployment progress metrics.</p>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <span className="text-xs font-semibold text-slate-600 whitespace-nowrap">Filter Analytics:</span>
                  <select
                    value={dashProjectFilter}
                    onChange={(e) => setDashProjectFilter(e.target.value)}
                    className="bg-white border border-slate-300 rounded-lg text-xs font-semibold py-1.5 px-3 text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-full sm:w-auto"
                  >
                    <option value="ALL">All Active Projects ({projects.length})</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 4 Cards Styled Exactly like Geometric Balance Design HTML */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                
                <div className="bg-white border border-slate-200 p-5 rounded-lg shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Total Registered</p>
                  <h3 className="text-3xl font-bold text-slate-800">{metrics.totalRegistered}</h3>
                  <p className="text-xs text-indigo-600 mt-2 font-medium">In-intake pending & active pool</p>
                </div>

                <div className="bg-white border border-slate-200 p-5 rounded-lg shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Active (Approved)</p>
                  <h3 className="text-3xl font-bold text-slate-800 text-emerald-600">{metrics.activeCount}</h3>
                  <p className="text-xs text-slate-500 mt-2">
                    {metrics.totalMaxQuota > 0
                      ? `${Math.round((metrics.activeCount / metrics.totalMaxQuota) * 100)}% of total allocated quota`
                      : 'No max quota allocated'}
                  </p>
                </div>

                <div className="bg-white border border-slate-200 p-5 rounded-lg shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Visa Approved (XPACT)</p>
                  <h3 className="text-3xl font-bold text-slate-800 text-indigo-600">{metrics.visaApproved}</h3>
                  <p className="text-xs text-emerald-600 mt-2 font-medium">Ready for transit scheduling</p>
                </div>

                <div className="bg-white border border-slate-200 p-5 rounded-lg shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Arrived / Deployed</p>
                  <h3 className="text-3xl font-bold text-slate-800 text-indigo-900">{metrics.arrived}</h3>
                  <p className="text-xs text-indigo-500 mt-2 font-semibold flex items-center gap-1">
                    <span>{metrics.activeCount > 0 ? `${Math.round((metrics.arrived / metrics.activeCount) * 100)}% active arrivals` : '0%'}</span>
                  </p>
                </div>
              </div>

              {/* Lower Section Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left Side: Quotas Vacancy Directory */}
                <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg flex flex-col overflow-hidden shadow-sm">
                  <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm">Automated Quota Vacancy View</h3>
                      <p className="text-xs text-slate-500">Real-time category capacity checks. Red caps block recruitment.</p>
                    </div>
                    <button
                      onClick={() => {
                        setActiveTab('workers');
                        setStateFilter('pending');
                      }}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                    >
                      <span>Approve Pending</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>

                  <div className="p-4 overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-slate-500 font-medium text-xs uppercase tracking-wider">
                        <tr>
                          <th className="px-4 py-3 border-b border-slate-100">Allocated Project</th>
                          <th className="px-4 py-3 border-b border-slate-100">Category / Trade</th>
                          <th className="px-4 py-3 border-b border-slate-100 text-center">Max Cap</th>
                          <th className="px-4 py-3 border-b border-slate-100 text-center">Active Count</th>
                          <th className="px-4 py-3 border-b border-slate-100 text-center">Remaining</th>
                          <th className="px-4 py-3 border-b border-slate-100 w-32">Usage Progress</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {projectQuotas
                          .filter(q => dashProjectFilter === 'ALL' ? true : q.project_id === dashProjectFilter)
                          .map(q => {
                            const pName = projects.find(p => p.id === q.project_id)?.name || 'N/A';
                            const cName = categories.find(c => c.id === q.category_id)?.name || 'N/A';
                            const activeCount = workers.filter(w => w.project_id === q.project_id && w.category === cName && w.state === 'active').length;
                            const remaining = Math.max(0, q.max_quota - activeCount);
                            const fillPercent = q.max_quota > 0 ? Math.min(100, Math.round((activeCount / q.max_quota) * 100)) : 0;

                            let progressColor = 'bg-indigo-500';
                            if (fillPercent >= 100) progressColor = 'bg-rose-500';
                            else if (fillPercent >= 75) progressColor = 'bg-amber-500';

                            return (
                              <tr key={q.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-4 py-3.5 text-xs text-slate-800 truncate" style={{ maxWidth: '150px' }} title={pName}>
                                  {pName}
                                </td>
                                <td className="px-4 py-3.5 text-xs text-slate-900 font-bold">{cName}</td>
                                <td className="px-4 py-3.5 text-xs text-center text-slate-600 font-mono">{q.max_quota}</td>
                                <td className="px-4 py-3.5 text-xs text-center text-slate-600 font-mono">{activeCount}</td>
                                <td className="px-4 py-3.5 text-xs text-center font-mono">
                                  {remaining === 0 ? (
                                    <span className="bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded font-bold text-[10px]">0 CAP</span>
                                  ) : (
                                    <span className="text-emerald-700 font-bold">{remaining}</span>
                                  )}
                                </td>
                                <td className="px-4 py-3.5 text-xs">
                                  <div className="space-y-1">
                                    <div className="flex justify-between text-[10px] text-slate-400">
                                      <span>{fillPercent}%</span>
                                    </div>
                                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden w-full">
                                      <div className={`h-full ${progressColor}`} style={{ width: `${fillPercent}%` }}></div>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        {projectQuotas.filter(q => dashProjectFilter === 'ALL' ? true : q.project_id === dashProjectFilter).length === 0 && (
                          <tr>
                            <td colSpan={6} className="text-center py-8 text-xs text-slate-400">
                              No quotas defined. Log in as System Admin to specify categories and limits.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Right Side Card: Regional/Recruiting Guild Contribution */}
                <div className="bg-white border border-slate-200 rounded-lg flex flex-col p-6 shadow-sm">
                  <h3 className="font-bold text-slate-800 text-sm mb-4">Pipeline State Breakdown</h3>
                  
                  <div className="flex-1 flex flex-col gap-6">
                    
                    {/* Tiny stats box exact like Geometric Balance Keynote Starts in 12m banner */}
                    <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4">
                      <div className="text-xs font-bold text-indigo-600 uppercase mb-1">Transit Readiness</div>
                      <h4 className="text-base font-bold text-indigo-900 leading-snug">
                        {workers.filter(w => w.state === 'active' && w.status === 'Visa Approved (xpact)' && w.bureau === 'Complete').length} Workers Ready for Booking
                      </h4>
                      <p className="text-xs text-indigo-700 mt-1">Visa approved and bureau check complete.</p>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Recruiting Agencies Pool</h4>
                      
                      <div className="space-y-3 font-medium">
                        {companies.map(comp => {
                          const associatedCount = workers.filter(w => w.supply_company_id === comp.id).length;
                          const totalWorkersCount = workers.length;
                          let percent = totalWorkersCount > 0 ? Math.round((associatedCount / totalWorkersCount) * 100) : 0;

                          return (
                            <div key={comp.id} className="space-y-1">
                              <div className="flex justify-between items-end text-xs">
                                <span className="text-slate-700 font-bold truncate pr-2 max-w-[150px]" title={comp.name}>{comp.name}</span>
                                <span className="text-slate-500 font-mono">{associatedCount} candidates ({percent}%)</span>
                              </div>
                              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-500" style={{ width: `${percent}%` }}></div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Quick Trigger Info box */}
                    <div className="mt-auto border-t border-slate-100 pt-4 flex gap-2 items-start text-xs text-slate-500">
                      <Info size={14} className="text-indigo-500 flex-shrink-0 mt-0.5" />
                      <span>
                        Quota checks act at database trigger levels. Applications cannot recruit beyond allocated project constraints.
                      </span>
                    </div>

                  </div>
                </div>

              </div>

            </div>
          )}


          {/* ==================== SCREEN 2: WORKERS DIRECTORY (LARGE SPREADSHEEET VIEW) ==================== */}
          {activeTab === 'workers' && (
            <div id="wdt_spreadsheet_tab" className="flex flex-col xl:flex-row gap-6 min-h-0">
              
              {/* Workers Grid View Layout */}
              <div className="flex-1 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col shadow-sm">
                
                {/* Search and Filters Header */}
                <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col gap-3">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div className="relative w-full md:w-64">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search name or passport..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9 pr-4 py-1.5 text-xs w-full bg-white border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                      {(currentRole === 'recruiter' || currentRole === 'sysadmin') && (
                        <button
                          id="btn_add_worker_trigger"
                          onClick={() => {
                            setNewWorkerError('');
                            setIsNewWorkerOpen(true);
                          }}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 px-3 rounded-lg flex items-center gap-1.5 shadow-sm transition-colors whitespace-nowrap"
                        >
                          <Plus size={14} />
                          <span>Intake Candidate</span>
                        </button>
                      )}

                      <button
                        onClick={handleExportExcel}
                        className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-bold py-2 px-3 rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
                        title="Download standard Excel layout"
                      >
                        <FileSpreadsheet size={14} className="text-emerald-600" />
                        <span>Export Grid</span>
                      </button>
                    </div>
                  </div>

                  {/* Refined Filters Row */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2 pt-1">
                    <div>
                      <select
                        value={projectFilter}
                        onChange={(e) => setProjectFilter(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-[11px] font-bold text-slate-600 focus:outline-none"
                      >
                        <option value="ALL">Projects: All</option>
                        {projects.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-[11px] font-bold text-slate-600 focus:outline-none"
                      >
                        <option value="ALL">Trades: All</option>
                        {categories.map(c => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <select
                        value={companyFilter}
                        onChange={(e) => setCompanyFilter(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-[11px] font-bold text-slate-600 focus:outline-none"
                      >
                        <option value="ALL">Agencies: All</option>
                        {companies.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <select
                        value={stateFilter}
                        onChange={(e) => {
                          setStateFilter(e.target.value as any);
                          setStatusFilter('ALL');
                        }}
                        className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-[11px] font-bold text-slate-600 focus:outline-none"
                      >
                        <option value="ALL">State: All</option>
                        <option value="pending">State: Pending Candidates</option>
                        <option value="active">State: Active Workers</option>
                      </select>
                    </div>

                    <div>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-[11px] font-bold text-slate-600 focus:outline-none focus:ring-1"
                      >
                        <option value="ALL">Status/Bureau: All</option>
                        <optgroup label="Visa Status">
                          <option value="Pending">Pending</option>
                          <option value="Visa Approved (xpact)">Visa Approved (xpact)</option>
                          <option value="Visa Reject (xpact)">Visa Reject (xpact)</option>
                          <option value="Applied second time">Applied second time</option>
                        </optgroup>
                        <optgroup label="Bureau Gate">
                          <option value="Complete">Bureau Complete</option>
                          <option value="Reject">Bureau Reject</option>
                        </optgroup>
                        <optgroup label="Final Port Status">
                          <option value="Booked">Transit: Booked</option>
                          <option value="Arrived">Transit: Arrived</option>
                        </optgroup>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Spreadsheet Table Container */}
                <div className="flex-1 overflow-auto max-h-[500px] xl:max-h-[calc(100vh-270px)]">
                  <table className="col-span-2 w-full text-[11px] md:text-xs text-left border-collapse select-none">
                    <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider sticky top-0 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3">Engineering Name</th>
                        <th className="px-3 py-3">Passport</th>
                        <th className="px-3 py-3">Trade / Role</th>
                        <th className="px-3 py-3">Project</th>
                        <th className="px-3 py-3">State</th>
                        <th className="px-3 py-3">Visa Status</th>
                        <th className="px-3 py-3">Bureau Ops</th>
                        <th className="px-3 py-3">Transit Level</th>
                        <th className="px-3 py-3">WA Doc</th>
                        {currentRole === 'sysadmin' && <th className="px-3 py-3 text-center">Action</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredWorkers.map(w => {
                        const projectObj = projects.find(p => p.id === w.project_id);
                        const isSelected = selectedWorkerId === w.id;

                        // Color styles matching Geometric Balance theme helper
                        let stateBadgeHex = 'bg-slate-100 text-slate-600';
                        if (w.state === 'active') stateBadgeHex = 'bg-emerald-100 text-emerald-700';

                        let visaBadgeHex = 'bg-slate-50 text-slate-500';
                        if (w.status === 'Visa Approved (xpact)') visaBadgeHex = 'bg-indigo-100 text-indigo-700';
                        else if (w.status === 'Visa Reject (xpact)') visaBadgeHex = 'bg-rose-100 text-rose-700';

                        let bureauBadgeHex = 'bg-slate-50 text-slate-500';
                        if (w.bureau === 'Complete') bureauBadgeHex = 'bg-emerald-100 text-emerald-700';
                        else if (w.bureau === 'Reject') bureauBadgeHex = 'bg-rose-100 text-rose-700';

                        let finalBadgeHex = 'bg-slate-50 text-slate-500';
                        if (w.final_status === 'Arrived') finalBadgeHex = 'bg-indigo-900 text-white font-semibold';
                        else if (w.final_status === 'Booked') finalBadgeHex = 'bg-indigo-50 text-indigo-800';

                        return (
                          <tr
                            key={w.id}
                            id={`row_${w.id}`}
                            onClick={() => setSelectedWorkerId(w.id)}
                            className={`cursor-pointer transition-colors ${
                              isSelected ? 'bg-indigo-50/70 border-l-4 border-indigo-500 pl-2 font-semibold' : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="px-4 py-3 font-semibold text-slate-900">
                              <div className="flex flex-col">
                                <span>{w.name}</span>
                                <span className="text-[10px] text-slate-400 font-mono font-normal">Registered {new Date(w.created_at).toLocaleDateString()}</span>
                              </div>
                            </td>
                            <td className="px-3 py-3 font-mono text-slate-700 font-bold">{w.passport}</td>
                            <td className="px-3 py-3 font-medium text-slate-700">{w.category}</td>
                            <td className="px-3 py-3 text-slate-500 truncate max-w-[140px]" title={projectObj?.name}>
                              {projectObj ? projectObj.name : 'Unknown project'}
                            </td>
                            <td className="px-3 py-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-tight ${stateBadgeHex}`}>
                                {w.state}
                              </span>
                            </td>
                            <td className="px-3 py-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${visaBadgeHex}`}>
                                {w.status}
                              </span>
                            </td>
                            <td className="px-3 py-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${bureauBadgeHex}`}>
                                {w.bureau}
                              </span>
                            </td>
                            <td className="px-3 py-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${finalBadgeHex}`}>
                                {w.final_status}
                              </span>
                            </td>
                            <td className="px-3 py-3 font-mono">
                              {w.doc_upload_wa === 'Yes' ? (
                                <span className="text-emerald-600 font-bold">YES</span>
                              ) : (
                                <span className="text-slate-400">NO</span>
                              )}
                            </td>
                            {currentRole === 'sysadmin' && (
                              <td className="px-3 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                                <button
                                  onClick={() => handleDeleteWorker(w.id)}
                                  className="text-rose-500 hover:text-rose-700 p-1 rounded hover:bg-rose-50"
                                  title="Delete profile"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </td>
                            )}
                          </tr>
                        );
                      })}
                      {filteredWorkers.length === 0 && (
                        <tr>
                          <td colSpan={10} className="text-center py-10 text-xs text-slate-400">
                            No deployment workers match your active search filters. Adjust inputs.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Footer Count Area */}
                <div className="bg-slate-50 border-t border-slate-100 p-3 flex justify-between text-xs text-slate-500">
                  <span>Displaying <b>{filteredWorkers.length}</b> candidates out of <b>{workers.length}</b> total.</span>
                  <span>SheetJS spreadsheet compatibility active.</span>
                </div>

              </div>

              {/* RIGHT SIDEBAR: ROLE INTERACTION CONTROL DECK */}
              <div className="w-full xl:w-96 bg-white border border-slate-200 rounded-xl p-5 flex flex-col shadow-sm max-h-[800px] overflow-y-auto">
                <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
                  <Settings size={15} className="text-indigo-600" />
                  <span>Deployment Control Terminal</span>
                </h3>

                {activeWorkerDetailsObj && editWorkerFields ? (
                  <div className="mt-4 space-y-5 flex-1 flex flex-col">
                    
                    {/* Basic specs of the selected attendee */}
                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/50 space-y-2">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-slate-800 text-sm leading-tight">{activeWorkerDetailsObj.name}</h4>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          activeWorkerDetailsObj.state === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {activeWorkerDetailsObj.state}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-y-1.5 text-xs text-slate-500 pt-1">
                        <div>Passport number:</div>
                        <div className="font-mono text-slate-800 font-bold">{activeWorkerDetailsObj.passport}</div>
                        <div>Assigned Trade:</div>
                        <div className="text-slate-800 font-medium">{activeWorkerDetailsObj.category}</div>
                        <div>Designated Project:</div>
                        <div className="text-slate-800 truncate" title={projects.find(p => p.id === activeWorkerDetailsObj.project_id)?.name}>
                          {projects.find(p => p.id === activeWorkerDetailsObj.project_id)?.name || 'None'}
                        </div>
                        <div>Supply Agency:</div>
                        <div className="text-slate-800 truncate" title={companies.find(c => c.id === activeWorkerDetailsObj.supply_company_id)?.name}>
                          {companies.find(c => c.id === activeWorkerDetailsObj.supply_company_id)?.name || 'Direct'}
                        </div>
                      </div>

                      {activeWorkerDetailsObj.sending_batch && (
                        <div className="mt-2 pt-2 border-t border-slate-200 text-xs flex justify-between font-mono">
                          <span className="text-slate-400">BATCH: {activeWorkerDetailsObj.sending_batch}</span>
                          <span className="text-indigo-600">STAMP: {activeWorkerDetailsObj.visa_doc_date}</span>
                        </div>
                      )}
                    </div>

                    {/* INTERACTIVE WORKER ACTION COMPONENT BASED ON EXPLICIT ROLE */}
                    <div className="p-4 rounded-xl border border-indigo-100 bg-indigo-50/30 flex-1 flex flex-col gap-3 min-h-[220px]">
                      
                      <div className="flex items-center gap-2 text-indigo-800 font-bold text-xs">
                        <Shield size={14} className="text-indigo-600" />
                        <span>Interactive Portal: {currentRole === 'sysadmin' ? 'Master Write' : currentRole.toUpperCase()}</span>
                      </div>

                      {/* feedback log box */}
                      {workerActionFeedback && (
                        <div className={`p-2.5 rounded-lg text-xs leading-normal font-medium flex items-start gap-1.5 ${
                          workerActionFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' : 'bg-rose-50 text-rose-800 border border-rose-100'
                        }`}>
                          {workerActionFeedback.type === 'success' ? <Check size={14} className="flex-shrink-0" /> : <AlertTriangle size={14} className="flex-shrink-0" />}
                          <span>{workerActionFeedback.message}</span>
                        </div>
                      )}

                      {/* --- ROLE A: EXECUTIVE VIEWER (dashboard) --- */}
                      {currentRole === 'dashboard' && (
                        <div className="text-xs text-slate-500 space-y-3 flex flex-col justify-center items-center text-center p-4 mt-4">
                          <HelpCircle size={32} className="text-slate-400" />
                          <p>
                            You have <b>Read-Only permission</b> as an Executive Dashboard viewer.
                          </p>
                          <p className="bg-white border border-slate-200 p-2 rounded text-[11px] text-slate-400 italic">
                            Select Recruiter, Engineer, Admin2, or SysAdmin in the header simulator to interact with this gate.
                          </p>
                        </div>
                      )}

                      {/* --- ROLE B: RECRUITER (recruiter) --- */}
                      {currentRole === 'recruiter' && (
                        <div className="space-y-4">
                          {activeWorkerDetailsObj.state === 'pending' ? (
                            <div className="space-y-3">
                              <p className="text-[11px] text-slate-500">
                                As a **Recruiter**, you are authorized to edit candidate particulars (name, passport, trade, project) while their deployment is in `pending` stage.
                              </p>
                              
                              <div className="space-y-2 text-xs">
                                <div>
                                  <label className="block text-slate-500 mb-1">Full Candidate Name</label>
                                  <input
                                    type="text"
                                    value={editWorkerFields.name}
                                    onChange={(e) => setEditWorkerFields({ ...editWorkerFields, name: e.target.value })}
                                    className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-slate-800"
                                  />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label className="block text-slate-500 mb-1">Passport No.</label>
                                    <input
                                      type="text"
                                      value={editWorkerFields.passport}
                                      onChange={(e) => setEditWorkerFields({ ...editWorkerFields, passport: e.target.value.toUpperCase() })}
                                      className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-slate-800 font-mono font-bold"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-slate-500 mb-1">Assigned Trade</label>
                                    <select
                                      value={editWorkerFields.category}
                                      onChange={(e) => setEditWorkerFields({ ...editWorkerFields, category: e.target.value })}
                                      className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-slate-800 text-xs font-semibold"
                                    >
                                      {categories.map(cat => (
                                        <option key={cat.id} value={cat.name}>{cat.name}</option>
                                      ))}
                                    </select>
                                  </div>
                                </div>
                              </div>

                              <button
                                onClick={handleRecruiterUpdatePending}
                                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-1.5 px-3 rounded-lg transition-colors shadow-sm"
                              >
                                Commit Candidate Specs
                              </button>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              <p className="text-[11px] text-slate-500 leading-tight">
                                This worker is **ACTIVE**. Recruiter update permissions are locked except for updating **Bureau operations** if Visa status is &quot;Visa Approved (xpact)&quot;.
                              </p>

                              {activeWorkerDetailsObj.status === 'Visa Approved (xpact)' ? (
                                <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-2">
                                  <label className="block text-xs font-bold text-slate-700">Update Bureau Operations status:</label>
                                  <select
                                    value={activeWorkerDetailsObj.bureau}
                                    onChange={(e) => handleRecruiterUpdateBureau(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 text-xs text-slate-800 focus:outline-none"
                                  >
                                    <option value="Pending">Pending Check</option>
                                    <option value="Complete">Complete / Approved</option>
                                    <option value="Reject">Reject / Refused</option>
                                  </select>
                                </div>
                              ) : (
                                <div className="p-3 bg-slate-100 text-slate-400 border border-slate-200 rounded-lg text-center text-[11px]">
                                  Bureaus operations are locked because Visa status is not &quot;Visa Approved&quot;. Currently: <b>{activeWorkerDetailsObj.status}</b>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* --- ROLE C: APPROVING ENGINEER (engineer) --- */}
                      {currentRole === 'engineer' && (
                        <div className="space-y-4">
                          {activeWorkerDetailsObj.state === 'pending' ? (
                            <div className="space-y-3">
                              <div className="p-3 bg-white border border-indigo-100 rounded-lg space-y-2">
                                <h5 className="font-bold text-slate-800 text-xs">Verify Critical Category Quota:</h5>
                                
                                {(() => {
                                  // Compute dynamic quota checks mimicking SQL Trigger
                                  const { max, activeCount, remaining, found } = getQuotaVacancy(
                                    activeWorkerDetailsObj.project_id,
                                    activeWorkerDetailsObj.category
                                  );

                                  return (
                                    <div className="space-y-1.5 text-xs text-slate-600">
                                      <div className="flex justify-between font-medium">
                                        <span>Quota for {activeWorkerDetailsObj.category}:</span>
                                        <span className="font-bold text-slate-800">{activeCount} / {found ? max : 'No limits'}</span>
                                      </div>
                                      <div className="flex justify-between text-xs">
                                        <span>Remaining Vacancy:</span>
                                        {remaining <= 0 ? (
                                          <span className="text-rose-600 font-bold uppercase">0 remaining (LOCKED)</span>
                                        ) : (
                                          <span className="text-emerald-600 font-bold">{remaining} slots left</span>
                                        )}
                                      </div>
                                      <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                          className={`h-full ${remaining <= 0 ? 'bg-rose-500' : 'bg-indigo-500'}`}
                                          style={{ width: `${max > 0 ? (activeCount / max) * 100 : 0}%` }}
                                        ></div>
                                      </div>

                                      {remaining <= 0 && found && (
                                        <div className="mt-2.5 bg-rose-50 text-rose-800 p-2 rounded-lg border border-rose-100 flex items-start gap-1.5 text-[11px] font-bold">
                                          <AlertTriangle size={14} className="flex-shrink-0 text-rose-500 mt-0.5" />
                                          <span>TRIGGER GATE: DB trigger will actively throw exception and block. Quota limit reached (0 remaining).</span>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })()}
                              </div>

                              <div className="space-y-2">
                                <label className="block text-xs font-bold text-slate-700">Enter Required Batch Code / Sending Batch:</label>
                                <input
                                  type="text"
                                  placeholder="e.g. BATCH-2026-X"
                                  value={engineerBatchToken}
                                  onChange={(e) => setEngineerBatchToken(e.target.value)}
                                  className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-800 uppercase font-mono font-bold"
                                />
                              </div>

                              {(() => {
                                const { remaining } = getQuotaVacancy(
                                  activeWorkerDetailsObj.project_id,
                                  activeWorkerDetailsObj.category
                                );
                                const isBlocked = remaining <= 0;

                                return (
                                  <button
                                    onClick={handleEngineerApprove}
                                    disabled={isBlocked || !engineerBatchToken.trim()}
                                    className={`w-full text-xs font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1 transition-all ${
                                      isBlocked || !engineerBatchToken.trim()
                                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
                                    }`}
                                  >
                                    <Check size={14} />
                                    <span>{isBlocked ? 'Locked: Quota Filled' : 'Approve Candidate (Pending -> Active)'}</span>
                                  </button>
                                );
                              })()}
                            </div>
                          ) : (
                            <div className="space-y-2 text-xs text-slate-500 p-4 text-center mt-2 bg-slate-50 rounded-lg">
                              <HelpCircle size={24} className="text-slate-400 mx-auto" />
                              <p className="font-bold text-slate-700">Worker already active</p>
                              <p className="text-[10px]">As an Engineer, your job is complete. Active workers are progressed under operations (Admin2).</p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* --- ROLE D: OPERATIONS OFFICER (admin2) --- */}
                      {currentRole === 'admin2' && (
                        <div className="space-y-4">
                          {activeWorkerDetailsObj.state === 'active' ? (
                            <div className="space-y-3.5">
                              <p className="text-[11px] text-slate-500 leading-tight">
                                As operations **Admin2**, you manage active milestone progressions including WA Documents, Visa statuses, and port status levels.
                              </p>

                              {/* Toggle WA uploaded */}
                              <div className="p-3 bg-white border border-slate-200 rounded-lg flex justify-between items-center text-xs">
                                <div>
                                  <span className="font-bold text-slate-700 block">Work Authorization doc:</span>
                                  <span className="text-[10px] text-slate-400">Trigger: stamps updated logs</span>
                                </div>
                                <select
                                  value={activeWorkerDetailsObj.doc_upload_wa}
                                  onChange={(e) => handleAdmin2Update('doc_upload_wa', e.target.value)}
                                  className="bg-slate-50 border border-slate-300 rounded p-1 text-xs text-slate-800 font-bold"
                                >
                                  <option value="No">No (Incomplete)</option>
                                  <option value="Yes">Yes (Uploaded)</option>
                                </select>
                              </div>

                              {/* Select Stage status */}
                              <div className="space-y-2">
                                <label className="block text-xs font-bold text-slate-700">Visa Stage Status:</label>
                                <select
                                  value={activeWorkerDetailsObj.status}
                                  onChange={(e) => handleAdmin2Update('status', e.target.value)}
                                  className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-800 font-medium"
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Visa Approved (xpact)">Visa Approved (xpact)</option>
                                  <option value="Visa Reject (xpact)">Visa Reject (xpact)</option>
                                  <option value="Applied second time">Applied second time</option>
                                </select>
                              </div>

                              {/* Select Final Transit Status */}
                              <div className="space-y-2">
                                <label className="block text-xs font-bold text-slate-700">Final Port Transit Status:</label>
                                <select
                                  value={activeWorkerDetailsObj.final_status}
                                  onChange={(e) => handleAdmin2Update('final_status', e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded p-1.5 text-xs text-slate-800 font-medium font-bold text-indigo-900"
                                >
                                  <option value="Pending">Pending Transition</option>
                                  <option value="Booked">Booked (Tickets Loaded)</option>
                                  <option value="Arrived">Arrived at Port / Deployed</option>
                                </select>
                              </div>
                            </div>
                          ) : (
                            <div className="p-4 rounded-lg bg-slate-100 text-slate-400 border border-slate-200 text-center text-xs">
                              Candidate is still **PENDING**. Operations Admin2 can only update parameters of validated and active workers.
                            </div>
                          )}
                        </div>
                      )}

                      {/* --- ROLE E: SYSTEM MASTER ADMIN (sysadmin) --- */}
                      {currentRole === 'sysadmin' && (
                        <div className="space-y-3 text-xs">
                          <p className="text-[10px] text-slate-500">
                            <b>SuperUser Mode Active:</b> You bypass the default schema limits. You have complete column overwrite abilities.
                          </p>

                          <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                            <div>
                              <label className="block text-slate-500 text-[10px]">Candidate Full Name</label>
                              <input
                                type="text"
                                value={editWorkerFields.name}
                                onChange={(e) => setEditWorkerFields({ ...editWorkerFields, name: e.target.value })}
                                className="w-full bg-white border border-slate-300 rounded px-1.5 py-0.5 text-slate-800 font-medium"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-slate-500 text-[10px]">Passport No.</label>
                                <input
                                  type="text"
                                  value={editWorkerFields.passport}
                                  onChange={(e) => setEditWorkerFields({ ...editWorkerFields, passport: e.target.value.toUpperCase() })}
                                  className="w-full bg-white border border-slate-300 rounded px-1.5 py-0.5 text-slate-800 font-mono font-bold"
                                />
                              </div>
                              <div>
                                <label className="block text-slate-500 text-[10px]">Sending Batch</label>
                                <input
                                  type="text"
                                  value={editWorkerFields.sending_batch}
                                  onChange={(e) => setEditWorkerFields({ ...editWorkerFields, sending_batch: e.target.value })}
                                  className="w-full bg-white border border-slate-300 rounded px-1.5 py-0.5 text-slate-800 font-mono"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-slate-500 text-[10px]">Designated Project</label>
                                <select
                                  value={editWorkerFields.project_id}
                                  onChange={(e) => setEditWorkerFields({ ...editWorkerFields, project_id: e.target.value })}
                                  className="w-full bg-white border border-slate-300 rounded px-1 py-0.5 text-slate-800 text-[11px]"
                                >
                                  {projects.map(pj => (
                                    <option key={pj.id} value={pj.id}>{pj.name}</option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-slate-500 text-[10px]">Supply Company</label>
                                <select
                                  value={editWorkerFields.supply_company_id}
                                  onChange={(e) => setEditWorkerFields({ ...editWorkerFields, supply_company_id: e.target.value })}
                                  className="w-full bg-white border border-slate-300 rounded px-1 py-0.5 text-slate-800 text-[11px]"
                                >
                                  {companies.map(cp => (
                                    <option key={cp.id} value={cp.id}>{cp.name}</option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-1">
                              <div>
                                <label className="block text-slate-500 text-[9px]">Visa</label>
                                <select
                                  value={editWorkerFields.status}
                                  onChange={(e) => setEditWorkerFields({ ...editWorkerFields, status: e.target.value })}
                                  className="w-full bg-white border border-slate-300 rounded text-[10px] p-0.5"
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Visa Approved (xpact)">Visa Approved</option>
                                  <option value="Visa Reject (xpact)">Visa Reject</option>
                                  <option value="Applied second time">Applied 2nd</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-slate-500 text-[9px]">Bureau</label>
                                <select
                                  value={editWorkerFields.bureau}
                                  onChange={(e) => setEditWorkerFields({ ...editWorkerFields, bureau: e.target.value })}
                                  className="w-full bg-white border border-slate-300 rounded text-[10px] p-0.5"
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Complete">Complete</option>
                                  <option value="Reject">Reject</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-slate-500 text-[9px]">Final</label>
                                <select
                                  value={editWorkerFields.final_status}
                                  onChange={(e) => setEditWorkerFields({ ...editWorkerFields, final_status: e.target.value })}
                                  className="w-full bg-white border border-slate-300 rounded text-[10px] p-0.5 justify-between"
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Booked">Booked</option>
                                  <option value="Arrived">Arrived</option>
                                </select>
                              </div>
                            </div>

                            <div className="flex justify-between items-center bg-white border border-slate-100 p-2 rounded-lg">
                              <span className="font-bold text-slate-700">WA Doc:</span>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => setEditWorkerFields({ ...editWorkerFields, doc_upload_wa: 'No' })}
                                  className={`px-3 py-1 rounded font-bold text-[10px] ${editWorkerFields.doc_upload_wa === 'No' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600'}`}
                                >
                                  NO
                                </button>
                                <button
                                  onClick={() => setEditWorkerFields({ ...editWorkerFields, doc_upload_wa: 'Yes' })}
                                  className={`px-3 py-1 rounded font-bold text-[10px] ${editWorkerFields.doc_upload_wa === 'Yes' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}
                                >
                                  YES
                                </button>
                              </div>
                            </div>

                          </div>

                          <button
                            onClick={handleSysadminUpdate}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded shadow-sm"
                          >
                            Save Master Specs Overwrite
                          </button>
                        </div>
                      )}

                    </div>

                    {/* Meta timestamps */}
                    <div className="text-[10px] text-slate-400 font-medium space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100 mt-auto">
                      <div className="flex justify-between">
                        <span>Profile Registration:</span>
                        <span>{new Date(activeWorkerDetailsObj.created_at).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Last Operations Change:</span>
                        <span>{activeWorkerDetailsObj.last_updated ? `${activeWorkerDetailsObj.last_updated}` : 'None logged'}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col justify-center items-center text-center p-8 text-slate-400">
                    <Database size={32} className="text-slate-300 mb-2 animate-pulse" />
                    <p className="text-xs">No worker profile selected.</p>
                    <p className="text-[10px] mt-1 text-slate-400">Choose a student or engineering deployment slot from the primary grid spreadsheet to view milestone status.</p>
                  </div>
                )}
              </div>

            </div>
          )}


          {/* ==================== SCREEN 3: CONFIG QUOTAS (SYS_ADMIN ONLY) ==================== */}
          {activeTab === 'quotas' && (
            <div className="space-y-6">

              {currentRole !== 'sysadmin' ? (
                <div className="bg-amber-50 border border-amber-200 p-8 rounded-xl text-center space-y-3 font-medium shadow-sm max-w-lg mx-auto mt-12">
                  <AlertTriangle className="text-amber-500 mx-auto" size={36} />
                  <h4 className="text-amber-900 font-bold">Access Restricted: Rule Engine Safety</h4>
                  <p className="text-xs text-amber-700">
                    Your current active role is **{currentRole.toUpperCase()}**. Direct quota and threshold modifications can only be engineered by a **sysadmin** user matching active Supabase RLS security policies.
                  </p>
                  <p className="text-[11px] text-slate-500 italic">
                    Tip: Switch to **System Admin (sysadmin)** in the top bar role selector to configure max category capacities.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Quota Allocates Form Form */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                        <Plus size={16} className="text-indigo-600" />
                        <span>Allocate Category Quota</span>
                      </h3>
                      <p className="text-xs text-slate-400">Configure or override the strict limits of workers permitted to enter active state.</p>
                    </div>

                    <form onSubmit={handleSetQuota} className="space-y-3.5">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Target Project</label>
                        <select
                          required
                          value={quotaForm.project_id}
                          onChange={(e) => setQuotaForm({ ...quotaForm, project_id: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 text-xs text-slate-800"
                        >
                          <option value="">Select Project...</option>
                          {projects.map(pj => (
                            <option key={pj.id} value={pj.id}>{pj.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">Trade Category</label>
                          <select
                            required
                            value={quotaForm.category_name}
                            onChange={(e) => setQuotaForm({ ...quotaForm, category_name: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 text-xs text-slate-800"
                          >
                            <option value="">Select Category...</option>
                            {categories.map(cat => (
                              <option key={cat.id} value={cat.name}>{cat.name}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">Max Cap Quota</label>
                          <input
                            type="number"
                            required
                            min="0"
                            value={quotaForm.max_quota}
                            onChange={(e) => setQuotaForm({ ...quotaForm, max_quota: parseInt(e.target.value) || 0 })}
                            className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 text-xs text-slate-800 font-mono"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 rounded-lg"
                      >
                        Commit Threshold
                      </button>
                    </form>

                    <div className="pt-4 border-t border-slate-100">
                      <h4 className="font-bold text-slate-700 text-xs mb-2">Create New Trade Category</h4>
                      <form onSubmit={handleCreateCategory} className="flex gap-2">
                        <input
                          type="text"
                          required
                          placeholder="e.g. WALL PAINTER"
                          value={newCategoryName}
                          onChange={(e) => setNewCategoryName(e.target.value)}
                          className="flex-1 bg-slate-50 border border-slate-300 rounded p-1.5 text-xs uppercase"
                        />
                        <button
                          type="submit"
                          className="bg-indigo-600 text-white px-3 py-1.5 rounded text-xs font-bold"
                        >
                          Add
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* Quotas matrix/details table */}
                  <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
                    <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                      <h3 className="font-bold text-slate-800 text-sm">Configured Category Capacity Matrix</h3>
                    </div>

                    <div className="p-2 overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-500 font-bold text-[10px] uppercase tracking-wider border-b border-slate-200">
                          <tr>
                            <th className="px-4 py-3">Allocated Project</th>
                            <th className="px-4 py-3">Trade / Job Title</th>
                            <th className="px-4 py-3 text-center">Engineered Gate limit</th>
                            <th className="px-4 py-3 text-center">Usage Registered</th>
                            <th className="px-4 py-3 text-center">Remaining Capacity</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                          {projectQuotas.map(q => {
                            const pName = projects.find(p => p.id === q.project_id)?.name || 'N/A';
                            const cName = categories.find(c => c.id === q.category_id)?.name || 'N/A';
                            const activeCount = workers.filter(w => w.project_id === q.project_id && w.category === cName && w.state === 'active').length;
                            const remaining = Math.max(0, q.max_quota - activeCount);

                            return (
                              <tr key={q.id} className="hover:bg-slate-50/50">
                                <td className="px-4 py-3 text-xs text-slate-800 font-semibold">{pName}</td>
                                <td className="px-4 py-3 text-xs text-slate-900 font-bold">{cName}</td>
                                <td className="px-4 py-3 text-xs text-center font-mono font-bold text-indigo-700">{q.max_quota}</td>
                                <td className="px-4 py-3 text-xs text-center font-mono">{activeCount}</td>
                                <td className="px-4 py-3 text-xs text-center font-mono font-bold">
                                  {remaining <= 0 ? (
                                    <span className="text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded text-[10px]">Filled (0 left)</span>
                                  ) : (
                                    <span className="text-emerald-700">{remaining} slots</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              )}

            </div>
          )}


          {/* ==================== SCREEN 4: COMPANIES & RECRUITERS ==================== */}
          {activeTab === 'companies' && (
            <div className="space-y-6">

              {currentRole !== 'sysadmin' ? (
                <div className="bg-amber-50 border border-amber-200 p-8 rounded-xl text-center space-y-3 font-medium shadow-sm max-w-lg mx-auto mt-12">
                  <AlertTriangle className="text-amber-500 mx-auto" size={36} />
                  <h4 className="text-amber-900 font-bold">Access Restricted: Recruiter Matrix config</h4>
                  <p className="text-xs text-amber-700">
                    Your current active role **{currentRole.toUpperCase()}** restricts modifications on partner agreements. Agency licenses and Project junctions are configured by the **sysadmin** role permissions.
                  </p>
                  <p className="text-[11px] text-slate-500 italic">
                    Tip: Select **System Admin (sysadmin)** in the top bar role selector to configure partner supply guilds.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                  {/* Add Supply Recruiter Form */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                        <Building2 size={16} className="text-indigo-600" />
                        <span>Recruiting Supply Companies</span>
                      </h3>
                      <p className="text-xs text-slate-400">Partner companies licensed to register pending candidates for project intakes.</p>
                    </div>

                    <form onSubmit={handleAddCompany} className="flex gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Agency / Supply Company Name..."
                        value={newCompany.name}
                        onChange={(e) => setNewCompany({ ...newCompany, name: e.target.value })}
                        className="flex-1 bg-slate-50 border border-slate-300 rounded p-1.5 text-xs text-slate-800 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="bg-indigo-600 text-white px-4 py-1.5 rounded text-xs font-bold"
                      >
                        Register
                      </button>
                    </form>

                    <div className="pt-4 border-t border-slate-100">
                      <h4 className="font-bold text-slate-700 text-xs mb-2">Configure Project-Agency Association Junction</h4>
                      <p className="text-[11px] text-slate-400 mb-3 block">
                        Restricts what agencies can list candidates into specific projects (mimics schema mapping).
                      </p>
                      
                      <form onSubmit={handleAssociateProjectCompany} className="space-y-3">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <select
                              required
                              value={associateProj.project_id}
                              onChange={(e) => setAssociateProj({ ...associateProj, project_id: e.target.value })}
                              className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 text-xs"
                            >
                              <option value="">Choose Project...</option>
                              {projects.map(pj => (
                                <option key={pj.id} value={pj.id}>{pj.name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <select
                              required
                              value={associateProj.company_id}
                              onChange={(e) => setAssociateProj({ ...associateProj, company_id: e.target.value })}
                              className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 text-xs"
                            >
                              <option value="">Choose Agency...</option>
                              {companies.map(cp => (
                                <option key={cp.id} value={cp.id}>{cp.name}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-indigo-600 text-white py-1.5 rounded text-xs font-bold"
                        >
                          Bind Association Matrix
                        </button>
                      </form>
                    </div>

                  </div>

                  {/* Registered matrices */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col">
                    <h3 className="font-bold text-slate-800 text-sm mb-3">Partner Supply Associations</h3>
                    
                    <div className="flex-1 overflow-y-auto space-y-3 max-h-[400px]">
                      {projects.map(pj => {
                        const associatedCompanies = projectCompanies
                          .filter(pc => pc.project_id === pj.id)
                          .map(pc => companies.find(c => c.id === pc.company_id))
                          .filter(Boolean) as Company[];

                        return (
                          <div key={pj.id} className="p-3 bg-slate-50 border border-slate-200/60 rounded-lg">
                            <h4 className="font-bold text-xs text-slate-800">{pj.name}</h4>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {associatedCompanies.map(c => (
                                <span
                                  key={c.id}
                                  className="bg-white text-slate-700 hover:text-rose-600 border border-slate-300 px-2 py-0.5 rounded text-[10px] font-medium"
                                >
                                  {c.name}
                                </span>
                              ))}
                              {associatedCompanies.length === 0 && (
                                <span className="text-[10px] text-slate-400 italic">No supply agencies associated yet. Intakes blocked.</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              )}

            </div>
          )}

        </div>
      </main>

      {/* ==================== CREATE CANDIDATE WORKER MODAL (RECRUITER/SYSADMIN ONLY) ==================== */}
      {isNewWorkerOpen && (
        <div className="fixed inset-0 bg-slate-800/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 shadow-2xl rounded-xl max-w-md w-full p-6 space-y-4">
            
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-base">New Deployment Candidate Registratio</h3>
              <button
                onClick={() => setIsNewWorkerOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X size={18} />
              </button>
            </div>

            {newWorkerError && (
              <div className="p-2.5 bg-rose-50 text-rose-800 rounded-lg text-xs font-semibold flex items-start gap-1.5 border border-rose-100">
                <AlertTriangle size={15} className="flex-shrink-0 text-rose-500 mt-0.5" />
                <span>{newWorkerError}</span>
              </div>
            )}

            <form onSubmit={handleCreateWorker} className="space-y-4">
              
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Candidate Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Johnathan Doe"
                  value={newWorkerData.name}
                  onChange={(e) => setNewWorkerData({ ...newWorkerData, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded p-2 text-xs text-slate-800 focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Passport Number (min 5)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. A92813E"
                    value={newWorkerData.passport}
                    onChange={(e) => setNewWorkerData({ ...newWorkerData, passport: e.target.value.toUpperCase() })}
                    className="w-full bg-slate-50 border border-slate-300 rounded p-2 text-xs text-slate-800 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Trade Category</label>
                  <select
                    required
                    value={newWorkerData.category}
                    onChange={(e) => setNewWorkerData({ ...newWorkerData, category: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded p-2 text-xs text-slate-800"
                  >
                    <option value="">Select Category...</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Allocated project</label>
                <select
                  required
                  value={newWorkerData.project_id}
                  onChange={(e) => setNewWorkerData({ ...newWorkerData, project_id: e.target.value, supply_company_id: '' })}
                  className="w-full bg-slate-50 border border-slate-300 rounded p-2 text-xs text-slate-800"
                >
                  <option value="">Select Target project...</option>
                  {projects.map(pj => (
                    <option key={pj.id} value={pj.id}>{pj.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Partner Supply Agency</label>
                <select
                  required
                  disabled={!newWorkerData.project_id}
                  value={newWorkerData.supply_company_id}
                  onChange={(e) => setNewWorkerData({ ...newWorkerData, supply_company_id: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded p-2 text-xs text-slate-800 disabled:opacity-50"
                >
                  <option value="">Choose associated agency...</option>
                  {availableCompaniesForAddForm.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                {!newWorkerData.project_id ? (
                  <span className="text-[10px] text-slate-400 mt-1 block">Please select project above to filter associated recruiting guilds.</span>
                ) : availableCompaniesForAddForm.length === 0 ? (
                  <span className="text-[10px] text-rose-500 mt-1 block">Error: No recruiting company linked to this project yet. Go to SysAdmin config first.</span>
                ) : null}
              </div>

              <div className="flex gap-2.5 justify-end font-semibold pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewWorkerOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs py-2 px-3 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newWorkerData.project_id || availableCompaniesForAddForm.length === 0}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs py-2 px-4 rounded-lg disabled:opacity-50"
                >
                  Intake to Pending
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

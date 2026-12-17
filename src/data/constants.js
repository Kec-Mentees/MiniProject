export const ROLES = {
  CITIZEN: 'citizen',
  ADMIN: 'admin',
  STUDENT: 'student',
  INDUSTRY: 'industry',
};

export const ROLE_LABELS = {
  citizen: 'Citizen',
  admin: 'Admin',
  student: 'Student',
  industry: 'Industry',
};

export const PROBLEM_CATEGORIES = [
  'Road & Infrastructure',
  'Water & Drainage',
  'Waste Management',
  'Public Safety',
  'Environment',
  'Public Transport',
  'Public Facilities',
];

export const CATEGORY_DETAILS = {
  'Road & Infrastructure': {
    shortDesc:
      'Road damage problems that need a technical solution, such as pothole auto-detection, road damage analysis, or low-cost road material design.',
    example:
      'Main market road near Sector 4 has recurring pothole damage every monsoon; an automatic pothole detection system is needed.',
  },
  'Water & Drainage': {
    shortDesc: 'Drain overflow alert sensors and low-cost water quality testing kits.',
    example:
      'Drains in Sector 7 overflow after every rain with no early warning; a low-cost overflow alert sensor is needed.',
  },
  'Waste Management': {
    shortDesc: 'Waste segregation systems, low-cost smart bins, and compost unit designs.',
    example:
      'Ward 5: 200+ families mix wet and dry waste; a low-cost segregation or compost solution is needed.',
  },
  'Public Safety': {
    shortDesc: 'Solar auto street light designs and unsafe area alert apps.',
    example:
      'The lane behind the bus stand is dark and unsafe at night; a solar auto street light design is needed.',
  },
  Environment: {
    shortDesc: 'Lake water quality monitoring devices and air pollution data dashboards.',
    example:
      'The lake near Ward 9 shows frequent pollution with no monitoring; a low-cost water quality monitoring device is needed.',
  },
  'Public Transport': {
    shortDesc: 'Bus arrival information systems and low-cost bus shelter designs.',
    example:
      'A rural bus stop has no arrival information and no shelter; a bus arrival information system or low-cost shelter design is needed.',
  },
  'Public Facilities': {
    shortDesc: 'Building safety checklist apps and rainwater harvesting designs for schools.',
    example:
      'A government school has recurring waterlogging and no rainwater harvesting; a rainwater harvesting design is needed.',
  },
};

export const DEPARTMENTS = [
  'Civil',
  'ECE',
  'Mech',
  'CSE',
  'EEE',
  'IT',
  'Computer Technology',
  'MCA',
];

export const DEPARTMENT_CATEGORIES = {
  Civil: ['Road & Infrastructure', 'Water & Drainage', 'Public Facilities'],
  ECE: ['Public Safety', 'Public Transport'],
  Mech: ['Waste Management', 'Public Transport'],
  CSE: ['Public Safety', 'Public Transport'],
  EEE: ['Public Safety', 'Environment', 'Public Facilities'],
  IT: ['Waste Management', 'Public Facilities'],
  'Computer Technology': ['Environment'],
  MCA: ['Environment'],
};

export const REJECT_REASONS = [
  'Duplicate problem',
  'Personal issue, not area-level',
  'Description unclear',
  'Photo not relevant',
  'Wrong location',
  'Inappropriate content',
];

export const PROBLEM_STATUS = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
};

export const WORK_STATUS = {
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
};

export const COLLAB_CHOICE = {
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
};

export const REPORT_REASONS = [
  'Unprofessional behavior',
  'Asking for money or fees',
  'Not responding or ghosting',
  'Misusing my work or ideas',
  'Inappropriate messages',
  'Other',
];

export const REPORT_STATUS = {
  PENDING: 'pending',
  RESOLVED: 'resolved',
  DISMISSED: 'dismissed',
};

export const INDIA_BOUNDS = {
  minLat: 6.5,
  maxLat: 37.6,
  minLng: 68.1,
  maxLng: 97.4,
};

export const DEFAULT_INDIA_CENTER = [20.5937, 78.9629];

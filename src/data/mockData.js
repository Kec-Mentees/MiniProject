function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function makeProblemIllustration(bgFrom, bgTo, accent, titleText, subText, iconType) {
  let shape = '';
  if (iconType === 'road') {
    shape = `
      <path d="M90 360 L250 150 L390 150 L550 360 Z" fill="#334155"/>
      <line x1="320" y1="165" x2="320" y2="350" stroke="#FACC15" stroke-width="6" stroke-dasharray="22 18"/>
      <ellipse cx="265" cy="285" rx="46" ry="20" fill="#1E293B" stroke="#F97316" stroke-width="4"/>
      <ellipse cx="385" cy="235" rx="34" ry="14" fill="#0F172A" stroke="#F97316" stroke-width="3"/>
    `;
  } else if (iconType === 'water') {
    shape = `
      <rect x="80" y="245" width="480" height="90" rx="14" fill="#0284C7" opacity="0.85"/>
      <path d="M90 268 Q160 245 230 268 T370 268 T510 268" fill="none" stroke="#E0F2FE" stroke-width="5"/>
      <rect x="235" y="130" width="170" height="115" rx="10" fill="#475569"/>
      <circle cx="320" cy="188" r="34" fill="#0F172A" stroke="#94A3B8" stroke-width="6"/>
      <path d="M320 218 Q340 250 320 272 Q300 250 320 218" fill="#38BDF8"/>
    `;
  } else if (iconType === 'waste') {
    shape = `
      <rect x="170" y="170" width="130" height="145" rx="12" fill="#15803D"/>
      <rect x="155" y="150" width="160" height="24" rx="6" fill="#166534"/>
      <circle cx="360" cy="275" r="42" fill="#854D0E"/>
      <circle cx="425" cy="282" r="36" fill="#A16207"/>
      <circle cx="395" cy="242" r="30" fill="#CA8A04"/>
      <path d="M210 210 L260 210 M235 190 L235 280" stroke="#DCFCE7" stroke-width="6" stroke-linecap="round"/>
    `;
  } else if (iconType === 'safety') {
    shape = `
      <rect x="120" y="110" width="400" height="220" rx="18" fill="#0F172A"/>
      <rect x="310" y="155" width="16" height="175" fill="#64748B"/>
      <path d="M318 158 L415 158" stroke="#94A3B8" stroke-width="10" stroke-linecap="round"/>
      <circle cx="415" cy="168" r="18" fill="#475569" stroke="#F59E0B" stroke-width="4" stroke-dasharray="6 4"/>
      <line x1="398" y1="150" x2="432" y2="186" stroke="#EF4444" stroke-width="5"/>
    `;
  } else if (iconType === 'env') {
    shape = `
      <path d="M70 280 Q210 245 350 280 T570 275 L570 360 L70 360 Z" fill="#0D9488"/>
      <circle cx="195" cy="175" r="52" fill="#16A34A"/>
      <rect x="186" y="215" width="18" height="65" fill="#78350F"/>
      <circle cx="430" cy="295" r="24" fill="#65A30D" opacity="0.8"/>
      <circle cx="485" cy="305" r="18" fill="#84CC16" opacity="0.8"/>
    `;
  } else if (iconType === 'transport') {
    shape = `
      <rect x="150" y="150" width="340" height="145" rx="10" fill="none" stroke="#E2E8F0" stroke-width="8"/>
      <path d="M135 150 L505 132" stroke="#F97316" stroke-width="14" stroke-linecap="round"/>
      <rect x="210" y="225" width="220" height="26" rx="6" fill="#3B82F6"/>
      <rect x="195" y="175" width="75" height="40" rx="4" fill="#FACC15"/>
      <text x="232" y="201" text-anchor="middle" font-family="Inter,sans-serif" font-size="16" font-weight="700" fill="#1E293B">BUS</text>
    `;
  } else {
    shape = `
      <rect x="160" y="160" width="320" height="150" rx="8" fill="#E2E8F0"/>
      <polygon points="145,165 320,105 495,165" fill="#2563EB"/>
      <rect x="285" y="230" width="70" height="80" fill="#1E40AF"/>
      <rect x="190" y="195" width="55" height="45" fill="#93C5FD"/>
      <rect x="395" y="195" width="55" height="45" fill="#93C5FD"/>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgFrom}"/>
        <stop offset="100%" stop-color="${bgTo}"/>
      </linearGradient>
    </defs>
    <rect width="640" height="400" fill="url(#g)"/>
    ${shape}
    <rect x="28" y="24" width="584" height="58" rx="12" fill="rgba(15,23,42,0.72)"/>
    <circle cx="56" cy="53" r="10" fill="${accent}"/>
    <text x="78" y="49" font-family="Inter,Arial,sans-serif" font-size="17" font-weight="700" fill="#FFFFFF">${escapeXml(titleText)}</text>
    <text x="78" y="70" font-family="Inter,Arial,sans-serif" font-size="13" fill="#CBD5E1">${escapeXml(subText)}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const SAMPLE_PROBLEMS = [
  {
    id: 'prob-1',
    title: 'Pothole detection and road damage analysis for MG Market Road',
    category: 'Road & Infrastructure',
    description:
      'Along MG Market Road in Indiranagar Ward 18, Bengaluru, the road surface keeps getting damaged every monsoon and nobody knows the underlying pattern or root cause, affecting around 1,200 daily commuters, delivery riders, and school buses. Surface cracks and deep depressions reappear across lanes without systematic tracking. Civil engineering students can survey the road damage, analyse causes such as poor drainage and heavy traffic load, build a pothole detection and damage mapping tool, and design a durable low-cost road material or surface.',
    photoUrl: makeProblemIllustration('#1E293B', '#334155', '#F97316', 'MG Market Road Potholes', 'Ward 18 • Indiranagar, Bengaluru', 'road'),
    location: { lat: 12.9784, lng: 77.6408 },
    areaName: 'Indiranagar Ward 18, Bengaluru',
    peopleAffected: 1200,
    status: 'Approved',
    citizenId: 'usr-cit-1',
    createdAt: '2026-01-15T09:30:00.000Z',
    verifiedAt: '2026-01-16T11:00:00.000Z',
  },
  {
    id: 'prob-2',
    title: 'Drain flow and overflow alert design for Gandhi Nagar stormwater drain',
    category: 'Water & Drainage',
    description:
      'In Gandhi Nagar, Adyar, Chennai, the neighborhood stormwater drain overflows during heavy rain with no early warning system, disrupting nearly 450 residents and ground-floor shops along nearby lanes. Water rises rapidly during monsoon downpours before families can protect property or adjust commute routes. Civil engineering students can analyse stormwater flow and channel capacity across the catchment and design an improved drain or runoff management system alongside a low-cost overflow level alert.',
    photoUrl: makeProblemIllustration('#0F172A', '#0369A1', '#38BDF8', 'Stormwater Drain Overflow', 'Gandhi Nagar 3rd Main • Chennai', 'water'),
    location: { lat: 13.0068, lng: 80.2574 },
    areaName: 'Gandhi Nagar, Adyar, Chennai',
    peopleAffected: 450,
    status: 'Approved',
    citizenId: 'usr-cit-2',
    createdAt: '2026-01-17T10:15:00.000Z',
    verifiedAt: '2026-01-18T09:45:00.000Z',
  },
  {
    id: 'prob-3',
    title: 'Waste segregation and compost solution for Ward 5 vegetable market',
    category: 'Waste Management',
    description:
      'Around the Kothrud Ward 5 vegetable market in Pune, a large amount of mixed wet organic trimmings and dry plastic packaging is produced daily with no source-level segregation, affecting roughly 850 residents, vendors, and nearby visitors. Mixed waste ferments quickly and creates odor along pedestrian lanes. Mechanical engineering students can design a compact waste segregation machine, smart bin, or aerobic compost unit, while IT students can build a segregation awareness and waste tracking app.',
    photoUrl: makeProblemIllustration('#14532D', '#1E293B', '#22C55E', 'Ward 5 Uncollected Garbage', 'Kothrud Market • Pune', 'waste'),
    location: { lat: 18.5074, lng: 73.8077 },
    areaName: 'Kothrud Ward 5, Pune',
    peopleAffected: 850,
    status: 'Approved',
    citizenId: 'usr-cit-3',
    createdAt: '2026-01-19T08:40:00.000Z',
    verifiedAt: '2026-01-20T10:30:00.000Z',
  },
  {
    id: 'prob-4',
    title: 'Solar street light and unsafe area alert system for Lakeview Avenue',
    category: 'Public Safety',
    description:
      'The eastern stretch along Lakeview Avenue in Hussain Sagar Lakeview, Hyderabad, turns dark and unsafe at night, leaving nearly 600 evening commuters, students, and local families without reliable lighting or safety alerts. Unlit turns create low visibility after sunset. ECE students can build a compact alert device for pedestrians, CSE students can create an unsafe-area reporting and real-time alert app, and EEE students can design a solar auto street light system with battery backup.',
    photoUrl: makeProblemIllustration('#020617', '#1E293B', '#FACC15', 'Broken Street Lights', 'Lakeview Avenue • Hyderabad', 'safety'),
    location: { lat: 17.4239, lng: 78.4738 },
    areaName: 'Hussain Sagar Lakeview, Hyderabad',
    peopleAffected: 600,
    status: 'Approved',
    citizenId: 'usr-cit-4',
    createdAt: '2026-01-21T18:20:00.000Z',
    verifiedAt: '2026-01-22T12:15:00.000Z',
  },
  {
    id: 'prob-5',
    title: 'Solar-powered air quality monitoring device and dashboard for Sector 14',
    category: 'Environment',
    description:
      'In Sector 14 Vashi, Navi Mumbai, roughly 950 residents and morning walkers report frequent air pollution episodes with no continuous monitoring data to measure severity or trends. Without live readings, families cannot tell when particulate levels spike near busy junctions. EEE students can build a solar-powered sensor device and an air quality data dashboard. Computer Technology students can build the sensor data collection backend and a public web page showing live readings. MCA students can build a data analysis and prediction module that finds pollution patterns by time of day and alerts residents when levels turn unsafe.',
    photoUrl: makeProblemIllustration('#064E3B', '#0F172A', '#10B981', 'Lotus Pond Pollution', 'Sector 14 • Navi Mumbai', 'env'),
    location: { lat: 19.033, lng: 73.0297 },
    areaName: 'Sector 14 Vashi, Navi Mumbai',
    peopleAffected: 950,
    status: 'Approved',
    citizenId: 'usr-cit-5',
    createdAt: '2026-01-23T07:50:00.000Z',
    verifiedAt: '2026-01-24T11:20:00.000Z',
  },
  {
    id: 'prob-6',
    title: 'Bus arrival information and low-cost shelter for Civil Hospital Junction',
    category: 'Public Transport',
    description:
      'At Civil Hospital Junction in Asarwa Civil Junction, Ahmedabad, around 520 daily patients, senior citizens, and commuters get no bus arrival information and have no proper weather-protective shelter while waiting. Passengers stand exposed to harsh sun and rain without knowing when the next bus arrives. ECE students can build a GPS bus tracking device, CSE students can develop a bus arrival information app, and Mechanical engineering students can design a modular, low-cost bus shelter.',
    photoUrl: makeProblemIllustration('#1E3A8A', '#1E293B', '#60A5FA', 'Damaged Bus Shelter #3', 'Civil Hospital Junction • Ahmedabad', 'transport'),
    location: { lat: 23.0504, lng: 72.6026 },
    areaName: 'Asarwa Civil Junction, Ahmedabad',
    peopleAffected: 520,
    status: 'Approved',
    citizenId: 'usr-cit-6',
    createdAt: '2026-01-25T13:10:00.000Z',
    verifiedAt: '2026-01-26T10:00:00.000Z',
  },
  {
    id: 'prob-7',
    title: 'Rainwater harvesting, solar energy and safety checklist for a government school',
    category: 'Public Facilities',
    description:
      'A government school campus in Shastri Nagar, Jaipur, serving about 380 students and neighborhood families faces monsoon waterlogging across its courtyard, high electricity bills, and no regular safety checks for campus facilities. Without structured tracking or sustainable systems, resources go to waste and hazards go unnoticed. Civil students can design a rooftop rainwater harvesting system, EEE students can create a solar energy-saving design, and IT students can build a building safety checklist and maintenance tracking app.',
    photoUrl: makeProblemIllustration('#1E293B', '#1D4ED8', '#34D399', 'Municipal Park Repairs Needed', 'Shastri Nagar • Jaipur', 'facility'),
    location: { lat: 26.9416, lng: 75.7924 },
    areaName: 'Shastri Nagar, Jaipur',
    peopleAffected: 380,
    status: 'Approved',
    citizenId: 'usr-cit-7',
    createdAt: '2026-01-27T16:00:00.000Z',
    verifiedAt: '2026-01-28T09:10:00.000Z',
  },
  {
    id: 'prob-8',
    title: 'Pedestrian Road Damage Analysis Needed Outside Polytechnic Gate',
    category: 'Road & Infrastructure',
    description:
      'Along the 400-meter approach road outside the Government Polytechnic gate in Rajajinagar, uneven surface settlement and rough pedestrian edges force hundreds of students and wheelchair users onto the main carriageway during peak hours. Without objective surface-roughness measurements or material evaluations, prioritizing safe pedestrian zones remains difficult. A road damage analysis system using sensor or image mapping, along with a low-cost permeable road material design, is needed to document distress hotspots accurately.',
    photoUrl: makeProblemIllustration('#334155', '#0F172A', '#F59E0B', 'Caving Footpath Slabs', 'Rajajinagar • Bengaluru', 'road'),
    location: { lat: 12.9982, lng: 77.553 },
    areaName: 'Rajajinagar 2nd Block, Bengaluru',
    peopleAffected: 640,
    status: 'Pending',
    citizenId: 'usr-cit-8',
    createdAt: '2026-02-01T11:25:00.000Z',
  },
  {
    id: 'prob-9',
    title: 'Low-Cost Water Quality Testing Kit Needed for Ward 12 Supply',
    category: 'Water & Drainage',
    description:
      'Households across Ward 12 in Kakkanad notice frequent turbidity and odor fluctuations in shared neighborhood water distribution lines after heavy monsoon rains, affecting nearly one hundred and ninety families. Currently residents have no affordable local method to check pH, dissolved solids, or contamination indicators before using stored water. A low-cost water quality testing kit for community volunteers, paired with simple digital test logging, is needed to verify safe water quality quickly.',
    photoUrl: makeProblemIllustration('#0C4A6E', '#1E293B', '#38BDF8', 'Leaking Water Main', 'Kakkanad Ward 12 • Kochi', 'water'),
    location: { lat: 10.0159, lng: 76.3419 },
    areaName: 'Kakkanad Ward 12, Kochi',
    peopleAffected: 190,
    status: 'Pending',
    citizenId: 'usr-cit-9',
    createdAt: '2026-02-03T14:45:00.000Z',
  },
  {
    id: 'prob-10',
    title: 'Private Motion Alarm Needed Only for My Personal Balcony Door',
    category: 'Public Safety',
    description:
      'I want a custom smart alarm gadget built specifically for my personal ground-floor apartment balcony door in Flat 4B because I sometimes forget whether I latched my private shoe cabinet at night. Only my individual flat entrance is involved and no public street, shared lane, or neighborhood residents are affected. Please design an indoor chime exclusively for my personal apartment balcony door.',
    photoUrl: makeProblemIllustration('#1E293B', '#450A0A', '#EF4444', 'Private Balcony Bulb Issue', 'Individual Flat • Lucknow', 'safety'),
    location: { lat: 26.8467, lng: 80.9462 },
    areaName: 'Gomti Nagar Flat 4B, Lucknow',
    peopleAffected: 12,
    status: 'Rejected',
    rejectReason: 'Personal issue, not area-level',
    citizenId: 'usr-cit-10',
    createdAt: '2026-01-29T19:15:00.000Z',
    verifiedAt: '2026-01-30T10:05:00.000Z',
  },
];

// 10 Completed works (linked to 10 project uploads) + 28 In Progress works
export const SAMPLE_WORKS = [
  // Completed (10)
  { id: 'wrk-1', problemId: 'prob-1', studentId: 'usr-stu-1', status: 'Completed', startedAt: '2026-01-17T09:00:00.000Z', completedAt: '2026-01-25T16:00:00.000Z' },
  { id: 'wrk-2', problemId: 'prob-1', studentId: 'usr-stu-2', status: 'Completed', startedAt: '2026-01-17T11:00:00.000Z', completedAt: '2026-01-26T15:30:00.000Z' },
  { id: 'wrk-3', problemId: 'prob-2', studentId: 'usr-stu-1', status: 'Completed', startedAt: '2026-01-19T10:00:00.000Z', completedAt: '2026-01-27T17:00:00.000Z' },
  { id: 'wrk-4', problemId: 'prob-3', studentId: 'usr-stu-8', status: 'Completed', startedAt: '2026-01-21T09:30:00.000Z', completedAt: '2026-01-29T14:20:00.000Z' },
  { id: 'wrk-5', problemId: 'prob-3', studentId: 'usr-stu-10', status: 'Completed', startedAt: '2026-01-21T12:00:00.000Z', completedAt: '2026-01-30T18:10:00.000Z' },
  { id: 'wrk-6', problemId: 'prob-4', studentId: 'usr-stu-3', status: 'Completed', startedAt: '2026-01-23T10:00:00.000Z', completedAt: '2026-01-31T16:45:00.000Z' },
  { id: 'wrk-7', problemId: 'prob-4', studentId: 'usr-stu-5', status: 'Completed', startedAt: '2026-01-23T13:15:00.000Z', completedAt: '2026-02-01T15:00:00.000Z' },
  { id: 'wrk-8', problemId: 'prob-5', studentId: 'usr-stu-7', status: 'Completed', startedAt: '2026-01-25T09:00:00.000Z', completedAt: '2026-02-02T17:30:00.000Z' },
  { id: 'wrk-9', problemId: 'prob-6', studentId: 'usr-stu-6', status: 'Completed', startedAt: '2026-01-27T10:00:00.000Z', completedAt: '2026-02-03T16:15:00.000Z' },
  { id: 'wrk-10', problemId: 'prob-7', studentId: 'usr-stu-2', status: 'Completed', startedAt: '2026-01-29T09:45:00.000Z', completedAt: '2026-02-04T18:00:00.000Z' },

  // In Progress (28 total: prob-1=8, prob-2=5, prob-3=0, prob-4=1, prob-5=8, prob-6=5, prob-7=1)
  { id: 'wrk-11', problemId: 'prob-2', studentId: 'usr-stu-2', status: 'In Progress', startedAt: '2026-02-01T10:00:00.000Z' },
  { id: 'wrk-12', problemId: 'prob-4', studentId: 'usr-stu-4', status: 'In Progress', startedAt: '2026-02-02T11:30:00.000Z' },
  { id: 'wrk-13', problemId: 'prob-6', studentId: 'usr-stu-9', status: 'In Progress', startedAt: '2026-02-03T09:20:00.000Z' },
  { id: 'wrk-14', problemId: 'prob-7', studentId: 'usr-stu-1', status: 'In Progress', startedAt: '2026-02-04T14:10:00.000Z' },

  // Additional In Progress for prob-1 (8)
  { id: 'wrk-15', problemId: 'prob-1', studentId: 'usr-stu-3', status: 'In Progress', startedAt: '2026-02-05T09:00:00.000Z' },
  { id: 'wrk-16', problemId: 'prob-1', studentId: 'usr-stu-4', status: 'In Progress', startedAt: '2026-02-05T09:30:00.000Z' },
  { id: 'wrk-17', problemId: 'prob-1', studentId: 'usr-stu-5', status: 'In Progress', startedAt: '2026-02-05T10:00:00.000Z' },
  { id: 'wrk-18', problemId: 'prob-1', studentId: 'usr-stu-6', status: 'In Progress', startedAt: '2026-02-05T10:30:00.000Z' },
  { id: 'wrk-19', problemId: 'prob-1', studentId: 'usr-stu-7', status: 'In Progress', startedAt: '2026-02-05T11:00:00.000Z' },
  { id: 'wrk-20', problemId: 'prob-1', studentId: 'usr-stu-8', status: 'In Progress', startedAt: '2026-02-05T11:30:00.000Z' },
  { id: 'wrk-21', problemId: 'prob-1', studentId: 'usr-stu-9', status: 'In Progress', startedAt: '2026-02-05T12:00:00.000Z' },
  { id: 'wrk-22', problemId: 'prob-1', studentId: 'usr-stu-10', status: 'In Progress', startedAt: '2026-02-05T12:30:00.000Z' },

  // Additional In Progress for prob-2 (+4 = 5)
  { id: 'wrk-23', problemId: 'prob-2', studentId: 'usr-stu-3', status: 'In Progress', startedAt: '2026-02-05T13:00:00.000Z' },
  { id: 'wrk-24', problemId: 'prob-2', studentId: 'usr-stu-4', status: 'In Progress', startedAt: '2026-02-05T13:30:00.000Z' },
  { id: 'wrk-25', problemId: 'prob-2', studentId: 'usr-stu-5', status: 'In Progress', startedAt: '2026-02-05T14:00:00.000Z' },
  { id: 'wrk-26', problemId: 'prob-2', studentId: 'usr-stu-6', status: 'In Progress', startedAt: '2026-02-05T14:30:00.000Z' },

  // Additional In Progress for prob-5 (8)
  { id: 'wrk-27', problemId: 'prob-5', studentId: 'usr-stu-1', status: 'In Progress', startedAt: '2026-02-06T09:00:00.000Z' },
  { id: 'wrk-28', problemId: 'prob-5', studentId: 'usr-stu-2', status: 'In Progress', startedAt: '2026-02-06T09:30:00.000Z' },
  { id: 'wrk-29', problemId: 'prob-5', studentId: 'usr-stu-3', status: 'In Progress', startedAt: '2026-02-06T10:00:00.000Z' },
  { id: 'wrk-30', problemId: 'prob-5', studentId: 'usr-stu-4', status: 'In Progress', startedAt: '2026-02-06T10:30:00.000Z' },
  { id: 'wrk-31', problemId: 'prob-5', studentId: 'usr-stu-5', status: 'In Progress', startedAt: '2026-02-06T11:00:00.000Z' },
  { id: 'wrk-32', problemId: 'prob-5', studentId: 'usr-stu-6', status: 'In Progress', startedAt: '2026-02-06T11:30:00.000Z' },
  { id: 'wrk-33', problemId: 'prob-5', studentId: 'usr-stu-8', status: 'In Progress', startedAt: '2026-02-06T12:00:00.000Z' },
  { id: 'wrk-34', problemId: 'prob-5', studentId: 'usr-stu-9', status: 'In Progress', startedAt: '2026-02-06T12:30:00.000Z' },

  // Additional In Progress for prob-6 (+4 = 5)
  { id: 'wrk-35', problemId: 'prob-6', studentId: 'usr-stu-1', status: 'In Progress', startedAt: '2026-02-06T13:00:00.000Z' },
  { id: 'wrk-36', problemId: 'prob-6', studentId: 'usr-stu-2', status: 'In Progress', startedAt: '2026-02-06T13:30:00.000Z' },
  { id: 'wrk-37', problemId: 'prob-6', studentId: 'usr-stu-3', status: 'In Progress', startedAt: '2026-02-06T14:00:00.000Z' },
  { id: 'wrk-38', problemId: 'prob-6', studentId: 'usr-stu-4', status: 'In Progress', startedAt: '2026-02-06T14:30:00.000Z' },
];

// 10 Sample Projects (each belongs to a student whose work on that problem is Completed)
export const SAMPLE_PROJECTS = [
  {
    id: 'proj-1',
    problemId: 'prob-1',
    studentId: 'usr-stu-1',
    title: 'Low-Cost Plastic-Modified Road Material Design for MG Market Road',
    description:
      'Designed a low-cost recycled-plastic-modified bitumen mix specification tailored for recurring monsoon wear along MG Market Road. Laboratory Marshall stability comparisons against standard asphalt mixes demonstrate improved moisture resistance and reduced stripping under heavy delivery loads, accompanied by cross-slope runoff calculations and an itemized material cost model suitable for local urban road stretches.',
    fileUrl: 'mg_road_coldmix_spec.pdf',
    link: 'https://github.com/civicsolve-demo/mg-road-coldmix-blueprint',
    createdAt: '2026-01-25T15:50:00.000Z',
  },
  {
    id: 'proj-2',
    problemId: 'prob-1',
    studentId: 'usr-stu-2',
    title: 'Automated Pothole Detection & Road Damage Analysis GIS System',
    description:
      'Built an automated pothole detection prototype and road damage analysis GIS map for MG Market Road using dashcam image frames and GPS vibration logs. The lightweight model classifies surface cracks and deep potholes by severity score, exports geotagged distress heatmaps, and estimates surface distress trends so planners can prioritize high-impact segments before monsoon failures worsen.',
    fileUrl: 'pavement_gis_survey_ward18.pdf',
    link: 'https://github.com/civicsolve-demo/pavement-distress-gis',
    createdAt: '2026-01-26T15:20:00.000Z',
  },
  {
    id: 'proj-3',
    problemId: 'prob-2',
    studentId: 'usr-stu-1',
    title: 'Low-Cost Ultrasonic Drain Overflow Alert Sensor & Threshold Model',
    description:
      'Built a waterproof ultrasonic water-level sensor prototype and hydraulic threshold model for the Gandhi Nagar 3rd Main drainage channel. When rising monsoon runoff crosses eighty percent channel depth, the solar-charged microcontroller triggers an early SMS and dashboard alert for local residents, giving families advance warning before water overflows onto residential lanes.',
    fileUrl: 'gandhi_nagar_drainage_model.pdf',
    link: 'https://github.com/civicsolve-demo/stormwater-silt-trap',
    createdAt: '2026-01-27T16:50:00.000Z',
  },
  {
    id: 'proj-4',
    problemId: 'prob-3',
    studentId: 'usr-stu-8',
    title: 'Modular Waste Segregation Station & Aerobic Compost Unit Design',
    description:
      'Engineered a compact two-stage mechanical waste segregation unit and aerobic drum compost design tailored for Ward 5 households and vegetable stalls. The CAD prototype separates wet organic trimmings from dry recyclables at source, aerates organic matter with a manual crank baffle, and produces odor-free nutrient compost within twenty-eight days while cutting mixed-waste volume significantly.',
    fileUrl: 'ward5_compactor_cad_pack.zip',
    link: 'https://github.com/civicsolve-demo/market-composter-design',
    createdAt: '2026-01-29T14:10:00.000Z',
  },
  {
    id: 'proj-5',
    problemId: 'prob-3',
    studentId: 'usr-stu-10',
    title: 'Low-Cost Smart Segregation Bin & Fill-Level Alert Dashboard',
    description:
      'Developed a low-cost smart bin prototype using capacitive moisture sensing to guide wet-versus-dry waste sorting at Ward 5 drop points alongside an ultrasonic fill-level dashboard. Real-time fill alerts and simple color LED sorting feedback help families keep wet organic waste separate from dry plastics while optimizing collection timing before bins overflow.',
    fileUrl: 'smart_waste_route_docs.docx',
    link: 'https://github.com/civicsolve-demo/ward5-route-optimizer',
    createdAt: '2026-01-30T18:00:00.000Z',
  },
  {
    id: 'proj-6',
    problemId: 'prob-4',
    studentId: 'usr-stu-3',
    title: 'Unsafe Area Alert App & Night Corridor Crowd-Safety Map',
    description:
      'Created a mobile-friendly unsafe area alert web application for evening commuters walking along Lakeview Avenue after sunset. Users can flag dark unlit stretches, view community-verified well-lit safe walking corridors on an interactive neighborhood map, and trigger one-tap emergency location check-ins with trusted contacts whenever passing low-visibility sections near the railway underpass.',
    fileUrl: 'lakeview_light_telemetry.pdf',
    link: 'https://github.com/civicsolve-demo/streetlight-fault-telemetry',
    createdAt: '2026-01-31T16:35:00.000Z',
  },
  {
    id: 'proj-7',
    problemId: 'prob-4',
    studentId: 'usr-stu-5',
    title: 'Solar Auto Street Light Design with Motion-Adaptive Dimmer',
    description:
      'Designed an off-grid solar auto street light controller and battery management circuit tailored for the dark Lakeview Avenue lane. The hardware prototype combines ambient dusk-to-dawn LDR switching, passive infrared pedestrian motion boost from forty percent to full LED brightness, and lithium-iron-phosphate overcharge protection to deliver reliable night lighting without grid dependency.',
    fileUrl: 'solar_led_controller_schematics.pdf',
    link: 'https://github.com/civicsolve-demo/hybrid-led-retrofit',
    createdAt: '2026-02-01T14:50:00.000Z',
  },
  {
    id: 'proj-8',
    problemId: 'prob-5',
    studentId: 'usr-stu-7',
    title: 'Solar Lake Water Quality Monitoring Buoy & Pollution Dashboard',
    description:
      'Designed a low-cost solar-powered floating monitoring buoy and live water pollution data dashboard for Lotus Pond in Sector 14. The waterproof sensor node continuously measures pH, turbidity, water temperature, and dissolved oxygen levels near the eastern inlet, transmitting hourly readings via LoRa to a public web dashboard that flags contamination spikes early.',
    fileUrl: 'lotus_pond_aeration_plan.pptx',
    link: 'https://github.com/civicsolve-demo/lotus-pond-bioremediation',
    createdAt: '2026-02-02T17:20:00.000Z',
  },
  {
    id: 'proj-9',
    problemId: 'prob-6',
    studentId: 'usr-stu-6',
    title: 'Low-Cost Solar Bus Shelter Design & E-Paper Arrival Info Display',
    description:
      'Designed a modular low-cost bus shelter canopy using recycled steel framing and heat-reflective polycarbonate sheets paired with a solar-powered e-paper bus arrival information display for Asarwa Civil Junction. The system fetches live route ETAs over GSM, announces upcoming arrivals via an accessible audio button for visually impaired passengers, and provides clear ergonomic seating.',
    fileUrl: 'bus_shelter_smart_display.pdf',
    link: 'https://github.com/civicsolve-demo/smart-bus-shelter-retrofit',
    createdAt: '2026-02-03T16:05:00.000Z',
  },
  {
    id: 'proj-10',
    problemId: 'prob-7',
    studentId: 'usr-stu-2',
    title: 'School Rainwater Harvesting Design & Building Safety Checklist App',
    description:
      'Developed a complete rooftop rainwater harvesting and recharge-pit design for the Shastri Nagar school courtyard alongside a mobile building safety checklist web app for facility caretakers. The hydraulic design captures seasonal roof runoff to eliminate yard waterlogging and recharge groundwater, while the digital checklist logs periodic inspections of stairs, railings, water taps, and play structures.',
    fileUrl: 'shastri_park_civil_rehab.pdf',
    link: 'https://github.com/civicsolve-demo/municipal-park-rehab',
    createdAt: '2026-02-04T17:50:00.000Z',
  },
];

// 10 Sample Suggestions (only on approved problems, matching industryFields)
export const SAMPLE_SUGGESTIONS = [
  {
    id: 'sug-1',
    problemId: 'prob-1',
    industryId: 'usr-ind-2', // Road & Infrastructure
    text: 'When designing low-cost road materials for MG Market Road, evaluate shredded waste-plastic-modified binder mixes alongside permeable edge shoulder designs so monsoon water drains laterally instead of weakening the pavement sub-base.',
    createdAt: '2026-01-16T14:00:00.000Z',
  },
  {
    id: 'sug-2',
    problemId: 'prob-1',
    industryId: 'usr-ind-6', // Road & Infrastructure
    text: 'For your pothole auto-detection system on MG Market Road, combine smartphone accelerometer peak thresholds with lightweight edge-vision classification so shadow patterns under trees do not trigger false road-damage detections during daytime runs.',
    createdAt: '2026-01-17T09:15:00.000Z',
  },
  {
    id: 'sug-3',
    problemId: 'prob-2',
    industryId: 'usr-ind-1', // Water & Drainage
    text: 'Mount your drain overflow alert sensor inside a perforated PVC stilling tube along the Gandhi Nagar channel wall so floating debris and turbulent surges do not distort ultrasonic water-level readings during heavy storms.',
    createdAt: '2026-01-18T13:20:00.000Z',
  },
  {
    id: 'sug-4',
    problemId: 'prob-2',
    industryId: 'usr-ind-5', // Water & Drainage
    text: 'Design the Gandhi Nagar overflow sensor node with two alert thresholds—a yellow seventy-percent warning and a red ninety-percent overflow trigger—plus a simple waterproof float-switch backup in case ultrasonic echoes scatter.',
    createdAt: '2026-01-19T11:45:00.000Z',
  },
  {
    id: 'sug-5',
    problemId: 'prob-3',
    industryId: 'usr-ind-3', // Waste Management
    text: 'For a Ward 5 compost unit design, include a tilted bottom leachate collection tray and simple rotary aeration louvers so wet vegetable scraps break down aerobically without creating foul odors or attracting insects.',
    createdAt: '2026-01-20T15:10:00.000Z',
  },
  {
    id: 'sug-6',
    problemId: 'prob-3',
    industryId: 'usr-ind-7', // Waste Management
    text: 'When prototyping a low-cost smart bin or waste segregation system for Ward 5, pair a dual-compartment flap with clear regional-language icons and a moisture-resistance sensor so wet organic items stay isolated from dry plastics.',
    createdAt: '2026-01-21T10:30:00.000Z',
  },
  {
    id: 'sug-7',
    problemId: 'prob-4',
    industryId: 'usr-ind-8', // Public Safety
    text: 'In your solar auto street light design for Lakeview Avenue, size the battery for at least three cloudy days of autonomy and use dual-stage PIR motion dimming so standby current drops overnight when no pedestrians pass.',
    createdAt: '2026-01-22T16:40:00.000Z',
  },
  {
    id: 'sug-8',
    problemId: 'prob-5',
    industryId: 'usr-ind-9', // Environment
    text: 'Build the Lotus Pond water quality monitoring device inside an IP68 buoyant enclosure with an easy-access probe sleeve for weekly algae wiping, and add automated threshold alerts on the pollution dashboard for dissolved oxygen drops.',
    createdAt: '2026-01-24T14:50:00.000Z',
  },
  {
    id: 'sug-9',
    problemId: 'prob-6',
    industryId: 'usr-ind-10', // Public Transport
    text: 'For the Asarwa bus stop arrival information system and shelter design, choose high-contrast e-paper or transflective displays readable in bright noon sunlight and specify bolt-together galvanized frame joints for low-cost modular assembly.',
    createdAt: '2026-01-26T15:25:00.000Z',
  },
  {
    id: 'sug-10',
    problemId: 'prob-7',
    industryId: 'usr-ind-4', // Public Facilities
    text: 'When designing the Shastri Nagar school rainwater harvesting system, include a first-flush diverter pipe before the sand-gravel filter chamber and pair your building safety checklist app with offline storage and photo evidence capture.',
    createdAt: '2026-01-28T12:10:00.000Z',
  },
  {
    id: 'sug-11',
    problemId: 'prob-5',
    industryId: 'usr-ind-1', // Environment (Computer Technology)
    text: 'For the Computer Technology sensor data collection backend in Sector 14, Navi Mumbai, expose a lightweight REST ingestion endpoint with timestamped JSON payloads, schema validation, and rolling-window caching so the public web page displays live air quality readings reliably.',
    createdAt: '2026-01-24T16:15:00.000Z',
  },
  {
    id: 'sug-12',
    problemId: 'prob-5',
    industryId: 'usr-ind-3', // Environment (MCA)
    text: 'For the MCA data analysis and prediction module on Sector 14 air quality readings, aggregate hourly particulate averages to detect pollution patterns by time of day and trigger resident alerts whenever predicted levels turn unsafe.',
    createdAt: '2026-01-24T17:30:00.000Z',
  },
];

// 10 Collaborations (Accepted) matching the 10 Chats and only pairing matching industryFields
export const SAMPLE_COLLABORATIONS = [
  { id: 'col-1', problemId: 'prob-1', studentId: 'usr-stu-1', industryId: 'usr-ind-2', choice: 'Accepted', updatedAt: '2026-01-17T10:00:00.000Z' },
  { id: 'col-2', problemId: 'prob-1', studentId: 'usr-stu-2', industryId: 'usr-ind-6', choice: 'Accepted', updatedAt: '2026-01-17T12:00:00.000Z' },
  { id: 'col-3', problemId: 'prob-2', studentId: 'usr-stu-1', industryId: 'usr-ind-1', choice: 'Accepted', updatedAt: '2026-01-19T11:00:00.000Z' },
  { id: 'col-4', problemId: 'prob-2', studentId: 'usr-stu-2', industryId: 'usr-ind-5', choice: 'Accepted', updatedAt: '2026-02-01T11:00:00.000Z' },
  { id: 'col-5', problemId: 'prob-3', studentId: 'usr-stu-8', industryId: 'usr-ind-3', choice: 'Accepted', updatedAt: '2026-01-21T10:30:00.000Z' },
  { id: 'col-6', problemId: 'prob-3', studentId: 'usr-stu-10', industryId: 'usr-ind-7', choice: 'Accepted', updatedAt: '2026-01-21T13:00:00.000Z' },
  { id: 'col-7', problemId: 'prob-4', studentId: 'usr-stu-3', industryId: 'usr-ind-8', choice: 'Accepted', updatedAt: '2026-01-23T11:00:00.000Z' },
  { id: 'col-8', problemId: 'prob-5', studentId: 'usr-stu-7', industryId: 'usr-ind-9', choice: 'Accepted', updatedAt: '2026-01-25T10:00:00.000Z' },
  { id: 'col-9', problemId: 'prob-6', studentId: 'usr-stu-6', industryId: 'usr-ind-10', choice: 'Accepted', updatedAt: '2026-01-27T11:00:00.000Z' },
  { id: 'col-10', problemId: 'prob-7', studentId: 'usr-stu-2', industryId: 'usr-ind-4', choice: 'Accepted', updatedAt: '2026-01-29T10:30:00.000Z' },
];

// 10 Sample Chats (one per Accepted collaboration above)
export const SAMPLE_CHATS = [
  {
    id: 'chat-1',
    problemId: 'prob-1',
    studentId: 'usr-stu-1',
    industryId: 'usr-ind-2',
    messages: [
      { id: 'msg-1', senderId: 'usr-stu-1', text: 'Hello BuildGrid team! For our low-cost road material design on MG Market Road, what percentage of shredded waste plastic improves moisture resistance best?', sentAt: '2026-01-17T10:05:00.000Z' },
      { id: 'msg-2', senderId: 'usr-ind-2', text: 'Hi Siddharth! Replacing around 6–8% of bitumen weight with shredded LDPE keeps Marshall stability high without making the mix brittle.', sentAt: '2026-01-17T10:22:00.000Z' },
    ],
  },
  {
    id: 'chat-2',
    problemId: 'prob-1',
    studentId: 'usr-stu-2',
    industryId: 'usr-ind-6',
    messages: [
      { id: 'msg-3', senderId: 'usr-stu-2', text: 'Hi PaveSmart! For our pothole auto-detection system on MG Market Road, should we fuse accelerometer Z-axis spikes with camera frames?', sentAt: '2026-01-17T12:15:00.000Z' },
      { id: 'msg-4', senderId: 'usr-ind-6', text: 'Yes Neha, combining vertical acceleration peaks with lightweight frame classification cuts false positives from shadows and speed breakers.', sentAt: '2026-01-17T12:40:00.000Z' },
    ],
  },
  {
    id: 'chat-3',
    problemId: 'prob-2',
    studentId: 'usr-stu-1',
    industryId: 'usr-ind-1',
    messages: [
      { id: 'msg-5', senderId: 'usr-stu-1', text: 'Hello AquaPure! We are building the Gandhi Nagar drain overflow alert sensor. What stilling-tube diameter avoids debris interference?', sentAt: '2026-01-19T11:10:00.000Z' },
      { id: 'msg-6', senderId: 'usr-ind-1', text: 'A 100 mm perforated PVC stilling tube with side vent holes keeps ultrasonic echoes steady during turbulent storm surges.', sentAt: '2026-01-19T11:32:00.000Z' },
    ],
  },
  {
    id: 'chat-4',
    problemId: 'prob-2',
    studentId: 'usr-stu-2',
    industryId: 'usr-ind-5',
    messages: [
      { id: 'msg-7', senderId: 'usr-stu-2', text: 'Hi HydroFlow team, I am calibrating alert thresholds for the Gandhi Nagar drain sensor. How early should the warning trigger?', sentAt: '2026-02-01T11:05:00.000Z' },
      { id: 'msg-8', senderId: 'usr-ind-5', text: 'Triggering a yellow warning at 70% channel depth gives nearby families 20–30 minutes of lead time before overflow.', sentAt: '2026-02-01T11:28:00.000Z' },
    ],
  },
  {
    id: 'chat-5',
    problemId: 'prob-3',
    studentId: 'usr-stu-8',
    industryId: 'usr-ind-3',
    messages: [
      { id: 'msg-9', senderId: 'usr-stu-8', text: 'Hello GreenCycle! Designing a compact compost unit for Ward 5 households and stalls. What carbon-to-nitrogen mix ratio works best?', sentAt: '2026-01-21T10:40:00.000Z' },
      { id: 'msg-10', senderId: 'usr-ind-3', text: 'Aim for roughly 30:1 by adding dry shredded sawdust or coco peat alongside wet vegetable peels to prevent leachate odor.', sentAt: '2026-01-21T11:02:00.000Z' },
    ],
  },
  {
    id: 'chat-6',
    problemId: 'prob-3',
    studentId: 'usr-stu-10',
    industryId: 'usr-ind-7',
    messages: [
      { id: 'msg-11', senderId: 'usr-stu-10', text: 'Hi CleanSort! For our low-cost smart segregation bin in Ward 5, can capacitive sensors distinguish wet food waste from dry plastic?', sentAt: '2026-01-21T13:15:00.000Z' },
      { id: 'msg-12', senderId: 'usr-ind-7', text: 'Yes! Pairing a moisture-sensitive capacitive plate with an IR proximity trigger reliably separates wet organics from dry recyclables.', sentAt: '2026-01-21T13:45:00.000Z' },
    ],
  },
  {
    id: 'chat-7',
    problemId: 'prob-4',
    studentId: 'usr-stu-3',
    industryId: 'usr-ind-8',
    messages: [
      { id: 'msg-13', senderId: 'usr-stu-3', text: 'Hello SafeBeam! For our unsafe area alert app along Lakeview Avenue, how should we verify user-submitted dark-zone pins?', sentAt: '2026-01-23T11:12:00.000Z' },
      { id: 'msg-14', senderId: 'usr-ind-8', text: 'Require two independent commuter confirmations or a time-stamped ambient lux sensor reading before marking a segment unsafe.', sentAt: '2026-01-23T11:36:00.000Z' },
    ],
  },
  {
    id: 'chat-8',
    problemId: 'prob-5',
    studentId: 'usr-stu-7',
    industryId: 'usr-ind-9',
    messages: [
      { id: 'msg-15', senderId: 'usr-stu-7', text: 'Hi EcoRestore! We are building the solar lake water quality monitoring device for Lotus Pond. What dissolved oxygen alert threshold should we set?', sentAt: '2026-01-25T10:15:00.000Z' },
      { id: 'msg-16', senderId: 'usr-ind-9', text: 'Trigger a pollution dashboard warning whenever dissolved oxygen drops below 4.5 mg/L or turbidity spikes above 25 NTU.', sentAt: '2026-01-25T10:42:00.000Z' },
    ],
  },
  {
    id: 'chat-9',
    problemId: 'prob-6',
    studentId: 'usr-stu-6',
    industryId: 'usr-ind-10',
    messages: [
      { id: 'msg-17', senderId: 'usr-stu-6', text: 'Hello TransitHub! For our low-cost bus shelter design and arrival info display at Asarwa, what solar wattage powers an e-paper board?', sentAt: '2026-01-27T11:15:00.000Z' },
      { id: 'msg-18', senderId: 'usr-ind-10', text: 'A compact 20W solar panel with a 12Ah LiFePO4 pack easily powers an e-paper bus arrival display and GSM module all week.', sentAt: '2026-01-27T11:40:00.000Z' },
    ],
  },
  {
    id: 'chat-10',
    problemId: 'prob-7',
    studentId: 'usr-stu-2',
    industryId: 'usr-ind-4',
    messages: [
      { id: 'msg-19', senderId: 'usr-stu-2', text: 'Hi MetroSpan! Designing the rainwater harvesting system for Shastri Nagar school. What filter media layers work best in a compact recharge pit?', sentAt: '2026-01-29T10:45:00.000Z' },
      { id: 'msg-20', senderId: 'usr-ind-4', text: 'Use coarse 40 mm gravel at the bottom, 20 mm pebbles in the middle, and washed river sand on top with a first-flush bypass.', sentAt: '2026-01-29T11:10:00.000Z' },
    ],
  },
];

// Sample Industry Reviews (5 of 10 industries reviewed, 4-5 stars only)
export const SAMPLE_REVIEWS = [
  {
    id: 'rev-1',
    industryId: 'usr-ind-2',
    studentId: 'usr-stu-1',
    rating: 5,
    reviewText: 'Very helpful mentoring on recycled plastic bitumen ratios and moisture testing. Replies were always quick and clear.',
    createdAt: '2026-01-18T10:00:00.000Z',
    updatedAt: '2026-01-18T10:00:00.000Z',
  },
  {
    id: 'rev-2',
    industryId: 'usr-ind-2',
    studentId: 'usr-stu-2',
    rating: 4,
    reviewText: 'Useful guidance on prioritizing high-distress road segments for our prototype survey. Clear communication throughout.',
    createdAt: '2026-01-19T11:20:00.000Z',
    updatedAt: '2026-01-19T11:20:00.000Z',
  },
  {
    id: 'rev-3',
    industryId: 'usr-ind-2',
    studentId: 'usr-stu-7',
    rating: 5,
    reviewText: 'Great practical suggestions on material cost modeling and field validation steps.',
    createdAt: '2026-01-21T15:10:00.000Z',
    updatedAt: '2026-01-21T15:10:00.000Z',
  },
  {
    id: 'rev-4',
    industryId: 'usr-ind-1',
    studentId: 'usr-stu-1',
    rating: 4,
    reviewText: 'Clear, practical feedback on stilling-tube dimensions for the drain sensor prototype.',
    createdAt: '2026-01-20T14:30:00.000Z',
    updatedAt: '2026-01-20T14:30:00.000Z',
  },
  {
    id: 'rev-5',
    industryId: 'usr-ind-1',
    studentId: 'usr-stu-2',
    rating: 5,
    reviewText: 'Quick replies and very helpful mentoring on stormwater sensor mounting and calibration.',
    createdAt: '2026-01-22T09:45:00.000Z',
    updatedAt: '2026-01-22T09:45:00.000Z',
  },
  {
    id: 'rev-6',
    industryId: 'usr-ind-3',
    studentId: 'usr-stu-8',
    rating: 4,
    reviewText: 'Helpful advice on carbon-to-nitrogen ratios and aeration design for our compost unit.',
    createdAt: '2026-01-23T13:15:00.000Z',
    updatedAt: '2026-01-23T13:15:00.000Z',
  },
  {
    id: 'rev-7',
    industryId: 'usr-ind-3',
    studentId: 'usr-stu-10',
    rating: 4,
    reviewText: 'Clear communication and useful guidance on testing waste sorting workflows.',
    createdAt: '2026-01-24T16:00:00.000Z',
    updatedAt: '2026-01-24T16:00:00.000Z',
  },
  {
    id: 'rev-8',
    industryId: 'usr-ind-8',
    studentId: 'usr-stu-3',
    rating: 5,
    reviewText: 'Quick replies and thoughtful feedback on verifying dark-zone alerts in our safety prototype.',
    createdAt: '2026-01-25T11:30:00.000Z',
    updatedAt: '2026-01-25T11:30:00.000Z',
  },
  {
    id: 'rev-9',
    industryId: 'usr-ind-9',
    studentId: 'usr-stu-7',
    rating: 5,
    reviewText: 'Very supportive mentoring on solar sensor enclosures and alert thresholds for the dashboard.',
    createdAt: '2026-01-26T10:15:00.000Z',
    updatedAt: '2026-01-26T10:15:00.000Z',
  },
  {
    id: 'rev-10',
    industryId: 'usr-ind-9',
    studentId: 'usr-stu-5',
    rating: 4,
    reviewText: 'Useful guidance on low-power telemetry intervals and clean data formatting.',
    createdAt: '2026-01-27T14:40:00.000Z',
    updatedAt: '2026-01-27T14:40:00.000Z',
  },
];

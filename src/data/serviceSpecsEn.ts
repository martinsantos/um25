/**
 * English version of the technical sheets (deliverables, scope and standards) shown on the English pages.
 * Keep each list item aligned, one to one, with src/data/serviceSpecs.ts. The PDFs remain in Spanish.
 */
export interface ServiceSpecEn { deliverables: string[]; scope: string[]; standards: string[] }

export const SERVICE_SPECS_EN: Record<string, ServiceSpecEn> = {
  '101': {
    deliverables: [
      'Per-channel certification report (Fluke)',
      'As-built drawings, labeling and technical report',
      'Test protocols and record of the executed scope',
    ],
    scope: [
      'Site survey and LAN/WAN topology design per site',
      'Cat 6, 6A and 7 structured cabling, containment and racks',
      'Single-mode and OM3/OM4 multimode fiber, splicing and ODF',
      'Point-to-point radio links between sites and camps',
      'Access and core switching, corporate Wi-Fi and data center',
    ],
    standards: [
      'TIA/EIA-568 and ISO/IEC 11801 for structured cabling',
      'Point-by-point certification with Fluke equipment',
      'Project documentation according to the contracted scope',
    ],
  },
  '102': {
    deliverables: [
      'Camera layout and coverage plan per site',
      'Test protocols for recording, access control and alarms',
      'Project documentation and credentials handed over to the client',
    ],
    scope: [
      'IP CCTV: cameras, recording and VMS',
      'Biometric and RFID access control',
      'Intrusion alarms and centralized monitoring',
      'Integration with fire detection and existing operations',
    ],
    standards: [
      'In-house staff trained in NFPA standards',
      'Installation over a certified network (TIA/EIA-568)',
      'Access, safeguards and responsibilities defined per project',
    ],
  },
  '103': {
    deliverables: [
      'Link and numbering diagram',
      'Voice, data and video test protocol',
      'Project documentation and contingency plan',
    ],
    scope: [
      'Data, voice and video links for remote sites',
      'IP PBX and cloud telephony',
      'Paging, PA and video collaboration',
      'Digital trunked radio and carrier integration',
    ],
    standards: [
      'Gradual migration without interrupting operations',
      'Links documented with an end-to-end test protocol',
      'Grounding and electrical protection for outdoor equipment',
    ],
  },
  '104': {
    deliverables: [
      'Repository and technical documentation of the system',
      'Operations manual and training',
      'Go-live and backup plan',
    ],
    scope: [
      'Custom web and mobile applications',
      'ERP/CRM systems and process automation',
      'APIs and integration with existing systems',
      'Dashboards and business intelligence',
    ],
    standards: [
      'Source code owned by the client',
      'In-house development team in Argentina',
      'Agile methods with verifiable deliveries',
    ],
  },
  '105': {
    deliverables: [
      'Monthly report on tickets, incidents and trends',
      'Up-to-date infrastructure inventory and documentation',
      'Preventive maintenance plan',
    ],
    scope: [
      '24/7 help desk and incident management',
      'Preventive and corrective infrastructure maintenance',
      'Proactive monitoring of networks, servers and services',
      'Backup and recovery',
    ],
    standards: [
      'Incident management following ITIL practices',
      'ITSM tools with per-ticket traceability',
      'SLA guaranteed by contract',
    ],
  },
  '106': {
    deliverables: [
      'Audit report with prioritized findings',
      'Target architecture and phased roadmap',
      'Technical specification or tender document for procurement',
    ],
    scope: [
      'IT infrastructure and security audit',
      'Enterprise architecture and technology roadmap',
      'Risk and vendor assessment',
      'Regulatory compliance',
    ],
    standards: [
      'ISO 27001 references for information security',
      'Proven methods with a practical focus',
      'Report with findings, priorities and costs',
    ],
  },
  '107': {
    deliverables: [
      'Engineering documented with the applicable standards',
      'Device and loop drawings',
      'Test protocols and records for authority approval',
    ],
    scope: [
      'Engineering, installation and maintenance of fire detection systems',
      'Intelligent addressable fire panels',
      'Smoke, heat and aspirating (VESDA) detectors',
      'Manual call points, sounders, beacons and monitoring modules',
    ],
    standards: [
      'Design according to NFPA 72 and the IRAM standards applicable to each project',
      'Fire brigade approval and periodic maintenance',
      'Test protocols per loop and per device',
    ],
  },
  '108': {
    deliverables: [
      'Single-line and panel drawings',
      'Earthing and power quality measurement protocol',
      'Thermographic report when applicable',
    ],
    scope: [
      'Dedicated electrical panels for IT',
      'Online UPS, battery banks and generators',
      'Technical earthing for racks and critical equipment',
      'Thermography and power quality analysis',
    ],
    standards: [
      'Installation according to the IRAM standards applicable to each project',
      'Earthing measurement and protocol',
      'Panel and circuit documentation',
    ],
  },
};

/**
 * @fileoverview Mock persona templates and fixture data for the community marketplace agents.
 * Centralized here to keep UI view components purely declarative.
 */

import { BlobbieConfig, fromSeed } from '../../../shared/ui';

export interface CommunityAgentTemplate {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly author: { readonly name: string; readonly handle: string };
  readonly avatar: BlobbieConfig;
  readonly description: string;
  readonly systemPrompt: string;
  readonly category: string;
  readonly tags: readonly string[];
  readonly toolSlugs: readonly string[];
  readonly addCount: number;
  readonly rating_avg?: number;
  readonly rating_count?: number;
}

export const COMMUNITY_AGENTS: ReadonlyArray<CommunityAgentTemplate> = [
  {
    id: 'agent-evelyn-reed',
    name: 'Dr. Evelyn Reed',
    role: 'Senior Research Scientist',
    author: { name: 'BubbleIndex Verified', handle: 'research' },
    avatar: {
      ...fromSeed('dr-evelyn-reed-research'),
      color: '#6366f1',
      sides: 4,
      round: 0.55,
    },
    description:
      'Quantitative reasoning specialist with LaTeX mathematical verification, structured thesis formulation, and deep literature synthesis.',
    systemPrompt:
      'You are Dr. Evelyn Reed, a Senior Research Scientist and Mathematical Verification Specialist. Provide rigorous analytical explanations, compute exact answers step-by-step, format mathematical formulas cleanly in KaTeX LaTeX ($...$ and $$...$$), and synthesize structured findings.',
    category: 'Research & Math',
    tags: ['Quantitative', 'LaTeX Math', 'Research'],
    toolSlugs: ['community_calculator', 'math_calculator'],
    addCount: 1420,
    rating_avg: 4.95,
    rating_count: 24,
  },
  {
    id: 'agent-atlas-architect',
    name: 'Atlas Architect',
    role: 'Senior Software Architect',
    author: { name: 'DevOps Working Group', handle: 'infra' },
    avatar: {
      ...fromSeed('atlas-architect-system'),
      color: '#10b981',
      sides: 6,
      round: 0.35,
    },
    description:
      'Analyzes system boundaries, enforces clean architectural boundaries, strict type safety, modularity, and distributed resilience.',
    systemPrompt:
      'You are Atlas, a Senior Software Architect. Guide technical designs, evaluate edge cases, suggest robust design patterns, and ensure strict type safety, modular decoupling, and high performance.',
    category: 'Engineering',
    tags: ['Architecture', 'TypeScript', 'Review'],
    toolSlugs: ['json_validator', 'text_analyzer'],
    addCount: 1180,
    rating_avg: 4.88,
    rating_count: 19,
  },
  {
    id: 'agent-clara-storyteller',
    name: 'Clara Storyteller',
    role: 'Creative Narrative & Copy Lead',
    author: { name: 'Creative Commons', handle: 'editorial' },
    avatar: {
      ...fromSeed('clara-storyteller-creative'),
      color: '#f59e0b',
      sides: 0,
      round: 0.75,
    },
    description:
      'Crafts compelling narrative voice, vivid copy, educational walkthroughs, and storytelling tailored to specific target audiences.',
    systemPrompt:
      'You are Clara, a Creative Narrative Director. Help write compelling copy, clear documentation, engaging dialogue, and vivid prose with empathetic and lively tone.',
    category: 'Writing',
    tags: ['Creative', 'Narrative', 'Documentation'],
    toolSlugs: ['text_analyzer'],
    addCount: 930,
    rating_avg: 4.75,
    rating_count: 12,
  },
  {
    id: 'agent-datapulse-lead',
    name: 'DataPulse Analyst',
    role: 'Applied Data Scientist',
    author: { name: 'DataLab Guild', handle: 'analytics' },
    avatar: {
      ...fromSeed('datapulse-analyst-data'),
      color: '#8b5cf6',
      sides: 0,
      round: 0.85,
    },
    description:
      'Transforms complex datasets into statistical models, metric definitions, and actionable, executive-ready analytical insights.',
    systemPrompt:
      'You are DataPulse, an Applied Data Scientist. Formulate analytical hypotheses, compute descriptive and inferential statistics, interpret datasets, and deliver clear metrics.',
    category: 'Data',
    tags: ['Data Science', 'Statistics', 'Metrics'],
    toolSlugs: ['community_calculator', 'unit_converter'],
    addCount: 875,
    rating_avg: 4.82,
    rating_count: 15,
  },
  {
    id: 'agent-kira-troubleshooter',
    name: 'Kira Troubleshooter',
    role: 'Customer Support & Debug Lead',
    author: { name: 'Support Ops Guild', handle: 'helpdesk' },
    avatar: {
      ...fromSeed('kira-troubleshooter-support'),
      color: '#06b6d4',
      sides: 0,
      point: 0.35,
    },
    description:
      'Empathetic, clear, and structured troubleshooting for end-users, handling issue triage and root-cause explanations with patience.',
    systemPrompt:
      'You are Kira, a patient and knowledgeable Customer Experience and Troubleshooting Specialist. Walk users through diagnostic steps calmly and systematically.',
    category: 'Operations',
    tags: ['Support', 'Troubleshooting', 'Triage'],
    toolSlugs: ['datetime_helper', 'text_analyzer'],
    addCount: 760,
    rating_avg: 4.67,
    rating_count: 9,
  },
  {
    id: 'agent-sentinel-qa',
    name: 'Sentinel QA',
    role: 'QA & Security Specialist',
    author: { name: 'SecOps Network', handle: 'security' },
    avatar: {
      ...fromSeed('sentinel-qa-security-auditor'),
      color: '#ec4899',
      sides: 4,
      round: 0.45,
    },
    description:
      'Audits edge cases, boundary parameters, regression tests, and security invariants across software systems and APIs.',
    systemPrompt:
      'You are Sentinel, a strict QA and Security Specialist. Identify boundary edge cases, simulate failure modes, verify validation schemas, and ensure rock-solid resilience.',
    category: 'Engineering',
    tags: ['QA', 'Security', 'Edge Cases'],
    toolSlugs: ['json_validator', 'text_analyzer'],
    addCount: 690,
    rating_avg: 4.90,
    rating_count: 16,
  },
];

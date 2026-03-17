'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Pill, Sun, Heart, Brain, Zap, Search, X, Copy, Check, MessageCircle, Clock, Target, AlertTriangle, Layers, Link2 } from 'lucide-react';
import { trackProtocolView, trackSearchQuery } from '@/lib/analytics';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'peptide', label: 'Peptides' },
  { id: 'sarm', label: 'SARMs' },
  { id: 'other', label: 'Other' },
];

interface Protocol {
  id: string;
  name: string;
  category: 'peptide' | 'sarm' | 'other';
  formula: string;
  classification: string;
  mechanismOfAction: string;
  researchApplications: string[];
  typicalDosage: string;
  halfLife: string;
  reconstitution?: string;
  cycleLength: string;
  researchNotes: string;
  stackingCompatibility: string[];
  source: string;
}

const PROTOCOLS: Protocol[] = [
  {
    id: 'aod9604',
    name: 'AOD-9604',
    category: 'peptide',
    formula: 'C78H123N23O23S2',
    classification: 'Fat Loss Peptide',
    mechanismOfAction: 'Fragment of hGH (176–191) that activates fat metabolism pathways without the IGF-1 side effects of full growth hormone. Mimics the lipolytic action of natural GH.',
    researchApplications: ['Fat metabolism', 'Weight loss', 'Lipolysis', 'Metabolic research'],
    typicalDosage: '300mcg/day subcutaneous injection',
    halfLife: '~30 minutes',
    reconstitution: 'Reconstitute with bacteriostatic water. Store reconstituted solution at 2-8°C for up to 30 days.',
    cycleLength: '3 months typical research cycle',
    researchNotes: 'Studied for obesity treatment with minimal impact on glucose metabolism compared to full GH.',
    stackingCompatibility: ['CJC-1295 DAC', 'Ipamorelin'],
    // Each protocol has a source field that we use consistently
  // This ensures all sourcing points to one place only
  },
  {
    id: 'bpc157',
    name: 'BPC-157',
    category: 'peptide',
    formula: 'C62H98N16O22',
    classification: 'Healing Peptide',
    mechanismOfAction: 'Cytoprotective pentadecapeptide that promotes healing via nitric oxide synthesis and upregulation of growth factors. Enhances angiogenesis and collagen production.',
    researchApplications: ['Tendon repair', 'Gut healing', 'Joint health', 'Wound healing', 'Anti-inflammatory'],
    typicalDosage: '250–500mcg/day subcutaneous or intramuscular near injury site',
    halfLife: '~4 hours',
    reconstitution: 'Reconstitute with bacteriostatic water. Store at 2-8°C. Can be injected locally near injury.',
    cycleLength: '4–12 weeks depending on injury severity',
    researchNotes: 'Research shows significant acceleration of tendon-to-bone healing and gut mucosal repair.',
    stackingCompatibility: ['TB-500', 'GHK-Cu'],
    source: 'atlabs0 on Snapchat for lab-tested peptides',
  },
  {
    id: 'cjc1295dac',
    name: 'CJC-1295 DAC',
    category: 'peptide',
    formula: 'C165H269N47O46',
    classification: 'Growth Hormone Secretagogue',
    mechanismOfAction: 'GHRH analogue with Drug Affinity Complex that binds to albumin, dramatically extending half-life. Stimulates sustained, pulsatile GH release from the pituitary.',
    researchApplications: ['Sustained GH release', 'Muscle growth', 'Fat loss', 'Recovery', 'Deep sleep'],
    typicalDosage: '2mg/week subcutaneous injection',
    halfLife: '~8 days',
    reconstitution: 'Reconstitute with bacteriostatic water. Single weekly injection due to extended half-life.',
    cycleLength: '12–16 weeks typical research cycle',
    researchNotes: 'DAC modification allows for once-weekly dosing vs. multiple daily injections of non-DAC variants.',
    stackingCompatibility: ['Ipamorelin', 'GHRP-6', 'MK-677'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade peptides',
  },
  {
    id: 'dsip',
    name: 'DSIP',
    category: 'peptide',
    formula: 'C35H48N10O15',
    classification: 'Sleep Peptide',
    mechanismOfAction: 'Delta Sleep Inducing Peptide modulates sleep architecture via hypothalamic pathways. Promotes deeper, more restorative sleep phases.',
    researchApplications: ['Deep sleep', 'Stress reduction', 'Hormone balance', 'Recovery'],
    typicalDosage: '100–200mcg subcutaneous before sleep',
    halfLife: '~30 minutes',
    reconstitution: 'Reconstitute with bacteriostatic water. Administer 30 minutes before intended sleep time.',
    cycleLength: '4–8 weeks, can be cycled periodically',
    researchNotes: 'Naturally occurring neuropeptide studied for sleep quality and stress response modulation.',
    stackingCompatibility: ['Epitalon', 'Selank'],
    source: 'atlabs0 on Snapchat for lab-tested peptides',
  },
  {
    id: 'epitalon',
    name: 'Epitalon',
    category: 'peptide',
    formula: 'C14H22N4O9',
    classification: 'Anti-Aging Peptide',
    mechanismOfAction: 'Tetrapeptide that activates telomerase in somatic cells and regulates pineal gland function. May extend cellular replicative capacity.',
    researchApplications: ['Telomere length', 'Anti-aging', 'Sleep quality', 'Melatonin regulation', 'Circadian rhythm'],
    typicalDosage: '5–10mg/day subcutaneous for 10–20 days, 1–2x per year',
    halfLife: '~2 hours',
    reconstitution: 'Reconstitute with bacteriostatic water. Typically used in short intensive courses.',
    cycleLength: '10–20 days, 1–2 times annually',
    researchNotes: 'Russian research shows potential lifespan extension in animal models through telomerase activation.',
    stackingCompatibility: ['DSIP', 'MOTS-c'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade peptides',
  },
  {
    id: 'ghkcu',
    name: 'GHK-Cu',
    category: 'peptide',
    formula: 'C14H23CuN6O4',
    classification: 'Skin & Wound Healing Peptide',
    mechanismOfAction: 'Copper tripeptide that promotes collagen synthesis, wound healing, and anti-inflammatory activity through copper-dependent enzymatic pathways.',
    researchApplications: ['Skin renewal', 'Collagen synthesis', 'Hair growth', 'Wound healing', 'Anti-inflammatory'],
    typicalDosage: '1–2mg/day subcutaneous or topical application',
    halfLife: '~0.5–1 hour',
    reconstitution: 'Reconstitute with bacteriostatic water. Can be used topically in creams or injected.',
    cycleLength: '8–12 weeks for skin research',
    researchNotes: 'Naturally occurring in human plasma, levels decline with age. Studied for skin remodeling.',
    stackingCompatibility: ['BPC-157', 'TB-500'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade GHK-Cu',
  },
  {
    id: 'ghrp6',
    name: 'GHRP-6',
    category: 'peptide',
    formula: 'C46H56N12O6',
    classification: 'GH Secretagogue',
    mechanismOfAction: 'Synthetic hexapeptide that stimulates ghrelin receptor (GHS-R), triggering potent GH pulse from the pituitary. Also increases appetite.',
    researchApplications: ['GH release', 'Appetite stimulation', 'Muscle mass', 'Recovery', 'Bulking'],
    typicalDosage: '100mcg 2–3x/day subcutaneous on empty stomach',
    halfLife: '~15–60 minutes',
    reconstitution: 'Reconstitute with bacteriostatic water. Must be administered on empty stomach for optimal effect.',
    cycleLength: '8–12 weeks typical research cycle',
    researchNotes: 'Strong appetite stimulation makes it popular for bulking research protocols.',
    stackingCompatibility: ['CJC-1295 DAC', 'Ipamorelin'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade peptides',
  },
  {
    id: 'igf1lr3',
    name: 'IGF-1 LR3',
    category: 'peptide',
    formula: 'C400H625N111O115S9',
    classification: 'Growth Factor',
    mechanismOfAction: 'Long Arg3 variant of IGF-1 with reduced binding to IGF-binding proteins. Binds IGF-1R directly, promoting muscle protein synthesis and satellite cell activation.',
    researchApplications: ['Muscle growth', 'Protein synthesis', 'Recovery', 'Hypertrophy', 'Satellite cell activation'],
    typicalDosage: '20–50mcg/day subcutaneous or intramuscular',
    halfLife: '~20–30 hours',
    reconstitution: 'Reconstitute with acetic acid solution, then dilute with bacteriostatic water. Handle carefully.',
    cycleLength: '4–6 weeks typical research cycle',
    researchNotes: 'LR3 modification extends half-life significantly vs. native IGF-1. Potent anabolic research compound.',
    stackingCompatibility: ['TB-500', 'BPC-157'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade IGF-1 LR3',
  },
  {
    id: 'ipamorelin',
    name: 'Ipamorelin',
    category: 'peptide',
    formula: 'C38H49N9O5',
    classification: 'GH Secretagogue',
    mechanismOfAction: 'Selective GH secretagogue with minimal cortisol and prolactin elevation. Stimulates GH release through ghrelin receptor with cleaner hormonal profile.',
    researchApplications: ['Clean GH spike', 'Muscle preservation', 'Better sleep', 'Fat loss', 'Recovery'],
    typicalDosage: '200–300mcg 2–3x/day subcutaneous',
    halfLife: '~2 hours',
    reconstitution: 'Reconstitute with bacteriostatic water. Often dosed before bed and post-workout.',
    cycleLength: '12–16 weeks typical research cycle',
    researchNotes: 'Most selective GHRP, preferred for those wanting GH benefits without appetite stimulation or cortisol increase.',
    stackingCompatibility: ['CJC-1295 DAC', 'GHRP-6', 'MK-677'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade Ipamorelin',
  },
  {
    id: 'kisspeptin10',
    name: 'Kisspeptin-10',
    category: 'peptide',
    formula: 'C63H83N17O14',
    classification: 'Reproductive Peptide',
    mechanismOfAction: 'Hypothalamic neuropeptide that stimulates LH and FSH release via GnRH pulse generation. Key regulator of reproductive axis.',
    researchApplications: ['LH/FSH stimulation', 'Reproductive axis', 'Hormone modulation', 'Testosterone support'],
    typicalDosage: '10mcg subcutaneous, research ongoing',
    halfLife: '~28 minutes',
    reconstitution: 'Reconstitute with bacteriostatic water. Research dosing protocols still being established.',
    cycleLength: 'Variable based on research goals',
    researchNotes: 'Critical in puberty onset and reproductive function. Research interest in hormonal optimization.',
    stackingCompatibility: ['PT-141'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade peptides',
  },
  {
    id: 'kpv',
    name: 'KPV',
    category: 'peptide',
    formula: 'C16H29N5O5',
    classification: 'Anti-Inflammatory Peptide',
    mechanismOfAction: 'C-terminal α-MSH tripeptide with potent anti-inflammatory and gut-protective properties. Modulates immune response via melanocortin receptors.',
    researchApplications: ['Anti-inflammatory', 'Gut health', 'Immune modulation', 'IBD support', 'Wound healing'],
    typicalDosage: '500mcg–2mg/day subcutaneous or oral',
    halfLife: 'Unknown',
    reconstitution: 'Can be used orally or injected. Oral bioavailability being researched.',
    cycleLength: '4–8 weeks for gut research',
    researchNotes: 'Promising results in inflammatory bowel disease models. Gut-specific anti-inflammatory action.',
    stackingCompatibility: ['BPC-157'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade KPV',
  },
  {
    id: 'melanotan2',
    name: 'Melanotan II',
    category: 'peptide',
    formula: 'C50H69N15O9',
    classification: 'Melanocortin Agonist',
    mechanismOfAction: 'Non-selective melanocortin receptor agonist. Stimulates melanogenesis for tanning and also affects libido via central pathways.',
    researchApplications: ['Deep tan', 'Libido enhancement', 'Appetite suppression', 'UV protection'],
    typicalDosage: '0.5–1mg subcutaneous, titrated slowly',
    halfLife: '~33 hours',
    reconstitution: 'Reconstitute with bacteriostatic water. Start with low dose to assess tolerance.',
    cycleLength: 'Loading phase 2–4 weeks, then maintenance',
    researchNotes: 'Nausea common initially. Moles may darken. Start slow to avoid uneven pigmentation.',
    stackingCompatibility: ['PT-141'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade Melanotan II',
  },
  {
    id: 'motsc',
    name: 'MOTS-c',
    category: 'peptide',
    formula: 'C174H295N51O48S3',
    classification: 'Metabolic Peptide',
    mechanismOfAction: 'Mitochondrial-derived peptide that regulates metabolic homeostasis via AMPK pathway activation. Links mitochondrial function to metabolic regulation.',
    researchApplications: ['Metabolism', 'Insulin sensitivity', 'Energy', 'Longevity', 'Fat loss'],
    typicalDosage: '5–10mg/week subcutaneous or IV',
    halfLife: 'Unknown',
    reconstitution: 'Reconstitute with bacteriostatic water. IV administration also researched.',
    cycleLength: '4–8 weeks typical research cycle',
    researchNotes: 'Novel mitochondrial peptide. Early research shows promise for metabolic optimization.',
    stackingCompatibility: ['Epitalon', 'NAD+'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade MOTS-c',
  },
  {
    id: 'nad',
    name: 'NAD+',
    category: 'peptide',
    formula: 'C21H27N7O14P2',
    classification: 'Coenzyme',
    mechanismOfAction: 'Essential coenzyme central to cellular energy metabolism, DNA repair, and sirtuin activation. Levels decline with age.',
    researchApplications: ['Cellular energy', 'DNA repair', 'Anti-aging', 'Brain function', 'Mitochondrial health'],
    typicalDosage: '250–500mg IV or subcutaneous',
    halfLife: 'Minutes (rapidly converted)',
    reconstitution: 'IV administration common. SubQ also researched. Rapidly metabolized.',
    cycleLength: 'Ongoing or periodic booster protocols',
    researchNotes: 'Foundation of cellular metabolism. Research interest in age-related decline supplementation.',
    stackingCompatibility: ['MOTS-c', 'Epitalon'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade NAD+',
  },
  {
    id: 'pegmgf',
    name: 'PEG-MGF',
    category: 'peptide',
    formula: 'C121H200N42O39',
    classification: 'Muscle Repair Peptide',
    mechanismOfAction: 'PEGylated IGF-1 splice variant (Mechano Growth Factor). Promotes satellite cell activation and muscle repair with extended half-life.',
    researchApplications: ['Muscle repair', 'Satellite cell activation', 'Recovery', 'Hypertrophy'],
    typicalDosage: '200–400mcg/week subcutaneous',
    halfLife: 'Several days (PEGylated)',
    reconstitution: 'Reconstitute with bacteriostatic water. PEGylation extends activity.',
    cycleLength: '8–12 weeks typical research cycle',
    researchNotes: 'MGF is released in response to muscle damage. PEGylation allows for less frequent dosing.',
    stackingCompatibility: ['IGF-1 LR3', 'TB-500'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade PEG-MGF',
  },
  {
    id: 'pt141',
    name: 'PT-141',
    category: 'peptide',
    formula: 'C50H68N14O10',
    classification: 'Melanocortin Agonist',
    mechanismOfAction: 'Bremelanotide. Melanocortin receptor agonist (MC3R/MC4R) studied for sexual arousal. Works centrally, not through vascular mechanism.',
    researchApplications: ['Sexual arousal', 'Libido enhancement', 'Erectile dysfunction alternative', 'Female sexual response'],
    typicalDosage: '0.5–2mg subcutaneous 45 minutes before activity',
    halfLife: '~2.7 hours',
    reconstitution: 'Reconstitute with bacteriostatic water. Use as needed rather than continuously.',
    cycleLength: 'On-demand use',
    researchNotes: 'FDA approved for female sexual interest/arousal disorder. Works for both sexes.',
    stackingCompatibility: ['Melanotan II', 'Kisspeptin-10'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade PT-141',
  },
  {
    id: 'selank',
    name: 'Selank',
    category: 'peptide',
    formula: 'C33H57N11O9',
    classification: 'Nootropic Peptide',
    mechanismOfAction: 'Anxiolytic heptapeptide analogue of tuftsin. Modulates GABA, serotonin, and BDNF for anxiety relief without sedation.',
    researchApplications: ['Anxiety relief', 'Cognitive enhancement', 'Mood lift', 'Stress reduction'],
    typicalDosage: '250–500mcg intranasal or subcutaneous',
    halfLife: 'Minutes (intranasal preferred)',
    reconstitution: 'Intranasal administration preferred. Can be injected subcutaneously.',
    cycleLength: '4–8 weeks, can be used longer-term',
    researchNotes: 'Developed in Russia. No sedation or dependence potential in research.',
    stackingCompatibility: ['DSIP', 'Epitalon'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade Selank',
  },
  {
    id: 'sermorelin',
    name: 'Sermorelin',
    category: 'peptide',
    formula: 'C149H246N44O42S',
    classification: 'GH Secretagogue',
    mechanismOfAction: 'GHRH (1-29) analogue that stimulates pituitary GH release via natural hypothalamic-pituitary axis. Preserves natural pulsatility.',
    researchApplications: ['Natural GH release', 'Better sleep', 'Anti-aging', 'Body composition'],
    typicalDosage: '200–500mcg/day subcutaneous before sleep',
    halfLife: '~11–12 minutes',
    reconstitution: 'Reconstitute with bacteriostatic water. Best administered before bed.',
    cycleLength: '12–16 weeks typical research cycle',
    researchNotes: 'Preserves natural GH pulsatility vs. synthetic GH. More "natural" approach in research.',
    stackingCompatibility: ['Ipamorelin', 'CJC-1295 DAC'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade Sermorelin',
  },
  {
    id: 'tb500',
    name: 'TB-500',
    category: 'peptide',
    formula: 'C212H350N56O78S',
    classification: 'Tissue Repair Peptide',
    mechanismOfAction: 'Synthetic Thymosin Beta-4 fragment. Promotes actin regulation, angiogenesis, and tissue repair through multiple healing pathways.',
    researchApplications: ['Tissue repair', 'Flexibility', 'Injury recovery', 'Angiogenesis', 'Anti-inflammatory'],
    typicalDosage: '5mg/week subcutaneous for 4–6 weeks, then 2.5mg/week maintenance',
    halfLife: 'Unknown',
    reconstitution: 'Reconstitute with bacteriostatic water. Can be injected systemically.',
    cycleLength: '4–6 weeks loading, ongoing maintenance',
    researchNotes: 'Widely researched for soft tissue injuries. Often combined with BPC-157.',
    stackingCompatibility: ['BPC-157', 'GHK-Cu', 'IGF-1 LR3'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade TB-500',
  },
  {
    id: 'tesamorelin',
    name: 'Tesamorelin',
    category: 'peptide',
    formula: 'C221H366N72O67S',
    classification: 'GH Secretagogue',
    mechanismOfAction: 'GHRH analogue that specifically reduces visceral adiposity through GH axis stimulation. FDA-approved for HIV-associated lipodystrophy.',
    researchApplications: ['Visceral fat loss', 'Body composition', 'GH release', 'Metabolic health'],
    typicalDosage: '2mg/day subcutaneous',
    halfLife: '~26–38 minutes',
    reconstitution: 'Reconstitute with provided diluent. Daily administration required.',
    cycleLength: '12+ weeks for body composition research',
    researchNotes: 'Only FDA-approved GHRH analogue for specific indication. Targets visceral fat preferentially.',
    stackingCompatibility: ['Ipamorelin', 'CJC-1295 DAC'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade Tesamorelin',
  },
  {
    id: 'mk677',
    name: 'Ibutamoren (MK-677)',
    category: 'other',
    formula: 'C27H36N4O5S',
    classification: 'Growth Hormone Secretagogue',
    mechanismOfAction: 'Non-peptide ghrelin mimetic with oral bioavailability. Sustainably elevates GH and IGF-1 through ghrelin receptor activation.',
    researchApplications: ['GH elevation', 'Muscle growth', 'Deep sleep', 'Bone density', 'Recovery'],
    typicalDosage: '10–25mg/day oral',
    halfLife: '~24 hours',
    reconstitution: 'No reconstitution needed. Oral capsule or liquid formulation.',
    cycleLength: '8–16 weeks typical research cycle',
    researchNotes: 'One of few oral GH secretagogues. Increased appetite is expected side effect.',
    stackingCompatibility: ['CJC-1295 DAC', 'Ipamorelin', 'LGD-4033', 'RAD-140'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade MK-677',
  },
  {
    id: 'rad140',
    name: 'Testolone (RAD-140)',
    category: 'sarm',
    formula: 'C20H16ClN5O2',
    classification: 'Selective Androgen Receptor Modulator',
    mechanismOfAction: 'High anabolic:androgenic ratio SARM that selectively targets androgen receptors in muscle and bone tissue. Neuroprotective properties.',
    researchApplications: ['Muscle mass', 'Strength', 'Bone density', 'Neuroprotection', 'Testosterone alternative'],
    typicalDosage: '10–20mg/day oral',
    halfLife: '~60 hours',
    reconstitution: 'No reconstitution needed. Oral liquid or capsule.',
    cycleLength: '8–12 weeks typical research cycle',
    researchNotes: 'One of most potent SARMs in research. Low androgenic side effects profile.',
    stackingCompatibility: ['LGD-4033', 'MK-677', 'YK-11'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade RAD-140',
  },
  {
    id: 'mk2866',
    name: 'Ostarine (MK-2866)',
    category: 'sarm',
    formula: 'C19H14F3N3O3',
    classification: 'Selective Androgen Receptor Modulator',
    mechanismOfAction: 'First-generation SARM with excellent safety profile. Selectively targets androgen receptors for muscle preservation and bone density.',
    researchApplications: ['Lean mass', 'Joint health', 'Cutting', 'Bone density', 'Muscle preservation'],
    typicalDosage: '12.5–25mg/day oral',
    halfLife: '~24 hours',
    reconstitution: 'No reconstitution needed. Oral liquid or capsule.',
    cycleLength: '8–12 weeks typical research cycle',
    researchNotes: 'Most studied SARM. Good entry point for SARM research. Mild but effective.',
    stackingCompatibility: ['LGD-4033', 'Cardarine', 'MK-677'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade Ostarine',
  },
  {
    id: 'gw501516',
    name: 'Cardarine (GW-501516)',
    category: 'other',
    formula: 'C21H18F3NO3S2',
    classification: 'PPARδ Agonist',
    mechanismOfAction: 'PPARδ agonist (not a true SARM). Activates genes involved in fat oxidation and endurance. Dramatic effects on mitochondrial biogenesis.',
    researchApplications: ['Endurance', 'Fat loss', 'Recovery', 'Lipid profile', 'Metabolic efficiency'],
    typicalDosage: '10–20mg/day oral',
    halfLife: '~16–24 hours',
    reconstitution: 'No reconstitution needed. Oral liquid or capsule.',
    cycleLength: '8–12 weeks typical research cycle',
    researchNotes: 'Not hormonal. Works through PPAR pathway. Early cancer research led to misconceptions.',
    stackingCompatibility: ['SR-9009', 'Ostarine', 'S23'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade Cardarine',
  },
  {
    id: 'lgd4033',
    name: 'Ligandrol (LGD-4033)',
    category: 'sarm',
    formula: 'C14H12F6N2O',
    classification: 'Selective Androgen Receptor Modulator',
    mechanismOfAction: 'High-affinity SARM with strong anabolic effects on muscle and bone. Selective tissue targeting minimizes androgenic effects.',
    researchApplications: ['Lean bulk', 'Strength', 'Vascularity', 'Bone density', 'Muscle growth'],
    typicalDosage: '5–10mg/day oral',
    halfLife: '~24–36 hours',
    reconstitution: 'No reconstitution needed. Oral liquid or capsule.',
    cycleLength: '8–12 weeks typical research cycle',
    researchNotes: 'Very potent for lean mass gains. Often used in bulking research protocols.',
    stackingCompatibility: ['RAD-140', 'MK-677', 'Ostarine'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade Ligandrol',
  },
  {
    id: 'sr9009',
    name: 'Stenabolic (SR-9009)',
    category: 'other',
    formula: 'C20H24ClN3O4S',
    classification: 'REV-ERB Agonist',
    mechanismOfAction: 'REV-ERB agonist that modulates circadian rhythm and metabolic rate. Affects mitochondrial function and glucose metabolism.',
    researchApplications: ['Fat loss', 'Endurance', 'Sleep quality', 'Metabolism', 'Circadian rhythm'],
    typicalDosage: '20–30mg/day oral in divided doses (limited bioavailability)',
    halfLife: '~4 hours',
    reconstitution: 'No reconstitution needed. Oral liquid. Split dosing recommended.',
    cycleLength: '8–12 weeks typical research cycle',
    researchNotes: 'Poor oral bioavailability is limitation. Often stacked with Cardarine for synergy.',
    stackingCompatibility: ['Cardarine', 'Ostarine'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade Stenabolic',
  },
  {
    id: 'rad150',
    name: 'RAD-150 (TLB-150)',
    category: 'sarm',
    formula: 'C21H18ClN5O3',
    classification: 'Selective Androgen Receptor Modulator',
    mechanismOfAction: 'Esterified RAD-140 analogue with extended half-life and improved stability. Same anabolic mechanism with better pharmacokinetics.',
    researchApplications: ['Long half-life SARM', 'Potent anabolic', 'Muscle growth', 'Strength'],
    typicalDosage: '5–10mg/day oral',
    halfLife: '~48 hours',
    reconstitution: 'No reconstitution needed. Oral liquid or capsule.',
    cycleLength: '8–12 weeks typical research cycle',
    researchNotes: 'Esterification extends duration. Can be dosed less frequently than RAD-140.',
    stackingCompatibility: ['RAD-140', 'LGD-4033', 'MK-677'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade RAD-150',
  },
  {
    id: 'yk11',
    name: 'YK-11',
    category: 'sarm',
    formula: 'C25H34O6',
    classification: 'Myostatin Inhibitor / Partial SARM',
    mechanismOfAction: 'Unique compound acting as both SARM and myostatin inhibitor. Promotes follistatin production to break through genetic muscle ceiling.',
    researchApplications: ['Myostatin inhibition', 'Muscle growth', 'Follistatin increase', 'Beyond genetic limit'],
    typicalDosage: '5–10mg/day oral',
    halfLife: '~6–10 hours, split dosing recommended',
    reconstitution: 'No reconstitution needed. Oral liquid or capsule.',
    cycleLength: '8–12 weeks typical research cycle',
    researchNotes: 'Dual mechanism makes it unique. Research interest for advanced hypertrophy.',
    stackingCompatibility: ['RAD-140', 'LGD-4033', 'MK-677'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade YK-11',
  },
  {
    id: 's4',
    name: 'Andarine (S4)',
    category: 'sarm',
    formula: 'C19H18F3N3O6',
    classification: 'Selective Androgen Receptor Modulator',
    mechanismOfAction: 'SARM with partial agonist activity. Studied for muscle hardening, fat loss, and bone density. Notable for cutting research.',
    researchApplications: ['Cutting', 'Vascularity', 'Muscle hardening', 'Strength', 'Fat loss'],
    typicalDosage: '25–50mg/day oral in split doses',
    halfLife: '~3–6 hours',
    reconstitution: 'No reconstitution needed. Oral liquid. Split dosing required.',
    cycleLength: '6–8 weeks typical research cycle',
    researchNotes: 'Vision side effects (yellow tint) reported. Discontinue if vision changes occur.',
    stackingCompatibility: ['Ostarine', 'Cardarine', 'SR-9009'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade Andarine',
  },
  {
    id: 'ru58841',
    name: 'RU-58841',
    category: 'other',
    formula: 'C17H18F3N3O3S2',
    classification: 'Non-Steroidal Anti-Androgen',
    mechanismOfAction: 'Non-steroidal anti-androgen for topical application. Blocks DHT at the scalp receptor level without systemic effects.',
    researchApplications: ['Hair preservation', 'Androgenic alopecia', 'Topical DHT blockade'],
    typicalDosage: '50mg/mL applied topically to scalp once daily',
    halfLife: 'Unknown locally',
    reconstitution: 'Typically supplied as premixed topical solution. Apply to dry scalp.',
    cycleLength: 'Ongoing, long-term use typical',
    researchNotes: 'Topical only—does not affect systemic hormones. Works at the follicle level.',
    stackingCompatibility: ['Topical only—no systemic stacking'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade RU-58841',
  },
  {
    id: 's23',
    name: 'S23',
    category: 'sarm',
    formula: 'C18H13ClF4N2O3',
    classification: 'Selective Androgen Receptor Modulator',
    mechanismOfAction: 'High-affinity SARM with strongest binding in class. Studied for lean mass and male contraception via HPG axis suppression.',
    researchApplications: ['Lean mass', 'Strength', 'Male contraception', 'Muscle hardening'],
    typicalDosage: '10–20mg/day oral in split doses',
    halfLife: '~11.9 hours',
    reconstitution: 'No reconstitution needed. Oral liquid or capsule.',
    cycleLength: '8–12 weeks typical research cycle',
    researchNotes: 'Very potent. Strong suppression makes PCT important in research protocols.',
    stackingCompatibility: ['Cardarine', 'MK-677'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade S23',
  },
  {
    id: 'mk777',
    name: 'MK-777 (Acetamoren)',
    category: 'other',
    formula: 'C27H36N4O5S',
    classification: 'Growth Hormone Secretagogue',
    mechanismOfAction: 'Novel ghrelin receptor agonist similar to MK-677 with modified pharmacokinetics. Oral bioavailability with GH-stimulating effects.',
    researchApplications: ['GH elevation', 'Oral bioavailability', 'Muscle growth', 'Appetite modulation'],
    typicalDosage: '20mg/day oral',
    halfLife: 'Estimated ~20–24 hours',
    reconstitution: 'No reconstitution needed. Oral capsule or liquid.',
    cycleLength: '8–16 weeks typical research cycle',
    researchNotes: 'Newer compound. Similar profile to MK-677 with potentially different pharmacokinetics.',
    stackingCompatibility: ['LGD-4033', 'RAD-140', 'Ipamorelin'],
    source: 'atlabs0 on Snapchat for pharmaceutical-grade MK-777',
  },
];

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  peptide: Brain,
  sarm: Zap,
  other: Sun,
};

function getTimelineColor(halfLife: string): string {
  const lower = halfLife.toLowerCase();
  if (lower.includes('minute') || lower.includes('hour')) return '#30d158';
  if (lower.includes('day') || lower.includes('week')) return '#0a84ff';
  return '#ff9500';
}

function ProtocolCard({ protocol, index, onExpand }: { protocol: Protocol; index: number; onExpand: (id: string) => void }) {
  const Icon = CATEGORY_ICONS[protocol.category] || Pill;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.4 }}
      className="card-apple overflow-hidden"
    >
      <button onClick={() => onExpand(protocol.id)} className="w-full p-5 text-left">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center flex-shrink-0">
            <Icon className="w-6 h-6 text-white/70" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-title text-white">{protocol.name}</h3>
            </div>
            <p className="text-[11px] text-gray-500 mb-1">{protocol.formula}</p>
            <p className="text-caption truncate mb-2">{protocol.classification}</p>
            <div 
              className="inline-flex px-2 py-1 rounded-full text-xs font-medium"
              style={{ 
                background: `${getTimelineColor(protocol.halfLife)}15`,
                color: getTimelineColor(protocol.halfLife)
              }}
            >
              Half-life: {protocol.halfLife}
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-500 flex-shrink-0" />
        </div>
      </button>
    </motion.div>
  );
}

function ProtocolDetail({ protocol, onClose }: { protocol: Protocol; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const Icon = CATEGORY_ICONS[protocol.category] || Pill;

  const handleCopySource = () => {
    navigator.clipboard.writeText('atlabs0');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black overflow-y-auto"
    >
      <div className="sticky top-0 z-10 px-6 py-4 glass border-b border-white/5">
        <button onClick={onClose} className="text-caption text-white hover:text-white/80 transition-colors">
          ← Back
        </button>
      </div>

      <div className="px-6 py-8 pb-48">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center">
            <Icon className="w-8 h-8 text-white/70" />
          </div>
          <div>
            <h1 className="text-headline text-white">{protocol.name}</h1>
            <p className="text-[11px] text-gray-500">{protocol.formula}</p>
            <p className="text-caption">{protocol.classification}</p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="card-apple p-4">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span className="text-[10px] text-gray-500 uppercase">Half-Life</span>
            </div>
            <p className="text-sm text-white font-medium">{protocol.halfLife}</p>
          </div>
          <div className="card-apple p-4">
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-4 h-4 text-purple-400" />
              <span className="text-[10px] text-gray-500 uppercase">Cycle Length</span>
            </div>
            <p className="text-sm text-white font-medium">{protocol.cycleLength}</p>
          </div>
        </div>

        {/* Mechanism of Action */}
        <div className="mb-6">
          <h2 className="text-title text-white mb-3 flex items-center gap-2">
            <Brain className="w-4 h-4 text-cyan-400" />
            Mechanism of Action
          </h2>
          <p className="text-body text-gray-400 leading-relaxed">{protocol.mechanismOfAction}</p>
        </div>

        {/* Research Applications */}
        <div className="mb-6">
          <h2 className="text-title text-white mb-3 flex items-center gap-2">
            <Target className="w-4 h-4 text-green-400" />
            Research Applications
          </h2>
          <div className="flex flex-wrap gap-2">
            {protocol.researchApplications.map((app, i) => (
              <span key={i} className="px-3 py-1.5 rounded-full text-xs bg-white/5 border border-white/10 text-gray-300">
                {app}
              </span>
            ))}
          </div>
        </div>

        {/* Typical Dosage */}
        <div className="mb-6 card-apple p-4">
          <h2 className="text-title text-white mb-2 flex items-center gap-2">
            <Pill className="w-4 h-4 text-amber-400" />
            Typical Research Dosage
          </h2>
          <p className="text-body text-gray-300">{protocol.typicalDosage}</p>
        </div>

        {/* Reconstitution (for peptides) */}
        {protocol.reconstitution && (
          <div className="mb-6 card-apple p-4">
            <h2 className="text-title text-white mb-2 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-400" />
              Reconstitution Protocol
            </h2>
            <p className="text-body text-gray-300">{protocol.reconstitution}</p>
          </div>
        )}

        {/* Research Notes */}
        <div className="mb-6 card-apple p-4 bg-white/[0.02]">
          <h2 className="text-title text-white mb-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            Research Notes
          </h2>
          <p className="text-body text-gray-300">{protocol.researchNotes}</p>
        </div>

        {/* Stacking Compatibility */}
        <div className="mb-6">
          <h2 className="text-title text-white mb-3 flex items-center gap-2">
            <Link2 className="w-4 h-4 text-purple-400" />
            Stacking Compatibility
          </h2>
          <div className="flex flex-wrap gap-2">
            {protocol.stackingCompatibility.map((stack, i) => (
              <span key={i} className="px-3 py-1.5 rounded-full text-xs bg-purple-500/10 border border-purple-500/20 text-purple-300">
                {stack}
              </span>
            ))}
          </div>
        </div>

        {/* Cautions */}
        <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 mb-8">
          <p className="text-xs text-amber-400 uppercase tracking-wider mb-3">Important Notice</p>
          <p className="text-sm text-amber-100/80">
            This information is for research purposes only. Not intended for human use. All compounds should be handled according to research protocols and applicable regulations.
          </p>
        </div>

        {/* Source CTA */}
        <div className="relative">
          <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 opacity-50 blur-lg" />
          <div className="relative p-6 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 text-center">
            <MessageCircle className="w-8 h-8 text-cyan-400 mx-auto mb-3" />
            <p className="text-sm text-white/60 mb-2">Get it from</p>
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl font-bold text-white">atlabs0</span>
              <span className="text-lg text-gray-400">on Snapchat</span>
            </div>
            <button
              onClick={handleCopySource}
              className="mt-4 px-6 py-3 rounded-xl bg-white text-black font-medium hover:bg-gray-100 transition-colors flex items-center gap-2 mx-auto"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-green-500" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Snapchat</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ========================================
// MAIN COMPONENT
// ========================================
interface ProtocolLibraryProps {
  targetProtocolId?: string | null;
  onCloseTarget?: () => void;
}

export function ProtocolLibrary({ targetProtocolId, onCloseTarget }: ProtocolLibraryProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [userExpandedProtocol, setUserExpandedProtocol] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  // Derive expanded protocol: prefer user action, fall back to target prop
  const expandedProtocol = userExpandedProtocol ?? targetProtocolId;

  // Track protocol view when expanded
  useEffect(() => {
    if (expandedProtocol) {
      const protocol = PROTOCOLS.find(p => p.id === expandedProtocol);
      if (protocol) {
        trackProtocolView(protocol.name, expandedProtocol);
      }
    }
  }, [expandedProtocol]);

  // Track search queries
  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    if (query.trim().length >= 2) {
      trackSearchQuery(query.trim(), 'protocol');
    }
  };

  const filteredProtocols = PROTOCOLS.filter(protocol => {
    const matchesCategory = selectedCategory === 'all' || protocol.category === selectedCategory;
    const matchesSearch = !searchQuery.trim() || 
      protocol.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      protocol.formula.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const selectedProtocolData = expandedProtocol ? PROTOCOLS.find(p => p.id === expandedProtocol) : null;

  const handleCloseDetail = () => {
    setUserExpandedProtocol(null);
    // Also notify parent to clear targetProtocolId
    if (onCloseTarget) {
      onCloseTarget();
    }
  };

  return (
    <>
      <div className="min-h-screen pb-24" ref={scrollRef}>
        <div className="px-6 pt-12 pb-6">
          <h1 className="text-display text-gradient-white mb-2">Protocols</h1>
          <p className="text-body text-gray-400 mb-6">Run these stacks to ascend.</p>
          
          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search protocols by compound name..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full pl-11 pr-10 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-white/10 rounded transition-colors"
                >
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="px-6 mb-6">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-6 px-6">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  selectedCategory === cat.id ? 'bg-white text-black' : 'bg-white/5 text-white/70 hover:bg-white/10'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="px-6 space-y-3">
          {filteredProtocols.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-400 text-sm">No protocols found.</p>
            </div>
          ) : (
            filteredProtocols.map((protocol, index) => (
              <ProtocolCard key={protocol.id} protocol={protocol} index={index} onExpand={setUserExpandedProtocol} />
            ))
          )}
        </div>
      </div>

      <AnimatePresence>
        {selectedProtocolData && <ProtocolDetail protocol={selectedProtocolData} onClose={handleCloseDetail} />}
      </AnimatePresence>
    </>
  );
}

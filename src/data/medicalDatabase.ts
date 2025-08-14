export interface AnalysisResult {
  compound: string;
  riskScore: number;
  harmfulChemicals: string[];
  expectedDiseases: string[];
  description: string;
  category: string;
  commonNames: string[];
  interactions?: string[];
}

// Comprehensive medical compound database
export const medicalDatabase: Record<string, AnalysisResult> = {
  // OTC Pain Relievers & Anti-inflammatories
  'aspirin': {
    compound: 'Aspirin (Acetylsalicylic Acid)',
    riskScore: 3,
    harmfulChemicals: ['Salicylates', 'Acetylsalicylic acid metabolites'],
    expectedDiseases: ['Gastric ulcers', 'Bleeding disorders', 'Reye syndrome (in children)', 'Tinnitus'],
    description: 'Common pain reliever and blood thinner with moderate risks when used appropriately.',
    category: 'OTC Analgesic',
    commonNames: ['aspirin', 'acetylsalicylic acid', 'asa', 'bayer', 'bufferin'],
    interactions: ['Warfarin', 'Methotrexate', 'Alcohol']
  },
  'acetaminophen': {
    compound: 'Acetaminophen (Paracetamol)',
    riskScore: 2,
    harmfulChemicals: ['N-acetyl-p-benzoquinone imine (NAPQI)', 'Paracetamol metabolites'],
    expectedDiseases: ['Liver damage', 'Acute liver failure (overdose)', 'Kidney damage (chronic use)'],
    description: 'Generally safe pain reliever with hepatotoxic potential in high doses.',
    category: 'OTC Analgesic',
    commonNames: ['acetaminophen', 'paracetamol', 'tylenol', 'apap'],
    interactions: ['Alcohol', 'Warfarin', 'Isoniazid']
  },
  'ibuprofen': {
    compound: 'Ibuprofen',
    riskScore: 4,
    harmfulChemicals: ['NSAID metabolites', 'Propionic acid derivatives'],
    expectedDiseases: ['Kidney damage', 'Cardiovascular events', 'Gastric bleeding', 'Hypertension'],
    description: 'Effective anti-inflammatory with cardiovascular and renal risks.',
    category: 'OTC NSAID',
    commonNames: ['ibuprofen', 'advil', 'motrin', 'nuprin'],
    interactions: ['ACE inhibitors', 'Lithium', 'Warfarin']
  },
  'naproxen': {
    compound: 'Naproxen',
    riskScore: 5,
    harmfulChemicals: ['Propionic acid derivatives', 'NSAID metabolites'],
    expectedDiseases: ['Cardiovascular events', 'GI bleeding', 'Kidney dysfunction', 'Fluid retention'],
    description: 'Long-acting NSAID with higher cardiovascular risk profile.',
    category: 'OTC/Prescription NSAID',
    commonNames: ['naproxen', 'aleve', 'naprosyn', 'anaprox'],
    interactions: ['Blood thinners', 'ACE inhibitors', 'Diuretics']
  },

  // Prescription Pain Medications
  'morphine': {
    compound: 'Morphine',
    riskScore: 9,
    harmfulChemicals: ['Opioid alkaloids', 'Morphine-6-glucuronide'],
    expectedDiseases: ['Respiratory depression', 'Addiction', 'Constipation', 'Tolerance', 'Overdose'],
    description: 'Powerful opioid with high addiction and overdose potential.',
    category: 'Controlled Substance',
    commonNames: ['morphine', 'ms contin', 'kadian', 'avinza'],
    interactions: ['CNS depressants', 'MAOIs', 'Alcohol']
  },
  'oxycodone': {
    compound: 'Oxycodone',
    riskScore: 8,
    harmfulChemicals: ['Opioid alkaloids', 'Noroxycodone'],
    expectedDiseases: ['Addiction', 'Respiratory depression', 'Constipation', 'Physical dependence'],
    description: 'Semi-synthetic opioid with high abuse potential.',
    category: 'Controlled Substance',
    commonNames: ['oxycodone', 'oxycontin', 'percocet', 'roxicodone'],
    interactions: ['Benzodiazepines', 'Alcohol', 'CYP3A4 inhibitors']
  },
  'fentanyl': {
    compound: 'Fentanyl',
    riskScore: 10,
    harmfulChemicals: ['Synthetic opioid compounds', 'Fentanyl metabolites'],
    expectedDiseases: ['Respiratory depression', 'Overdose death', 'Severe addiction', 'Withdrawal syndrome'],
    description: 'Extremely potent synthetic opioid with highest overdose risk.',
    category: 'Controlled Substance',
    commonNames: ['fentanyl', 'duragesic', 'sublimaze', 'actiq'],
    interactions: ['All CNS depressants', 'CYP3A4 inhibitors', 'MAOIs']
  },

  // Blood Thinners & Cardiovascular
  'warfarin': {
    compound: 'Warfarin',
    riskScore: 8,
    harmfulChemicals: ['Coumarin derivatives', 'Warfarin metabolites'],
    expectedDiseases: ['Bleeding complications', 'Hemorrhagic stroke', 'Internal bleeding', 'Skin necrosis'],
    description: 'High-risk anticoagulant requiring careful monitoring.',
    category: 'Anticoagulant',
    commonNames: ['warfarin', 'coumadin', 'jantoven'],
    interactions: ['NSAIDs', 'Antibiotics', 'Vitamin K', 'Alcohol']
  },
  'rivaroxaban': {
    compound: 'Rivaroxaban',
    riskScore: 7,
    harmfulChemicals: ['Factor Xa inhibitor compounds'],
    expectedDiseases: ['Major bleeding', 'Intracranial hemorrhage', 'GI bleeding'],
    description: 'Direct oral anticoagulant with bleeding risks.',
    category: 'Anticoagulant',
    commonNames: ['rivaroxaban', 'xarelto'],
    interactions: ['Antiplatelet agents', 'Other anticoagulants', 'Strong CYP3A4 inhibitors']
  },

  // Psychiatric Medications
  'sertraline': {
    compound: 'Sertraline',
    riskScore: 4,
    harmfulChemicals: ['SSRI metabolites', 'Desmethylsertraline'],
    expectedDiseases: ['Serotonin syndrome', 'Withdrawal syndrome', 'Sexual dysfunction', 'Weight changes'],
    description: 'SSRI antidepressant with generally manageable side effect profile.',
    category: 'Antidepressant',
    commonNames: ['sertraline', 'zoloft'],
    interactions: ['MAOIs', 'NSAIDs', 'Blood thinners', 'Other serotonergic drugs']
  },
  'fluoxetine': {
    compound: 'Fluoxetine',
    riskScore: 4,
    harmfulChemicals: ['SSRI compounds', 'Norfluoxetine'],
    expectedDiseases: ['Serotonin syndrome', 'Activation syndrome', 'Sexual side effects', 'Insomnia'],
    description: 'Long-acting SSRI with potential for drug interactions.',
    category: 'Antidepressant',
    commonNames: ['fluoxetine', 'prozac', 'sarafem'],
    interactions: ['MAOIs', 'Tricyclic antidepressants', 'Antipsychotics']
  },
  'alprazolam': {
    compound: 'Alprazolam',
    riskScore: 7,
    harmfulChemicals: ['Benzodiazepine compounds', 'Alpha-hydroxyalprazolam'],
    expectedDiseases: ['Physical dependence', 'Cognitive impairment', 'Falls risk', 'Withdrawal seizures'],
    description: 'Short-acting benzodiazepine with high dependency potential.',
    category: 'Controlled Substance',
    commonNames: ['alprazolam', 'xanax', 'niravam'],
    interactions: ['Alcohol', 'Opioids', 'CYP3A4 inhibitors']
  },

  // Diabetes Medications
  'metformin': {
    compound: 'Metformin',
    riskScore: 2,
    harmfulChemicals: ['Biguanide compounds'],
    expectedDiseases: ['Lactic acidosis (rare)', 'GI upset', 'Vitamin B12 deficiency'],
    description: 'First-line diabetes medication with excellent safety profile.',
    category: 'Antidiabetic',
    commonNames: ['metformin', 'glucophage', 'fortamet'],
    interactions: ['Contrast dyes', 'Alcohol', 'Cimetidine']
  },
  'insulin': {
    compound: 'Insulin',
    riskScore: 6,
    harmfulChemicals: ['Synthetic insulin analogs', 'Preservatives'],
    expectedDiseases: ['Hypoglycemia', 'Weight gain', 'Injection site reactions', 'Lipodystrophy'],
    description: 'Essential hormone replacement with hypoglycemic risks.',
    category: 'Hormone',
    commonNames: ['insulin', 'humalog', 'lantus', 'novolog'],
    interactions: ['Beta-blockers', 'ACE inhibitors', 'Alcohol']
  },

  // Antibiotics
  'amoxicillin': {
    compound: 'Amoxicillin',
    riskScore: 2,
    harmfulChemicals: ['Beta-lactam compounds', 'Penicillin derivatives'],
    expectedDiseases: ['Allergic reactions', 'C. diff infection', 'Antibiotic resistance', 'GI upset'],
    description: 'Common antibiotic with generally good safety profile.',
    category: 'Antibiotic',
    commonNames: ['amoxicillin', 'amoxil', 'trimox'],
    interactions: ['Methotrexate', 'Oral contraceptives', 'Probenecid']
  },
  'ciprofloxacin': {
    compound: 'Ciprofloxacin',
    riskScore: 5,
    harmfulChemicals: ['Fluoroquinolone compounds'],
    expectedDiseases: ['Tendon rupture', 'Peripheral neuropathy', 'CNS effects', 'C. diff infection'],
    description: 'Fluoroquinolone antibiotic with black box warnings.',
    category: 'Antibiotic',
    commonNames: ['ciprofloxacin', 'cipro', 'ciloxan'],
    interactions: ['Antacids', 'Iron supplements', 'Caffeine', 'NSAIDs']
  },

  // Chemotherapy
  'doxorubicin': {
    compound: 'Doxorubicin',
    riskScore: 9,
    harmfulChemicals: ['Anthracycline compounds', 'Doxorubicin metabolites'],
    expectedDiseases: ['Cardiotoxicity', 'Secondary cancers', 'Severe immunosuppression', 'Organ failure'],
    description: 'Potent chemotherapy agent with severe long-term risks.',
    category: 'Chemotherapy',
    commonNames: ['doxorubicin', 'adriamycin'],
    interactions: ['All live vaccines', 'Cardiotoxic drugs', 'Hepatotoxic drugs']
  },
  'cyclophosphamide': {
    compound: 'Cyclophosphamide',
    riskScore: 8,
    harmfulChemicals: ['Alkylating agent metabolites', 'Acrolein'],
    expectedDiseases: ['Hemorrhagic cystitis', 'Secondary malignancies', 'Infertility', 'Severe immunosuppression'],
    description: 'Alkylating chemotherapy agent with multiple severe toxicities.',
    category: 'Chemotherapy',
    commonNames: ['cyclophosphamide', 'cytoxan', 'neosar'],
    interactions: ['Live vaccines', 'Allopurinol', 'Other immunosuppressants']
  },

  // Supplements & Vitamins
  'vitamin_d': {
    compound: 'Vitamin D3 (Cholecalciferol)',
    riskScore: 1,
    harmfulChemicals: ['Excess vitamin D metabolites'],
    expectedDiseases: ['Hypercalcemia (overdose)', 'Kidney stones', 'Calcification'],
    description: 'Essential vitamin supplement with minimal risks at appropriate doses.',
    category: 'Supplement',
    commonNames: ['vitamin d', 'vitamin d3', 'cholecalciferol', 'calcitriol'],
    interactions: ['Thiazide diuretics', 'Calcium supplements']
  },
  'st_johns_wort': {
    compound: 'St. John\'s Wort',
    riskScore: 4,
    harmfulChemicals: ['Hyperforin', 'Hypericin'],
    expectedDiseases: ['Drug interactions', 'Photosensitivity', 'Serotonin syndrome'],
    description: 'Herbal supplement with significant drug interaction potential.',
    category: 'Herbal Supplement',
    commonNames: ['st johns wort', 'hypericum', 'hypericum perforatum'],
    interactions: ['SSRIs', 'Birth control pills', 'Immunosuppressants', 'Blood thinners']
  },

  // Additional common medications
  'prednisone': {
    compound: 'Prednisone',
    riskScore: 6,
    harmfulChemicals: ['Corticosteroid metabolites', 'Prednisolone'],
    expectedDiseases: ['Osteoporosis', 'Diabetes', 'Immunosuppression', 'Adrenal suppression', 'Weight gain'],
    description: 'Corticosteroid with multiple systemic effects and withdrawal risks.',
    category: 'Corticosteroid',
    commonNames: ['prednisone', 'deltasone', 'prednisolone'],
    interactions: ['Live vaccines', 'NSAIDs', 'Diabetes medications']
  },
  'lisinopril': {
    compound: 'Lisinopril',
    riskScore: 3,
    harmfulChemicals: ['ACE inhibitor metabolites'],
    expectedDiseases: ['Hyperkalemia', 'Angioedema', 'Kidney dysfunction', 'Persistent cough'],
    description: 'ACE inhibitor for blood pressure with generally good tolerability.',
    category: 'Antihypertensive',
    commonNames: ['lisinopril', 'prinivil', 'zestril'],
    interactions: ['Potassium supplements', 'NSAIDs', 'Lithium']
  },
  'simvastatin': {
    compound: 'Simvastatin',
    riskScore: 3,
    harmfulChemicals: ['HMG-CoA reductase inhibitor metabolites'],
    expectedDiseases: ['Myopathy', 'Rhabdomyolysis', 'Liver enzyme elevation', 'Diabetes risk'],
    description: 'Statin medication for cholesterol with muscle-related risks.',
    category: 'Statin',
    commonNames: ['simvastatin', 'zocor'],
    interactions: ['Grapefruit juice', 'Strong CYP3A4 inhibitors', 'Fibrates']
  }
};

// Create searchable index with all possible names
export const createSearchIndex = (): Record<string, string> => {
  const searchIndex: Record<string, string> = {};
  
  Object.entries(medicalDatabase).forEach(([key, data]) => {
    // Add primary key
    searchIndex[key] = key;
    
    // Add all common names
    data.commonNames.forEach(name => {
      searchIndex[name.toLowerCase()] = key;
    });
    
    // Add compound name words
    const compoundWords = data.compound.toLowerCase().split(/[\s\(\)\/\-,]+/);
    compoundWords.forEach(word => {
      if (word.length > 2) {
        searchIndex[word] = key;
      }
    });
  });
  
  return searchIndex;
};

export const searchIndex = createSearchIndex();
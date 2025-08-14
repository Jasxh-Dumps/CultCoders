import { useState, useMemo } from 'react';
import { medicalDatabase, searchIndex, type AnalysisResult } from '@/data/medicalDatabase';
import { analyzeCompoundViaHF } from '@/lib/hfClient';

// Fuzzy search function
const fuzzySearch = (query: string, target: string): number => {
  if (query === target) return 1;
  if (query.length === 0) return 0;
  if (target.length === 0) return 0;

  const queryLower = query.toLowerCase();
  const targetLower = target.toLowerCase();

  // Exact match
  if (queryLower === targetLower) return 1;
  
  // Starts with match
  if (targetLower.startsWith(queryLower)) return 0.9;
  
  // Contains match
  if (targetLower.includes(queryLower)) return 0.8;
  
  // Levenshtein distance for fuzzy matching
  const matrix = [];
  const queryLen = queryLower.length;
  const targetLen = targetLower.length;

  for (let i = 0; i <= targetLen; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= queryLen; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= targetLen; i++) {
    for (let j = 1; j <= queryLen; j++) {
      if (targetLower.charAt(i - 1) === queryLower.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  const distance = matrix[targetLen][queryLen];
  const maxLen = Math.max(queryLen, targetLen);
  const similarity = 1 - distance / maxLen;
  
  return similarity > 0.6 ? similarity : 0;
};

export const useCompoundSearch = () => {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const suggestions = useMemo(() => {
    if (!query || query.length < 2) return [];

    const results: Array<{ key: string; data: AnalysisResult; score: number }> = [];

    // Search through all possible names
    Object.entries(searchIndex).forEach(([searchTerm, compoundKey]) => {
      const score = fuzzySearch(query, searchTerm);
      if (score > 0.5) {
        const existing = results.find(r => r.key === compoundKey);
        if (!existing || existing.score < score) {
          const data = medicalDatabase[compoundKey];
          if (existing) {
            existing.score = score;
          } else {
            results.push({ key: compoundKey, data, score });
          }
        }
      }
    });

    // Sort by score (highest first) and limit to top 8
    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map(r => ({ ...r.data, searchKey: r.key }));
  }, [query]);

  const searchCompound = async (searchQuery: string): Promise<AnalysisResult> => {
    setIsLoading(true);
    const queryLower = searchQuery.toLowerCase().trim();
    try {
      // Prefer HF dynamic analysis
      const hf = await analyzeCompoundViaHF(searchQuery);
      const result: AnalysisResult = {
        compound: hf.compound,
        riskScore: hf.riskScore,
        harmfulChemicals: hf.harmfulChemicals,
        expectedDiseases: hf.expectedDiseases,
        description: hf.description,
        category: hf.category,
        commonNames: hf.commonNames,
        interactions: hf.interactions
      };
      setIsLoading(false);
      return result;
    } catch {
      // Fallback to local database
      return await new Promise((resolve) => {
        setTimeout(() => {
          // Direct lookup first
          let compoundKey = searchIndex[queryLower];
          // If not found, try fuzzy search
          if (!compoundKey) {
            let bestMatch = '';
            let bestScore = 0;
            Object.entries(searchIndex).forEach(([searchTerm, key]) => {
              const score = fuzzySearch(queryLower, searchTerm);
              if (score > bestScore && score > 0.7) {
                bestScore = score;
                bestMatch = key;
              }
            });
            compoundKey = bestMatch;
          }
          const result = compoundKey ? medicalDatabase[compoundKey] : {
            compound: searchQuery,
            riskScore: 5,
            harmfulChemicals: ['Unknown compounds - analysis not available'],
            expectedDiseases: ['Consult healthcare provider for unknown substances'],
            description: 'Compound not found in database. Please consult a healthcare professional for accurate information.',
            category: 'Unknown',
            commonNames: [searchQuery.toLowerCase()]
          } as AnalysisResult;
          setIsLoading(false);
          resolve(result);
        }, 500);
      });
    }
  };

  const getPopularCompounds = (): AnalysisResult[] => {
    const popularKeys = ['aspirin', 'acetaminophen', 'ibuprofen', 'metformin', 'lisinopril', 'simvastatin'];
    return popularKeys.map(key => medicalDatabase[key]).filter(Boolean);
  };

  return {
    query,
    setQuery,
    suggestions,
    isLoading,
    searchCompound,
    getPopularCompounds
  };
};
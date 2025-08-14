export interface HFAnalysisRequest {
  compound: string;
}

export interface HFAnalysisResponse {
  compound: string;
  riskScore: number;
  harmfulChemicals: string[];
  expectedDiseases: string[];
  description: string;
  category: string;
  commonNames: string[];
  interactions?: string[];
}

export async function analyzeCompoundViaHF(compound: string, signal?: AbortSignal): Promise<HFAnalysisResponse> {
  const base = (typeof import.meta !== 'undefined' && (import.meta as any).env && (import.meta as any).env.VITE_API_BASE) || '';
  const url = `${base || ''}/api/analyze`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ compound } satisfies HFAnalysisRequest),
    signal
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(text || 'Failed to analyze compound');
  }

  return response.json();
}



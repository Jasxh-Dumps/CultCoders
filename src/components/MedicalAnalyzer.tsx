import { useState, useRef, useEffect } from 'react';
import { Search, AlertTriangle, Shield, Activity, TrendingUp, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useCompoundSearch } from '@/hooks/useCompoundSearch';
import type { AnalysisResult } from '@/data/medicalDatabase';

const MedicalAnalyzer = () => {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  
  const { query, setQuery, suggestions, isLoading, searchCompound, getPopularCompounds } = useCompoundSearch();

  useEffect(() => {
    const stored = localStorage.getItem('recentSearches');
    if (stored) {
      setRecentSearches(JSON.parse(stored));
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node) &&
          inputRef.current && !inputRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAnalyze = async (searchQuery?: string) => {
    const queryToSearch = searchQuery || query;
    if (!queryToSearch.trim()) return;
    
    setShowSuggestions(false);
    const result = await searchCompound(queryToSearch);
    setAnalysis(result);
    
    // Update recent searches
    const newRecentSearches = [queryToSearch, ...recentSearches.filter(s => s !== queryToSearch)].slice(0, 5);
    setRecentSearches(newRecentSearches);
    localStorage.setItem('recentSearches', JSON.stringify(newRecentSearches));
    
    if (!searchQuery) {
      setQuery('');
    }
  };

  const handleInputChange = (value: string) => {
    setQuery(value);
    setShowSuggestions(value.length >= 2);
  };

  const handleSuggestionClick = (compound: string) => {
    setQuery(compound);
    handleAnalyze(compound);
  };

  const getRiskColor = (score: number) => {
    if (score <= 3) return 'risk-indicator-low';
    if (score <= 6) return 'risk-indicator-medium';
    return 'risk-indicator-high';
  };

  const getRiskLabel = (score: number) => {
    if (score <= 3) return 'Low Risk';
    if (score <= 6) return 'Moderate Risk';
    return 'High Risk';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-muted via-background to-primary-light p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4 pt-12">
          <div className="flex justify-center mb-6">
            <div className="apple-card p-4">
              <Activity className="h-12 w-12 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl font-semibold text-foreground tracking-tight">
            Medical Compound Analyzer
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Analyze medical compounds to understand potential risks, harmful chemicals, and health implications.
          </p>
        </div>

        {/* Search Interface */}
        <Card className="apple-card-hover max-w-2xl mx-auto">
          <CardContent className="p-8">
            <div className="space-y-6">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5" />
                <Input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => handleInputChange(e.target.value)}
                  placeholder="Enter medical compound or ingredient name..."
                  className="pl-12 h-14 text-lg bg-muted/30 border-border/50 focus:bg-background transition-all duration-300"
                  onKeyPress={(e) => e.key === 'Enter' && handleAnalyze()}
                  onFocus={() => setShowSuggestions(query.length >= 2)}
                />
                
                {/* Search Suggestions Dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                  <div 
                    ref={suggestionsRef}
                    className="absolute top-full left-0 right-0 mt-2 bg-background border border-border rounded-lg shadow-lg z-50 max-h-64 overflow-y-auto"
                  >
                    {suggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => handleSuggestionClick(suggestion.compound)}
                        className="w-full px-4 py-3 text-left hover:bg-muted/50 transition-colors border-b border-border/30 last:border-b-0 flex items-center gap-3"
                      >
                        <div className={`w-3 h-3 rounded-full ${getRiskColor(suggestion.riskScore)}`} />
                        <div className="flex-1">
                          <div className="font-medium text-foreground">{suggestion.compound}</div>
                          <div className="text-sm text-muted-foreground">{suggestion.category}</div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          Risk: {suggestion.riskScore}/10
                        </Badge>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              <Button
                onClick={() => handleAnalyze()}
                disabled={!query.trim() || isLoading}
                className="w-full h-12 text-base font-medium bg-primary hover:bg-primary/90 transition-all duration-300"
              >
                {isLoading ? 'Analyzing...' : 'Analyze Compound'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Quick Access Sections */}
        {!analysis && (
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Popular Compounds */}
            <Card className="apple-card">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Popular Compounds
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {getPopularCompounds().slice(0, 6).map((compound, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(compound.compound)}
                      className="w-full p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors text-left flex items-center gap-3"
                    >
                      <div className={`w-2 h-2 rounded-full ${getRiskColor(compound.riskScore)}`} />
                      <span className="font-medium flex-1">{compound.compound}</span>
                      <Badge variant="outline" className="text-xs">
                        {compound.riskScore}/10
                      </Badge>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <Card className="apple-card">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-primary" />
                    Recent Searches
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {recentSearches.map((search, index) => (
                      <button
                        key={index}
                        onClick={() => handleSuggestionClick(search)}
                        className="w-full p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors text-left"
                      >
                        <span className="font-medium">{search}</span>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Analysis Results */}
        {analysis && (
          <div className="space-y-6 animate-in fade-in duration-500">
            {/* Risk Score */}
            <Card className="apple-card">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3">
                  <Shield className="h-6 w-6 text-primary" />
                  Risk Assessment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center space-y-4">
                  <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full text-3xl font-bold ${getRiskColor(analysis.riskScore)}`}>
                    {analysis.riskScore}/10
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold">{analysis.compound}</h3>
                    <div className="flex items-center justify-center gap-2 mt-2">
                      <Badge variant="outline">
                        {getRiskLabel(analysis.riskScore)}
                      </Badge>
                      {'category' in analysis && (
                        <Badge variant="secondary">
                          {analysis.category}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <p className="text-muted-foreground max-w-lg mx-auto">
                    {analysis.description}
                  </p>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Risk Level</span>
                    <span>{analysis.riskScore}/10</span>
                  </div>
                  <div className="risk-meter">
                    <div 
                      className={`h-full transition-all duration-700 ${getRiskColor(analysis.riskScore)}`}
                      style={{ width: `${(analysis.riskScore / 10) * 100}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Drug Interactions (if available) */}
            {'interactions' in analysis && analysis.interactions && analysis.interactions.length > 0 && (
              <Card className="apple-card">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-3">
                    <AlertTriangle className="h-6 w-6 text-warning" />
                    Drug Interactions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3">
                    {analysis.interactions.map((interaction, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 p-4 rounded-lg bg-warning/10 border border-warning/20"
                      >
                        <div className="w-2 h-2 rounded-full bg-warning" />
                        <span className="font-medium">{interaction}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Harmful Chemicals */}
            <Card className="apple-card">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3">
                  <AlertTriangle className="h-6 w-6 text-warning" />
                  Harmful Chemicals
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {analysis.harmfulChemicals.map((chemical, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-4 rounded-lg bg-muted/30 border border-border/50"
                    >
                      <div className="w-2 h-2 rounded-full bg-warning" />
                      <span className="font-medium">{chemical}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Expected Diseases */}
            <Card className="apple-card">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3">
                  <Activity className="h-6 w-6 text-destructive" />
                  Potential Health Risks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {analysis.expectedDiseases.map((disease, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-4 rounded-lg bg-destructive/5 border border-destructive/20"
                    >
                      <div className="w-2 h-2 rounded-full bg-destructive" />
                      <span className="font-medium">{disease}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Disclaimer */}
        <Card className="apple-card bg-muted/30">
          <CardContent className="p-6 text-center">
            <p className="text-sm text-muted-foreground">
              <strong>Medical Disclaimer:</strong> This tool is for educational purposes only. 
              Always consult with qualified healthcare professionals before making any medical decisions.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MedicalAnalyzer;
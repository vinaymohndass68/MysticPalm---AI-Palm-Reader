
export interface PalmLineAnalysis {
  name: string;
  description: string;
  meaning: string;
  advice?: string; // New optional field for line-specific guidance
}

export interface PalmReading {
  overallCharacter: string;
  majorLines: PalmLineAnalysis[];
  minorLines: PalmLineAnalysis[];
  mountsAndPlains: PalmLineAnalysis[];
  relationshipAnalysis: {
    marriageLines: string;
    description: string;
    marriagePrediction: string;
    marriageAdvice?: string; // New field for specific relationship guidance
  };
  wristLines: {
    rascetaLines: string;
    description: string;
  };
  specialMarkers: PalmLineAnalysis[]; 
  lifePrediction: string;
  advice: string;
}

export type AppState = 'IDLE' | 'CAPTURING' | 'ANALYZING' | 'RESULT' | 'ERROR';

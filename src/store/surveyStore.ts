export interface Survey {
  id: string;
  createdAt: string;
  rating: number;
  comment: string;
}

const STORAGE_KEY = "surveys";

export const getSurveys = (): Survey[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const addSurvey = (survey: { rating: number; comment: string }): Survey => {
  const newSurvey: Survey = {
    ...survey,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  const all = getSurveys();
  all.push(newSurvey);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  return newSurvey;
};

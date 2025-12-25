
import { PlanningRow } from '../types';

/**
 * Converts Google Sheet ID to a CSV export URL
 */
export const getGoogleSheetCsvUrl = (sheetId: string) => {
  return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv`;
};

/**
 * Fetches and parses CSV data from a URL
 */
export const fetchCsvData = async (url: string): Promise<any[]> => {
  const response = await fetch(url);
  const text = await response.text();
  return parseCsvText(text);
};

/**
 * Basic CSV Parser (can be replaced by PapaParse if needed)
 */
export const parseCsvText = (text: string): any[] => {
  const lines = text.split('\n').filter(line => line.trim() !== '');
  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
  
  return lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
    const obj: any = {};
    headers.forEach((header, i) => {
      obj[header] = values[i];
    });
    return obj;
  });
};

/**
 * Formats raw objects into PlanningRows
 */
export const mapToPlanningRows = (data: any[]): PlanningRow[] => {
  return data.map((item, index) => ({
    id: `row-${index}`,
    account: item.Account || item.account || 'New Account',
    department: item.Department || item.department || 'General',
    jul24: parseFloat(item.Jul24 || item.jul24 || '0'),
    aug24: parseFloat(item.Aug24 || item.aug24 || '0'),
    sep24: parseFloat(item.Sep24 || item.sep24 || '0'),
    budget: parseFloat(item.Budget || item.budget || '0'),
    isHeader: item.IsHeader === 'true' || item.isHeader === true
  }));
};

/**
 * Stock search suggestion list.
 */

import type { CSSProperties } from 'react';
import { useUiLanguage } from '../../contexts/UiLanguageContext';
import type { UiLanguage } from '../../i18n/uiText';
import type { StockSuggestion } from '../../types/stockIndex';
import { Badge } from '../common';
import { cn } from '../../utils/cn';

export interface SuggestionsListProps {
  suggestions: StockSuggestion[];
  getDisplayName: (suggestion: StockSuggestion) => string;
  koreanUi: boolean;
  highlightedIndex: number;
  onSelect: (suggestion: StockSuggestion) => void;
  onMouseEnter: (index: number) => void;
  style?: CSSProperties;
}

export function SuggestionsList({ suggestions, getDisplayName, koreanUi, highlightedIndex, onSelect, onMouseEnter, style }: SuggestionsListProps) {
  const { language } = useUiLanguage();
  if (suggestions.length === 0) return null;
  return (
    <ul id="suggestions-list" className="z-[100] border-x border-b rounded-b-lg rounded-t-none max-h-60 overflow-auto" style={{ ...style, backgroundColor: 'hsl(var(--card) / 0.85)', borderColor: 'var(--border-accent)', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 8px 10px -6px rgba(0, 0, 0, 0.3), -4px 0 15px -3px rgba(0, 0, 0, 0.2), 4px 0 15px -3px rgba(0, 0, 0, 0.2)' }} role="listbox">
      {suggestions.map((suggestion, index) => {
        const name = getDisplayName(suggestion);
        return <li key={suggestion.canonicalCode} role="option" aria-selected={index === highlightedIndex} className={cn('px-4 py-1 cursor-pointer flex items-center justify-between', 'hover:bg-[var(--autocomplete-hover-bg)]/25', index === highlightedIndex && 'bg-[var(--autocomplete-hover-bg)]/25')} onClick={() => onSelect(suggestion)} onMouseEnter={() => onMouseEnter(index)}>
          <div className="flex items-center gap-3"><MarketBadge market={suggestion.market} language={language} koreanUi={koreanUi} />
            <div className="flex flex-col"><span className="text-sm font-medium text-primary-text">{name}</span>{name !== suggestion.displayCode && <span className="text-sm text-secondary-text">{suggestion.displayCode}</span>}</div>
          </div><MatchTypeBadge matchType={suggestion.matchType} language={language} koreanUi={koreanUi} />
        </li>;
      })}
    </ul>
  );
}

const MARKET_BADGE_CONFIG = {
  CN: { labels: { zh: 'A股', en: 'CN' }, labelKo: '중국 A주', className: 'border-danger/25 bg-danger/10 text-danger' },
  HK: { labels: { zh: '港股', en: 'HK' }, labelKo: '홍콩 주식', className: 'border-success/25 bg-success/10 text-success' },
  US: { labels: { zh: '美股', en: 'US' }, labelKo: '미국 주식', className: 'border-cyan/25 bg-cyan/10 text-cyan' },
  JP: { labels: { zh: '日股', en: 'JP' }, labelKo: '일본 주식', className: 'border-indigo-500/25 bg-indigo-500/10 text-indigo-500' },
  KR: { labels: { zh: '韩股', en: 'KR' }, labelKo: '한국 주식', className: 'border-rose-500/25 bg-rose-500/10 text-rose-500' },
  INDEX: { labels: { zh: '指数', en: 'Index' }, labelKo: '지수', className: 'border-purple/25 bg-purple/10 text-purple' },
  ETF: { labels: { zh: 'ETF', en: 'ETF' }, labelKo: 'ETF', className: 'border-warning/25 bg-warning/10 text-warning' },
  BSE: { labels: { zh: '北交所', en: 'BSE' }, labelKo: '베이징거래소', className: 'border-orange-500/25 bg-orange-500/10 text-orange-500' },
} as const;
function MarketBadge({ market, language, koreanUi }: { market: string; language: UiLanguage; koreanUi: boolean }) {
  if (!Object.hasOwn(MARKET_BADGE_CONFIG, market)) throw new Error(`Unsupported market in stock suggestion: ${market}`);
  const config = MARKET_BADGE_CONFIG[market as keyof typeof MARKET_BADGE_CONFIG];
  return <Badge variant="default" size="sm" className={cn('min-w-[3rem] justify-center shadow-none', config.className)}>{koreanUi ? config.labelKo : config.labels[language]}</Badge>;
}

const MATCH_TYPE_BADGE_CONFIG = {
  exact: { labels: { zh: '精确', en: 'Exact' }, labelKo: '정확히 일치', className: 'border-cyan/25 bg-cyan/10 text-cyan' },
  prefix: { labels: { zh: '前缀', en: 'Prefix' }, labelKo: '앞부분 일치', className: 'border-purple/25 bg-purple/10 text-purple' },
  contains: { labels: { zh: '包含', en: 'Contains' }, labelKo: '부분 일치', className: 'border-warning/25 bg-warning/10 text-warning' },
  fuzzy: { labels: { zh: '模糊', en: 'Fuzzy' }, labelKo: '유사 일치', className: 'border-border/55 bg-elevated/75 text-muted-text' },
} as const;
function MatchTypeBadge({ matchType, language, koreanUi }: { matchType: string; language: UiLanguage; koreanUi: boolean }) {
  const config = MATCH_TYPE_BADGE_CONFIG[matchType as keyof typeof MATCH_TYPE_BADGE_CONFIG] || MATCH_TYPE_BADGE_CONFIG.fuzzy;
  return <Badge variant="default" size="sm" className={cn('shrink-0 shadow-none', config.className)}>{koreanUi ? config.labelKo : config.labels[language]}</Badge>;
}
export default SuggestionsList;

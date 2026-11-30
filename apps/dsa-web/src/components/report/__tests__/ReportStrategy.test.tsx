import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ReportStrategy } from '../ReportStrategy';

describe('ReportStrategy', () => {
  it('shows explicitly selected analysis strategies', () => {
    render(<ReportStrategy strategy={{ analysisStrategies: ['추세 추종', '거래량 돌파'] }} language="ko" />);

    expect(screen.getByRole('region', { name: '선택한 분석 전략' })).toBeInTheDocument();
    expect(screen.getByText('추세 추종')).toBeInTheDocument();
    expect(screen.getByText('거래량 돌파')).toBeInTheDocument();
  });

  it('does not show a strategy label when no selected strategies are present', () => {
    render(<ReportStrategy strategy={{ idealBuy: '100' }} language="ko" />);

    expect(screen.queryByRole('region', { name: '선택한 분석 전략' })).not.toBeInTheDocument();
  });
});

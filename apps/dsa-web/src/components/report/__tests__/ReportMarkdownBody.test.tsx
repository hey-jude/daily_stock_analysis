import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ReportMarkdownBody } from '../ReportMarkdownBody';

describe('ReportMarkdownBody', () => {
  it('requires double tildes for strikethrough', () => {
    render(<ReportMarkdownBody content="~single~ and ~~double~~" />);

    expect(screen.getByText(/~single~/)).toBeInTheDocument();
    expect(screen.getByText('double').tagName).toBe('DEL');
  });
});

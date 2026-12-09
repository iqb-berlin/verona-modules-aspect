import { MathFormulaMarkup } from './math-formula-markup';

describe('MathFormulaMarkup.fromLatex', () => {
  it('should lay out LaTeX that MathLive accepts', () => {
    expect(MathFormulaMarkup.fromLatex('\\frac{1}{2}')).toContain('ML__latex');
  });

  /* MathLive 0.111 throws on a \href whose address is not http(s); editor 3.1.2 and older stored such
     formulas without complaint. */
  it('should return LaTeX that MathLive refuses as text (#1806)', () => {
    expect(MathFormulaMarkup.fromLatex('\\href{www.iqb.de}{Link}')).toBe('\\href{www.iqb.de}{Link}');
  });

  it('should escape the LaTeX it returns as text, so that it cannot become markup (#1806)', () => {
    const holder = document.createElement('div');
    holder.innerHTML = MathFormulaMarkup.fromLatex('\\href{<img src="x">}{"Link" & mehr}');

    expect(holder.querySelector('img')).toBeNull();
    expect(holder.textContent).toBe('\\href{<img src="x">}{"Link" & mehr}');
  });
});

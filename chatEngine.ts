function tokenizeMath(expr: string): string[] | null {
  const cleaned = expr
    .replace(/,/g, '.')
    .replace(/[×xX]/g, '*')
    .replace(/[÷]/g, '/')
    .replace(/[−]/g, '-')
    .replace(/\s+/g, '');

  if (!/^[0-9+\-*/().]+$/.test(cleaned) || !/\d/.test(cleaned)) return null;

  const tokens: string[] = [];
  let i = 0;
  while (i < cleaned.length) {
    const ch = cleaned[i];
    if ('+-*/()'.includes(ch)) {
      tokens.push(ch);
      i++;
    } else {
      let num = '';
      let dots = 0;
      while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) {
        if (cleaned[i] === '.') dots++;
        if (dots > 1) return null;
        num += cleaned[i];
        i++;
      }
      tokens.push(num);
    }
  }
  return tokens;
}

export function evaluateSafeArithmetic(input: string): { expr: string; value: number } | null {
  const match = input.match(
    /([(\s]*-?\d+(?:[.,]\d+)?[)\s]*(?:[+\-−*/×÷xX][(\s]*-?\d+(?:[.,]\d+)?[)\s]*)+)/
  );
  if (!match) return null;

  const rawExpr = match[1].trim();
  const tokens = tokenizeMath(rawExpr);
  if (!tokens || tokens.length < 3) return null;

  let pos = 0;

  function parseExpression(): number | null {
    let left = parseTerm();
    if (left === null) return null;
    while (pos < tokens!.length && (tokens![pos] === '+' || tokens![pos] === '-')) {
      const op = tokens![pos++];
      const right = parseTerm();
      if (right === null) return null;
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number | null {
    let left = parseFactor();
    if (left === null) return null;
    while (pos < tokens!.length && (tokens![pos] === '*' || tokens![pos] === '/')) {
      const op = tokens![pos++];
      const right = parseFactor();
      if (right === null) return null;
      if (op === '/' && right === 0) return null;
      left = op === '*' ? left * right : left / right;
    }
    return left;
  }

  function parseFactor(): number | null {
    if (pos >= tokens!.length) return null;
    const token = tokens![pos];
    if (token === '-') {
      pos++;
      const val = parseFactor();
      return val === null ? null : -val;
    }
    if (token === '+') {
      pos++;
      return parseFactor();
    }
    if (token === '(') {
      pos++;
      const val = parseExpression();
      if (val === null || tokens![pos] !== ')') return null;
      pos++;
      return val;
    }
    const num = Number(token);
    if (!Number.isFinite(num)) return null;
    pos++;
    return num;
  }

  const result = parseExpression();
  if (result === null || pos !== tokens.length || !Number.isFinite(result)) return null;
  const rounded = Math.round(result * 10000) / 10000;
  return { expr: rawExpr.replace(/\*/g, '×'), value: rounded };
}

export function evaluateExactExpression(expr: string): number | null {
  const single = expr.trim().replace(/,/g, '.');
  if (/^-?\d+(\.\d+)?$/.test(single)) {
    const val = Number(single);
    return Number.isFinite(val) ? val : null;
  }
  const res = evaluateSafeArithmetic(expr);
  return res ? res.value : null;
}

export function generateLocalMathReply(userText: string): string | null {
  const trimmed = userText.trim();
  const pctMatch = trimmed.match(/(\d+(?:[.,]\d+)?)\s*%\s*de\s*(\d+(?:[.,]\d+)?)/i);
  if (pctMatch) {
    const pct = Number(pctMatch[1].replace(',', '.'));
    const total = Number(pctMatch[2].replace(',', '.'));
    if (Number.isFinite(pct) && Number.isFinite(total)) {
      const res = Math.round((pct / 100) * total * 10000) / 10000;
      return `${pctMatch[1]}% de ${pctMatch[2]} = ${String(res).replace('.', ',')}`;
    }
  }
  const mathResult = evaluateSafeArithmetic(trimmed);
  if (mathResult) {
    return `${mathResult.expr} = ${String(mathResult.value).replace('.', ',')}`;
  }
  return null;
}

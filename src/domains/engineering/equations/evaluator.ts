/**
 * Safe deterministic math expression evaluator (P2-EQUATIONS-SCIENTIFIC).
 *
 * A clean hand-written recursive-descent parser + AST evaluator. ZERO `eval()`
 * and ZERO `new Function()` — arbitrary code can never execute. Grammar:
 *
 *   expression := term (('+' | '-') term)*
 *   term       := power (('*' | '/' | '%') power)*
 *   power      := unary ('^' power)?          (right-associative)
 *   unary      := ('-' | '+')? postfix
 *   primary    := number | identifier | function '(' args ')' | '(' expression ')'
 *
 * Supported functions: sin cos tan asin acos atan sinh cosh tanh sqrt cbrt
 * log (base-10) ln (natural) log2 exp abs floor ceil round sign min max pow
 * Supported constants: pi (π), e (Euler), tau (2π), phi (golden ratio).
 * Unknown identifiers throw — the caller passes the variable scope explicitly.
 */

export type MathValue = number;

interface Token {
  kind: "number" | "identifier" | "operator" | "lparen" | "rparen" | "comma";
  value: string;
  position: number;
}

export class MathParseError extends Error {
  readonly position: number;

  constructor(messageAr: string, position: number) {
    super(messageAr);
    this.name = "MathParseError";
    this.position = position;
  }
}

const OPERATORS = new Set(["+", "-", "*", "/", "^", "%"]);

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  while (index < input.length) {
    const character = input[index];
    if (character === " " || character === "\t" || character === "\n") {
      index += 1;
      continue;
    }
    if (character >= "0" && character <= "9") {
      let end = index;
      while (end < input.length && input[end] >= "0" && input[end] <= "9") end += 1;
      if (input[end] === ".") {
        end += 1;
        while (end < input.length && input[end] >= "0" && input[end] <= "9") end += 1;
      }
      // Scientific notation: 1.2e-3 / 4E+6 (only when followed by digits/sign+digits).
      if ((input[end] === "e" || input[end] === "E") && /[0-9+\-]/.test(input[end + 1] ?? "")) {
        let expEnd = end + 1;
        if (input[expEnd] === "+" || input[expEnd] === "-") expEnd += 1;
        if (input[expEnd] >= "0" && input[expEnd] <= "9") {
          while (expEnd < input.length && input[expEnd] >= "0" && input[expEnd] <= "9") expEnd += 1;
          end = expEnd;
        }
      }
      tokens.push({ kind: "number", value: input.slice(index, end), position: index });
      index = end;
      continue;
    }
    if (/[A-Za-z_]/.test(character)) {
      let end = index;
      while (end < input.length && /[A-Za-z0-9_]/.test(input[end])) end += 1;
      tokens.push({ kind: "identifier", value: input.slice(index, end), position: index });
      index = end;
      continue;
    }
    if (character === "(") {
      tokens.push({ kind: "lparen", value: character, position: index });
      index += 1;
      continue;
    }
    if (character === ")") {
      tokens.push({ kind: "rparen", value: character, position: index });
      index += 1;
      continue;
    }
    if (character === ",") {
      tokens.push({ kind: "comma", value: character, position: index });
      index += 1;
      continue;
    }
    if (OPERATORS.has(character)) {
      tokens.push({ kind: "operator", value: character, position: index });
      index += 1;
      continue;
    }
    throw new MathParseError(`رمز غير مسموح «${character}» — المعادلات تدعم الأرقام والعمليات والدوال القياسية فقط`, index);
  }
  return tokens;
}

export const MATH_CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
  tau: Math.PI * 2,
  phi: (1 + Math.sqrt(5)) / 2,
};

const MATH_FUNCTIONS: Record<string, (...args: number[]) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  log: Math.log10,
  log10: Math.log10,
  log2: Math.log2,
  ln: Math.log,
  exp: Math.exp,
  abs: Math.abs,
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
  sign: Math.sign,
  min: Math.min,
  max: Math.max,
  pow: Math.pow,
};

export function isMathFunction(name: string): boolean {
  return Object.prototype.hasOwnProperty.call(MATH_FUNCTIONS, name);
}

type Node =
  | { kind: "number"; value: number }
  | { kind: "identifier"; name: string }
  | { kind: "unary"; operator: string; operand: Node }
  | { kind: "binary"; operator: string; left: Node; right: Node }
  | { kind: "call"; name: string; args: Node[] };

function parseExpressionTokens(tokens: readonly Token[]): Node {
  let cursor = 0;
  const peek = (): Token | undefined => tokens[cursor];

  const expectValue = (value: string, contextAr: string): void => {
    const token = peek();
    if (!token || token.value !== value) {
      throw new MathParseError(`${contextAr}: كان متوقعاً «${value}»`, token?.position ?? -1);
    }
    cursor += 1;
  };

  const parsePrimary = (): Node => {
    const token = peek();
    if (!token) throw new MathParseError("انتهى التعبير فجأة — تحقق من الأقواس والعمليات", -1);
    if (token.kind === "number") {
      cursor += 1;
      const value = Number(token.value);
      if (!Number.isFinite(value)) throw new MathParseError(`رقم غير صالح «${token.value}»`, token.position);
      return { kind: "number", value };
    }
    if (token.kind === "identifier") {
      cursor += 1;
      if (isMathFunction(token.value) && peek()?.kind === "lparen") {
        expectValue("(", `استدعاء الدالة ${token.value}`);
        const args: Node[] = [];
        if (peek()?.kind !== "rparen") {
          args.push(parseExpression());
          while (peek()?.kind === "comma") {
            cursor += 1;
            args.push(parseExpression());
          }
        }
        expectValue(")", `إغلاق استدعاء الدالة ${token.value}`);
        return { kind: "call", name: token.value, args };
      }
      return { kind: "identifier", name: token.value };
    }
    if (token.kind === "lparen") {
      cursor += 1;
      const inner = parseExpression();
      expectValue(")", "إغلاق القوس");
      return inner;
    }
    throw new MathParseError(`تعبير غير متوقع «${token.value}»`, token.position);
  };

  // Python-style precedence: unary minus binds LOOSER than '^' so -3^2 = -(3^2),
  // while 2^-3 still parses because the exponent position accepts a unary.
  const parseUnary = (): Node => {
    const token = peek();
    if (token && token.kind === "operator" && (token.value === "-" || token.value === "+")) {
      cursor += 1;
      const operand = parseUnary();
      return token.value === "-" ? { kind: "unary", operator: "-", operand } : operand;
    }
    return parsePower();
  };

  const parsePower = (): Node => {
    const base = parsePrimary();
    if (peek()?.value === "^") {
      cursor += 1;
      const exponent = parseUnary(); // right-associative: 2^3^2 = 2^9
      return { kind: "binary", operator: "^", left: base, right: exponent };
    }
    return base;
  };

  const parseTerm = (): Node => {
    let left = parseUnary();
    while (peek()?.kind === "operator" && ["*", "/", "%"].includes(peek()!.value)) {
      const operator = peek()!.value;
      cursor += 1;
      const right = parsePower();
      left = { kind: "binary", operator, left, right };
    }
    return left;
  };

  function parseExpression(): Node {
    let left = parseTerm();
    while (peek()?.kind === "operator" && ["+", "-"].includes(peek()!.value)) {
      const operator = peek()!.value;
      cursor += 1;
      const right = parseTerm();
      left = { kind: "binary", operator, left, right };
    }
    return left;
  }

  const root = parseExpression();
  if (cursor !== tokens.length) {
    throw new MathParseError(`تعبير متبقٍ غير مترابط «${tokens[cursor].value}»`, tokens[cursor].position);
  }
  return root;
}

function evaluateNode(node: Node, scope: Readonly<Record<string, number>>): MathValue {
  switch (node.kind) {
    case "number":
      return node.value;
    case "identifier": {
      if (Object.prototype.hasOwnProperty.call(scope, node.name)) return scope[node.name];
      if (Object.prototype.hasOwnProperty.call(MATH_CONSTANTS, node.name)) return MATH_CONSTANTS[node.name];
      throw new MathParseError(`متغير غير معروف «${node.name}» — أضفه إلى المدخلات`, -1);
    }
    case "unary":
      return -evaluateNode(node.operand, scope);
    case "binary": {
      const left = evaluateNode(node.left, scope);
      const right = evaluateNode(node.right, scope);
      switch (node.operator) {
        case "+": return left + right;
        case "-": return left - right;
        case "*": return left * right;
        case "/":
          if (right === 0) throw new MathParseError("قسمة على صفر — راجع قيم المدخلات", -1);
          return left / right;
        case "%": return left % right;
        case "^": return Math.pow(left, right);
        default:
          throw new MathParseError(`عملية غير مدعومة «${node.operator}»`, -1);
      }
    }
    case "call": {
      const fn = MATH_FUNCTIONS[node.name];
      const args = node.args.map((arg) => evaluateNode(arg, scope));
      const result = fn(...args);
      if (!Number.isFinite(result)) {
        throw new MathParseError(`نتيجة غير معرفة من ${node.name} — راجع مجال المدخلات`, -1);
      }
      return result;
    }
  }
}

export interface EvaluationOptions {
  /** Maximum parsed AST size guard — expressions stay tiny, this is defense-in-depth. */
  maxTokens?: number;
}

/**
 * Parses and evaluates a math expression against an explicit numeric scope.
 * Throws MathParseError with an Arabic message for any unsafe/invalid syntax.
 */
export function evaluateExpression(
  expression: string,
  scope: Readonly<Record<string, number>> = {},
  options: EvaluationOptions = {},
): MathValue {
  if (typeof expression !== "string" || expression.trim().length === 0) {
    throw new MathParseError("التعبير فارغ", -1);
  }
  const tokens = tokenize(expression);
  if (tokens.length > (options.maxTokens ?? 2000)) {
    throw new MathParseError("التعبير طويل جداً", -1);
  }
  const ast = parseExpressionTokens(tokens);
  const result = evaluateNode(ast, scope);
  if (typeof result !== "number" || Number.isNaN(result)) {
    throw new MathParseError("النتيجة غير معرفة (NaN) — راجع قيم المدخلات", -1);
  }
  return result;
}

/** Extracts the free identifiers referenced by an expression (for validation). */
export function extractIdentifiers(expression: string): string[] {
  const tokens = tokenize(expression);
  const names = new Set<string>();
  let previousWasFunctionCall = false;
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token.kind !== "identifier") continue;
    const next = tokens[index + 1];
    if (next?.kind === "lparen" && isMathFunction(token.value)) {
      previousWasFunctionCall = true;
      continue;
    }
    if (Object.prototype.hasOwnProperty.call(MATH_CONSTANTS, token.value)) continue;
    names.add(token.value);
    void previousWasFunctionCall;
  }
  return [...names];
}

/**
 * Splits a harvested `LHS = RHS` equation into its output symbol and the
 * safe RHS expression. Returns null when the string is not single-assignment.
 */
export function splitAssignment(equation: string): { output: string; rhs: string } | null {
  const trimmed = equation.trim();
  const match = /^(?<lhs>[A-Za-z_\u0370-\u03FF][\w_\u0370-\u03FF\s]*)=(?<rhs>.+)$/.exec(trimmed);
  if (!match || match.groups === undefined) return null;
  const lhs = match.groups.lhs.trim();
  const rhs = match.groups.rhs.trim();
  if (!lhs || lhs.includes("=") || rhs.includes("=")) return null;
  return { output: lhs, rhs };
}

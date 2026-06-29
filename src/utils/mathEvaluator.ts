/**
 * Pure TypeScript Mathematical Expression Evaluator using a Recursive Descent Parser.
 * Supports:
 * - Basic arithmetic (+, -, *, /)
 * - Exponentiation (^)
 * - Postfix factorial (!)
 * - Constants (pi, e)
 * - Implicit multiplication (e.g. 2pi -> 2 * pi, 4(2+3) -> 4 * (2+3))
 * - Trigonometry: sin, cos, tan, asin, acos, atan (Deg/Rad support)
 * - Hyperbolic: sinh, cosh, tanh, asinh, acosh, atanh
 * - Logs: ln (natural), log (base 10)
 * - Other functions: sqrt, cbrt, abs
 * - Combinatorics: nPr(n,r), nCr(n,r)
 */

export class MathEvaluator {
  private tokens: string[] = [];
  private index = 0;
  private isDegreeMode = false;

  constructor(isDegreeMode: boolean = false) {
    this.isDegreeMode = isDegreeMode;
  }

  /**
   * Evaluate a mathematical expression string and return the numeric result.
   */
  public evaluate(expression: string): number {
    // Normalize string: replace unicode minus, handle other representations
    let normalized = expression
      .replace(/−/g, '-')
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/π/g, 'pi');
    
    this.tokens = this.tokenize(normalized);
    this.tokens = this.insertImplicitMultiplication(this.tokens);
    this.index = 0;

    if (this.tokens.length === 0) {
      throw new Error("Empty expression");
    }

    const result = this.parseExpression();

    if (this.index < this.tokens.length) {
      throw new Error(`Unexpected token at end: ${this.tokens[this.index]}`);
    }

    if (isNaN(result)) {
      throw new Error("Result is not a number");
    }
    if (!isFinite(result)) {
      throw new Error("Result is infinite (overflow/division by zero)");
    }

    // Clean up floating point precision issues (e.g. 0.1 + 0.2 = 0.30000000000000004)
    return parseFloat(result.toPrecision(14));
  }

  /**
   * Tokenizer: Breaks expression into numbers, words (functions/constants), and operators.
   */
  private tokenize(expr: string): string[] {
    const result: string[] = [];
    let i = 0;
    
    while (i < expr.length) {
      const char = expr[i];

      // Skip whitespace
      if (/\s/.test(char)) {
        i++;
        continue;
      }

      // Numbers (handles decimal points)
      if (/[0-9.]/.test(char)) {
        let numStr = "";
        let dotCount = 0;
        while (i < expr.length && /[0-9.]/.test(expr[i])) {
          if (expr[i] === '.') {
            dotCount++;
            if (dotCount > 1) {
              throw new Error("Invalid decimal number (multiple points)");
            }
          }
          numStr += expr[i];
          i++;
        }
        result.push(numStr);
        continue;
      }

      // Words (functions, constants like pi, e)
      if (/[a-zA-Z]/.test(char)) {
        let word = "";
        while (i < expr.length && /[a-zA-Z0-9]/.test(expr[i])) {
          word += expr[i];
          i++;
        }
        result.push(word);
        continue;
      }

      // Single-character operators and separators
      if (['+', '-', '*', '/', '^', '!', '(', ')', ','].includes(char)) {
        result.push(char);
        i++;
        continue;
      }

      throw new Error(`Invalid character: '${char}'`);
    }
    return result;
  }

  /**
   * Post-processing to insert multiplication where implicit (e.g. 2pi -> 2 * pi, (2)(3) -> (2) * (3))
   */
  private insertImplicitMultiplication(tokens: string[]): string[] {
    const result: string[] = [];
    for (let i = 0; i < tokens.length; i++) {
      const current = tokens[i];
      result.push(current);

      if (i < tokens.length - 1) {
        const next = tokens[i + 1];

        const isCurrentOperand = this.isNumberOrConstant(current) || current === ')';
        const isNextOperand = this.isNumberOrConstant(next) || next === '(' || this.isFunction(next);

        // Insert '*' if:
        // 1. Current is a number/constant/')' and next is a number/constant/'('/function.
        // 2. We do NOT insert if next is postfix operator '!' or operator or comma.
        if (isCurrentOperand && isNextOperand && next !== '!') {
          result.push('*');
        }
      }
    }
    return result;
  }

  private isNumberOrConstant(token: string): boolean {
    if (token === 'pi' || token === 'e') return true;
    return !isNaN(Number(token));
  }

  private isFunction(token: string): boolean {
    const functions = [
      'sin', 'cos', 'tan', 'asin', 'acos', 'atan',
      'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh',
      'log', 'ln', 'sqrt', 'cbrt', 'abs', 'nPr', 'nCr'
    ];
    return functions.includes(token);
  }

  // Parser Navigation Helpers
  private peek(): string | null {
    return this.index < this.tokens.length ? this.tokens[this.index] : null;
  }

  private consume(): string {
    return this.tokens[this.index++];
  }

  private match(expected: string): boolean {
    if (this.peek() === expected) {
      this.consume();
      return true;
    }
    return false;
  }

  // Parser Grammar Implementations

  // Expression -> Term ( ('+' | '-') Term )*
  private parseExpression(): number {
    let val = this.parseTerm();
    while (true) {
      if (this.match('+')) {
        val += this.parseTerm();
      } else if (this.match('-')) {
        val -= this.parseTerm();
      } else {
        break;
      }
    }
    return val;
  }

  // Term -> Power ( ('*' | '/') Power )*
  private parseTerm(): number {
    let val = this.parsePower();
    while (true) {
      if (this.match('*')) {
        val *= this.parsePower();
      } else if (this.match('/')) {
        const divisor = this.parsePower();
        if (divisor === 0) {
          throw new Error("Division by zero");
        }
        val /= divisor;
      } else {
        break;
      }
    }
    return val;
  }

  // Power -> Factor ( '^' Power )*  [Right-associative]
  private parsePower(): number {
    let val = this.parseFactor();
    if (this.match('^')) {
      const exponent = this.parsePower();
      val = Math.pow(val, exponent);
    }
    return val;
  }

  // Factor -> Unary* Primary !*
  private parseFactor(): number {
    if (this.match('-')) {
      return -this.parseFactor();
    }
    if (this.match('+')) {
      return this.parseFactor();
    }

    let val = this.parsePrimary();

    // Postfix Factorial
    while (this.match('!')) {
      val = this.factorial(val);
    }

    return val;
  }

  // Primary -> Number | Constant | '(' Expression ')' | FunctionCall
  private parsePrimary(): number {
    const token = this.peek();
    if (token === null) {
      throw new Error("Unexpected end of expression");
    }

    // Number
    if (!isNaN(Number(token)) && token !== '') {
      this.consume();
      return Number(token);
    }

    // Constants
    if (token === 'pi') {
      this.consume();
      return Math.PI;
    }
    if (token === 'e') {
      this.consume();
      return Math.E;
    }

    // Parentheses
    if (this.match('(')) {
      const val = this.parseExpression();
      if (!this.match(')')) {
        throw new Error("Missing closing parenthesis");
      }
      return val;
    }

    // Function Calls
    if (this.isFunction(token)) {
      const funcName = this.consume();
      if (!this.match('(')) {
        throw new Error(`Expected '(' after function '${funcName}'`);
      }

      const args: number[] = [];
      args.push(this.parseExpression());
      while (this.match(',')) {
        args.push(this.parseExpression());
      }

      if (!this.match(')')) {
        throw new Error(`Missing closing parenthesis for function '${funcName}'`);
      }

      return this.evaluateFunction(funcName, args);
    }

    throw new Error(`Unexpected token: '${token}'`);
  }

  private evaluateFunction(name: string, args: number[]): number {
    // Parameter validation
    const unaryExpected = [
      'sin', 'cos', 'tan', 'asin', 'acos', 'atan',
      'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh',
      'log', 'ln', 'sqrt', 'cbrt', 'abs'
    ];
    if (unaryExpected.includes(name) && args.length !== 1) {
      throw new Error(`Function '${name}' expects exactly 1 argument`);
    }
    if ((name === 'nPr' || name === 'nCr') && args.length !== 2) {
      throw new Error(`Function '${name}' expects exactly 2 arguments`);
    }

    const x = args[0];

    switch (name) {
      // Trigonometric Functions
      case 'sin':
        return Math.sin(this.isDegreeMode ? (x * Math.PI) / 180 : x);
      case 'cos':
        return Math.cos(this.isDegreeMode ? (x * Math.PI) / 180 : x);
      case 'tan':
        const tanVal = Math.tan(this.isDegreeMode ? (x * Math.PI) / 180 : x);
        if (Math.abs(tanVal) > 1e15) {
          throw new Error("Tangent is undefined (asymptote)");
        }
        return tanVal;
      case 'asin':
        if (x < -1 || x > 1) throw new Error("asin out of domain [-1, 1]");
        const asinVal = Math.asin(x);
        return this.isDegreeMode ? (asinVal * 180) / Math.PI : asinVal;
      case 'acos':
        if (x < -1 || x > 1) throw new Error("acos out of domain [-1, 1]");
        const acosVal = Math.acos(x);
        return this.isDegreeMode ? (acosVal * 180) / Math.PI : acosVal;
      case 'atan':
        const atanVal = Math.atan(x);
        return this.isDegreeMode ? (atanVal * 180) / Math.PI : atanVal;

      // Hyperbolic Functions
      case 'sinh':
        return Math.sinh(x);
      case 'cosh':
        return Math.cosh(x);
      case 'tanh':
        return Math.tanh(x);
      case 'asinh':
        return Math.asinh(x);
      case 'acosh':
        if (x < 1) throw new Error("acosh out of domain [1, inf)");
        return Math.acosh(x);
      case 'atanh':
        if (x <= -1 || x >= 1) throw new Error("atanh out of domain (-1, 1)");
        return Math.atanh(x);

      // Logarithmic Functions
      case 'log':
        if (x <= 0) throw new Error("Logarithm base 10 of non-positive number");
        return Math.log10(x);
      case 'ln':
        if (x <= 0) throw new Error("Natural logarithm of non-positive number");
        return Math.log(x);

      // Roots and Absolute Value
      case 'sqrt':
        if (x < 0) throw new Error("Square root of negative number");
        return Math.sqrt(x);
      case 'cbrt':
        return Math.cbrt(x);
      case 'abs':
        return Math.abs(x);

      // Combinatorics
      case 'nPr': {
        const n = x;
        const r = args[1];
        if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0) {
          throw new Error("Permutations require non-negative integers");
        }
        if (r > n) {
          return 0; // standard mathematical definition
        }
        return this.factorial(n) / this.factorial(n - r);
      }
      case 'nCr': {
        const n = x;
        const r = args[1];
        if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0) {
          throw new Error("Combinations require non-negative integers");
        }
        if (r > n) {
          return 0; // standard mathematical definition
        }
        return this.factorial(n) / (this.factorial(r) * this.factorial(n - r));
      }

      default:
        throw new Error(`Unknown function '${name}'`);
    }
  }

  private factorial(n: number): number {
    if (n < 0) {
      throw new Error("Factorial of negative number is undefined");
    }
    if (!Number.isInteger(n)) {
      throw new Error("Factorial is only defined for integers");
    }
    if (n > 170) {
      throw new Error("Factorial overflow (limit is 170!)");
    }
    let result = 1;
    for (let i = 2; i <= n; i++) {
      result *= i;
    }
    return result;
  }
}

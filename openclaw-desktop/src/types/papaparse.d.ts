declare module 'papaparse' {
  export interface ParseResult<T> {
    data: T[];
    errors: Array<{
      type: string;
      code: string;
      message: string;
      row: number;
    }>;
    meta: {
      delimiter: string;
      linebreak: string;
      aborted: boolean;
      truncated: boolean;
      cursor: number;
      fields?: string[];
    };
  }

  export interface ParseConfig<T> {
    delimiter?: string;
    newline?: string;
    quoteChar?: string;
    escapeChar?: string;
    header?: boolean;
    transformHeader?: (header: string) => string;
    dynamicTyping?: boolean;
    preview?: number;
    encoding?: string;
    worker?: boolean;
    comments?: boolean | string;
    step?: (results: ParseResult<T>, parser: Parser) => void;
    complete?: (results: ParseResult<T>) => void;
    error?: (error: Error) => void;
    download?: boolean;
    downloadRequestHeaders?: Record<string, string>;
    skipEmptyLines?: boolean | 'greedy';
    chunk?: (results: ParseResult<T>, parser: Parser) => void;
    fastMode?: boolean;
    beforeFirstChunk?: (chunk: string) => string | void;
    withCredentials?: boolean;
    transform?: (value: string, field: string | number) => unknown;
    delimitersToGuess?: string[];
  }

  export interface Parser {
    abort: () => void;
    pause: () => void;
    resume: () => void;
  }

  export function parse<T = unknown>(
    input: string | File | NodeJS.ReadableStream,
    config?: ParseConfig<T>
  ): ParseResult<T>;

  export function unparse<T = unknown>(
    data: T[] | { fields: string[]; data: T[] },
    config?: {
      quotes?: boolean | boolean[];
      quoteChar?: string;
      escapeChar?: string;
      delimiter?: string;
      header?: boolean;
      newline?: string;
      skipEmptyLines?: boolean | 'greedy';
      columns?: string[];
    }
  ): string;

  const Papa = {
    parse,
    unparse,
  };

  export default Papa;
}

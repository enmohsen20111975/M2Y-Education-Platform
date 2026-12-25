import { describe, expect, it } from "vitest";
import { CsvParseError, parseCsv } from "@/domains/free-tools/data-analyzer/csv-parser";

/** Edge-case coverage for the RFC-4180 parser + type inference + safe limits. */

describe("RFC-4180 tokenization", () => {
  it("parses plain comma CSV with headers", () => {
    const dataset = parseCsv("name,age,city\nAhmed,30,Cairo\nSara,25,Aswan");
    expect(dataset.headers).toEqual(["name", "age", "city"]);
    expect(dataset.rowCount).toBe(2);
    expect(dataset.delimiter).toBe(",");
  });

  it("auto-detects semicolon and tab delimiters", () => {
    const semicolon = parseCsv("name;age\nAhmed;30\nSara;25");
    expect(semicolon.delimiter).toBe(";");
    const tab = parseCsv("name\tage\nAhmed\t30\nSara\t25");
    expect(tab.delimiter).toBe("\t");
  });

  it("supports quoted fields containing the delimiter", () => {
    const dataset = parseCsv('name,salary\n"Ali, Mohamed",5000\n"Omar, Samy",6000');
    const nameCell = dataset.rows[0].cells[0];
    expect(nameCell).toEqual({ kind: "string", value: "Ali, Mohamed" });
    expect(dataset.columns[0].type).toBe("string");
    expect(dataset.columns[1].type).toBe("number");
  });

  it("supports escaped double quotes inside quoted fields", () => {
    const dataset = parseCsv('note,value\n"He said ""hi""",10');
    expect(dataset.rows[0].cells[0]).toEqual({ kind: "string", value: 'He said "hi"' });
    expect(dataset.rows[0].cells[1]).toEqual({ kind: "number", value: 10 });
  });

  it("supports newlines inside quoted fields (one logical row)", () => {
    const dataset = parseCsv('text,weight\n"line1\nline2",3');
    expect(dataset.rowCount).toBe(1);
    expect(dataset.rows[0].cells[0]).toEqual({ kind: "string", value: "line1\nline2" });
  });

  it("handles CRLF and lone-CR row breaks", () => {
    const crlf = parseCsv("a,b\r\n1,2\r\n3,4");
    expect(crlf.rowCount).toBe(2);
    const cr = parseCsv("a,b\r1,2\r3,4");
    expect(cr.rowCount).toBe(2);
  });

  it("ignores blank/trailing lines without fabricating rows", () => {
    const dataset = parseCsv("a,b\n1,2\n\n3,4\n");
    expect(dataset.rowCount).toBe(2);
  });
});

describe("type inference (number | string | empty)", () => {
  it("marks fully numeric columns as number", () => {
    const dataset = parseCsv("id,price\n1,10.5\n2,20\n3,30e0");
    expect(dataset.columns[0].type).toBe("number");
    expect(dataset.columns[1].type).toBe("number");
  });

  it("keeps mixed columns as strings and empty columns as empty", () => {
    const dataset = parseCsv("val,label,empty\n5,A,\nx,B,\n6,C,");
    expect(dataset.columns[0].type).toBe("string");
    expect(dataset.columns[1].type).toBe("string");
    expect(dataset.columns[2].type).toBe("empty");
  });

  it("counts missing values per column without counting them as data", () => {
    const dataset = parseCsv("num,txt\n5,a\n\n6,b\n,x\n");
    const numColumn = dataset.columns[0];
    expect(numColumn.type).toBe("number");
    const numValues = dataset.rows
      .map((row) => row.cells[0])
      .filter((cell) => cell.kind === "number").length;
    expect(numValues).toBe(2);
    // blank line is dropped: rows are (5,a), (6,b), (,x)
    expect(dataset.rowCount).toBe(3);
    const txtColumn = dataset.columns[1];
    expect(txtColumn.type).toBe("string");
    const txtValues = dataset.rows
      .map((row) => row.cells[1])
      .filter((cell) => cell.kind !== "empty").length;
    expect(txtValues).toBe(3);
  });

  it("does not parse hex, Infinity or comma-formatted numbers", () => {
    const dataset = parseCsv("raw\n0x10\nInfinity\n1,000\n-2.5e2");
    expect(dataset.columns[0].type).toBe("string");
    expect(dataset.rows[3].cells[0]).toEqual({ kind: "number", value: -250 });
  });
});

describe("ragged rows, duplicates and headers", () => {
  it("pads short rows and warns, truncates long rows and warns", () => {
    const short = parseCsv("a,b,c\n1,2");
    expect(short.rows[0].cells.length).toBe(3);
    expect(short.rows[0].cells[2]).toEqual({ kind: "empty" });
    expect(short.warnings.length).toBe(1);

    const long = parseCsv("a,b,c\n1,2,3,4,5");
    expect(long.rows[0].cells.length).toBe(3);
    expect(long.warnings.length).toBe(1);
  });

  it("renames duplicate headers deterministically", () => {
    const dataset = parseCsv("a,a,a\n1,2,3");
    expect(dataset.headers).toEqual(["a", "a #2", "a #3"]);
  });

  it("names blank headers by column position", () => {
    const dataset = parseCsv("a,,\n1,2,3");
    expect(dataset.headers).toEqual(["a", "العمود 2", "العمود 3"]);
  });
});

describe("explicit safe limits (no silent truncation)", () => {
  it("rejects empty input", () => {
    expect(() => parseCsv("")).toThrow(CsvParseError);
    expect(() => parseCsv("   \n  ")).toThrow(CsvParseError);
  });

  it("rejects unclosed quotes as MALFORMED_CSV", () => {
    try {
      parseCsv('a,b\n"unquoted,2');
      expect.unreachable("should have thrown");
    } catch (error) {
      expect(error).toBeInstanceOf(CsvParseError);
      expect((error as CsvParseError).code).toBe("MALFORMED_CSV");
    }
  });

  it("rejects oversized input with SIZE_LIMIT_EXCEEDED", () => {
    try {
      parseCsv("a,b\n1,2", { maxSizeChars: 4 });
      expect.unreachable("should have thrown");
    } catch (error) {
      expect((error as CsvParseError).code).toBe("SIZE_LIMIT_EXCEEDED");
    }
  });

  it("rejects too many rows with ROW_LIMIT_EXCEEDED", () => {
    try {
      parseCsv("a,b\n1,2\n3,4\n5,6", { maxRows: 2 });
      expect.unreachable("should have thrown");
    } catch (error) {
      expect((error as CsvParseError).code).toBe("ROW_LIMIT_EXCEEDED");
    }
  });

  it("rejects too many columns with COLUMN_LIMIT_EXCEEDED", () => {
    try {
      parseCsv("a,b,c\n1,2,3", { maxColumns: 2 });
      expect.unreachable("should have thrown");
    } catch (error) {
      expect((error as CsvParseError).code).toBe("COLUMN_LIMIT_EXCEEDED");
    }
  });

  it("rejects oversized cells with CELL_LIMIT_EXCEEDED", () => {
    const bigCell = "x".repeat(50);
    try {
      parseCsv(`a,b\n${bigCell},1`, { maxCellLength: 10 });
      expect.unreachable("should have thrown");
    } catch (error) {
      expect((error as CsvParseError).code).toBe("CELL_LIMIT_EXCEEDED");
    }
  });
});

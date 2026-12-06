type State = "code" | "line" | "block" | "sq" | "dq" | "tpl";

export function stripComments(src: string): string {
  let out = "";
  let state: State = "code";
  const n = src.length;
  let i = 0;

  while (i < n) {
    const c = src[i];
    const c2 = src[i + 1];

    switch (state) {
      case "code": {
        // JSX comment: {/* … */}  — drop the wrapping braces too.
        if (c === "{" && c2 === "/" && src[i + 2] === "*") {
          const end = src.indexOf("*/}", i + 3);
          if (end !== -1) {
            i = end + 3;
            break;
          }
        }
        if (c === "/" && c2 === "*") {
          state = "block";
          i += 2;
          break;
        }
        if (c === "/" && c2 === "/") {
          state = "line";
          i += 2;
          break;
        }
        if (c === '"') state = "dq";
        else if (c === "'") state = "sq";
        else if (c === "`") state = "tpl";
        out += c;
        i += 1;
        break;
      }
      case "line": {
        if (c === "\n") {
          state = "code";
          out += c;
        }
        i += 1;
        break;
      }
      case "block": {
        if (c === "*" && c2 === "/") {
          state = "code";
          i += 2;
        } else {
          i += 1;
        }
        break;
      }
      case "dq":
      case "sq": {
        out += c;
        if (c === "\\") {
          out += src[i + 1] ?? "";
          i += 2;
          break;
        }
        if ((state === "dq" && c === '"') || (state === "sq" && c === "'")) state = "code";
        i += 1;
        break;
      }
      case "tpl": {
        out += c;
        if (c === "\\") {
          out += src[i + 1] ?? "";
          i += 2;
          break;
        }
        if (c === "`") state = "code";
        i += 1;
        break;
      }
    }
  }

  return (
    out
      .replace(/[ \t]+$/gm, "")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/^\s*\n/, "")
      .trimStart()
      .replace(/\s*$/, "\n")
  );
}

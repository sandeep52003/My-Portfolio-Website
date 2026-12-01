interface SplitTextOptions {
  type?: string;
  linesClass?: string;
}

/**
 * Lightweight SplitText utility replacing gsap-trial/SplitText so deployed
 * builds never trigger trial-domain redirects.
 */
export class SplitText {
  chars: HTMLElement[] = [];
  words: HTMLElement[] = [];
  lines: HTMLElement[] = [];
  private originals: Array<{ el: HTMLElement; html: string }> = [];

  constructor(
    target: string | string[] | Element | HTMLElement | NodeListOf<Element>,
    options: SplitTextOptions = {}
  ) {
    const elements: HTMLElement[] = [];
    if (typeof target === "string") {
      document
        .querySelectorAll<HTMLElement>(target)
        .forEach((el) => elements.push(el));
    } else if (Array.isArray(target)) {
      target.forEach((sel) => {
        document
          .querySelectorAll<HTMLElement>(sel)
          .forEach((el) => elements.push(el));
      });
    } else if (target instanceof HTMLElement) {
      elements.push(target);
    } else if (target && "forEach" in target) {
      (target as NodeListOf<HTMLElement>).forEach((el) => elements.push(el));
    }

    const linesClass = options.linesClass || "";
    const splitChars = !options.type || options.type.includes("chars");

    for (const el of elements) {
      this.originals.push({ el, html: el.innerHTML });
      const rawNodes = Array.from(el.childNodes);
      el.innerHTML = "";

      const lineWrap = document.createElement("span");
      if (linesClass) lineWrap.className = linesClass;
      lineWrap.style.display = linesClass === "split-h2" ? "flex" : "inline-block";

      for (const node of rawNodes) {
        if (node.nodeType === Node.TEXT_NODE) {
          this.appendText(node.textContent || "", lineWrap, splitChars);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          const childEl = node as HTMLElement;
          if (childEl.tagName === "BR") {
            lineWrap.appendChild(document.createElement("br"));
          } else {
            const clone = childEl.cloneNode(false) as HTMLElement;
            this.appendText(childEl.textContent || "", clone, splitChars);
            lineWrap.appendChild(clone);
          }
        }
      }

      this.lines.push(lineWrap);
      el.appendChild(lineWrap);
    }
  }

  private appendText(
    text: string,
    parent: HTMLElement,
    splitChars: boolean
  ) {
    const tokens = text.split(/(\s+)/);
    for (const token of tokens) {
      if (!token) continue;
      if (/^\s+$/.test(token)) {
        const spaceSpan = document.createElement("span");
        spaceSpan.style.whiteSpace = "pre";
        spaceSpan.textContent = token;
        parent.appendChild(spaceSpan);
        continue;
      }

      const wordSpan = document.createElement("span");
      wordSpan.style.display = "inline-block";
      wordSpan.style.whiteSpace = "nowrap";

      if (splitChars) {
        for (const ch of token) {
          const charSpan = document.createElement("span");
          charSpan.style.display = "inline-block";
          charSpan.textContent = ch;
          wordSpan.appendChild(charSpan);
          this.chars.push(charSpan);
        }
      } else {
        wordSpan.textContent = token;
      }

      this.words.push(wordSpan);
      parent.appendChild(wordSpan);
    }
  }

  revert() {
    for (const { el, html } of this.originals) {
      el.innerHTML = html;
    }
    this.chars = [];
    this.words = [];
    this.lines = [];
  }
}

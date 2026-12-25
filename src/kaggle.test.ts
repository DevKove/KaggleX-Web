import { describe, expect, it } from "vitest";
import { resolveKaggleUrl } from "./kaggle";

describe("resolveKaggleUrl", () => {
  it("identifies competition URLs in both route formats", () => {
    expect(resolveKaggleUrl("https://www.kaggle.com/competitions/titanic").ref).toBe("titanic");
    expect(resolveKaggleUrl("https://www.kaggle.com/c/titanic/overview").kind).toBe("competition");
  });
  it("identifies dataset and notebook references", () => {
    expect(resolveKaggleUrl("https://www.kaggle.com/datasets/owner/data").ref).toBe("owner/data");
    expect(resolveKaggleUrl("https://www.kaggle.com/code/owner/model").kind).toBe("notebook");
  });
  it("rejects non-Kaggle hosts and unknown routes", () => {
    expect(() => resolveKaggleUrl("https://evil.example/competitions/x")).toThrow();
    expect(() => resolveKaggleUrl("https://www.kaggle.com/")).toThrow();
  });
});

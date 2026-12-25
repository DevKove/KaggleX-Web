export type KaggleResource =
  | { kind: "competition"; ref: string; canonicalUrl: string }
  | { kind: "dataset"; ref: string; owner: string; slug: string; canonicalUrl: string }
  | { kind: "notebook"; ref: string; owner: string; slug: string; canonicalUrl: string }
  | { kind: "benchmark"; ref: string; canonicalUrl: string };

export function resolveKaggleUrl(raw: string): KaggleResource {
  let url: URL;
  try { url = new URL(raw.trim()); } catch { throw new Error("Informe uma URL válida do Kaggle."); }
  if (!["kaggle.com", "www.kaggle.com"].includes(url.hostname.toLowerCase()) || url.protocol !== "https:") {
    throw new Error("Use um endereço HTTPS oficial de kaggle.com.");
  }
  const p = url.pathname.split("/").filter(Boolean);
  if (p[0] === "c" || p[0] === "competitions") {
    const ref = p[1];
    if (!ref || !/^[a-z0-9-]+$/i.test(ref)) throw new Error("Não foi possível identificar a competição na URL.");
    return { kind: "competition", ref, canonicalUrl: `https://www.kaggle.com/competitions/${ref}` };
  }
  if (p[0] === "datasets" && p[1] && p[2]) {
    return { kind: "dataset", owner: p[1], slug: p[2], ref: `${p[1]}/${p[2]}`, canonicalUrl: `https://www.kaggle.com/datasets/${p[1]}/${p[2]}` };
  }
  if ((p[0] === "code" || p[0] === "kernels") && p[1] && p[2]) {
    return { kind: "notebook", owner: p[1], slug: p[2], ref: `${p[1]}/${p[2]}`, canonicalUrl: `https://www.kaggle.com/code/${p[1]}/${p[2]}` };
  }
  if (p[0] === "benchmarks" && p[1]) {
    return { kind: "benchmark", ref: p.slice(1).join("/"), canonicalUrl: `https://www.kaggle.com/${p.join("/")}` };
  }
  throw new Error("URL não reconhecida. Use uma competição, dataset, notebook ou benchmark do Kaggle.");
}

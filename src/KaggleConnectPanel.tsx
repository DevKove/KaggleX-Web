import { useState } from "react";
import { ArrowUpRight, BookOpen, CheckCircle2, Database, ExternalLink, KeyRound, LoaderCircle, RefreshCw, ShieldCheck, Trophy } from "lucide-react";
import { resolveKaggleUrl, type KaggleResource } from "./kaggle";

type ApiResult = { ok: boolean; resource: { kind: KaggleResource["kind"]; ref: string }; title?: string; description?: string; metric?: string; deadline?: string; reward?: string; category?: string; files?: Array<{ name: string; size?: number; creationDate?: string }>; message?: string };
type Props = { initialUrl: string; onApply: (data: { url: string; name?: string; description?: string; metric?: string }) => void };

const kindLabel = (kind: KaggleResource["kind"]) => ({ competition: "Competição", dataset: "Dataset", notebook: "Notebook", benchmark: "Benchmark" })[kind];

export default function KaggleConnectPanel({ initialUrl, onApply }: Props) {
  const [url, setUrl] = useState(initialUrl);
  const [apiUrl, setApiUrl] = useState("");
  const [token, setToken] = useState("");
  const [resource, setResource] = useState<KaggleResource | null>(null);
  const [result, setResult] = useState<ApiResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function identify() {
    try { const found = resolveKaggleUrl(url); setResource(found); setResult(null); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "URL inválida."); }
  }

  async function sync() {
    if (!resource) { identify(); return; }
    if (!apiUrl.trim()) { setError("Configure o endereço HTTPS do endpoint PHP do KagglePilot antes de consultar a API."); return; }
    if (!token.trim()) { setError("Informe seu token pessoal Kaggle (KGAT…). Ele será usado somente nesta sessão."); return; }
    let endpoint: URL;
    try { endpoint = new URL(apiUrl); } catch { setError("Endereço do endpoint inválido."); return; }
    if (endpoint.protocol !== "https:") { setError("O endpoint precisa usar HTTPS."); return; }
    setBusy(true); setError(""); setResult(null);
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token.trim()}` }, body: JSON.stringify({ url: resource.canonicalUrl }) });
      const payload = await response.json() as ApiResult;
      if (!response.ok || !payload.ok) throw new Error(payload.message || `Falha na API Kaggle (HTTP ${response.status}).`);
      setResult(payload);
      onApply({ url: resource.canonicalUrl, name: payload.title, description: payload.description, metric: payload.metric });
      setToken("");
    } catch (e) { setError(e instanceof Error ? e.message : "Não foi possível consultar o Kaggle."); }
    finally { setBusy(false); }
  }

  return <div className="kaggle-workspace">
    <section className="kaggle-intro">
      <div className="kaggle-intro-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="kaggle-mark"><Trophy size={42}/></div><span className="art-dot dot-a"/><span className="art-dot dot-b"/><span className="art-dot dot-c"/></div>
      <div><span className="eyebrow">KAGGLE CONNECT</span><h2>Traga sua competição para o KagglePilot.</h2><p>Cole o link. O sistema identifica o tipo de recurso e, com uma conexão autenticada, consulta os metadados e os arquivos disponíveis.</p><div className="kaggle-benefits"><span><CheckCircle2/> Identificação automática</span><span><CheckCircle2/> Metadados e arquivos</span><span><CheckCircle2/> Credencial não persistida</span></div></div>
    </section>
    <section className="panel kaggle-connect-card">
      <div className="kaggle-section-head"><div><span className="step-index">01</span><div><b>Insira o link do Kaggle</b><small>Competição, dataset, notebook ou benchmark.</small></div></div><a href="https://www.kaggle.com/" target="_blank" rel="noreferrer">Abrir Kaggle <ExternalLink size={14}/></a></div>
      <div className="kaggle-url-row"><input aria-label="URL do Kaggle" placeholder="https://www.kaggle.com/competitions/titanic" value={url} onChange={e=>setUrl(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")identify()}}/><button className="primary" onClick={identify}>Identificar link <ArrowUpRight size={16}/></button></div>
      {resource && <div className="resource-detected"><CheckCircle2/><div><b>{kindLabel(resource.kind)} identificada</b><small>{resource.ref}</small></div><a href={resource.canonicalUrl} target="_blank" rel="noreferrer">Ver no Kaggle <ExternalLink size={13}/></a></div>}
    </section>
    <section className="panel kaggle-connect-card">
      <div className="kaggle-section-head"><div><span className="step-index">02</span><div><b>Conecte sua conta com segurança</b><small>A consulta autenticada usa a API oficial do Kaggle.</small></div></div><ShieldCheck size={21}/></div>
      <div className="kaggle-auth-grid">
        <label className="field"><span>Endpoint PHP do KagglePilot</span><input type="url" placeholder="https://seu-dominio.com/server/api/kaggle.php" value={apiUrl} onChange={e=>setApiUrl(e.target.value)}/></label>
        <label className="field"><span>Token Kaggle (KGAT…)</span><input type="password" autoComplete="off" placeholder="Cole o token apenas para esta consulta" value={token} onChange={e=>setToken(e.target.value)}/></label>
      </div>
      <div className="kaggle-security-note"><KeyRound size={17}/><span>O token fica apenas na memória desta tela, é enviado por HTTPS ao seu endpoint e apagado do campo após a consulta. Não é salvo no IndexedDB, backup ou repositório. Nunca cole tokens em agentes de IA.</span></div>
      <button className="primary kaggle-sync-button" disabled={busy || !resource} onClick={()=>void sync()}>{busy?<><LoaderCircle className="spin"/> Consultando Kaggle…</>:<><RefreshCw size={16}/> Consultar informações e arquivos</>}</button>
      {error && <p className="kaggle-error" role="alert">{error}</p>}
    </section>
    {result && <section className="panel kaggle-result">
      <div className="kaggle-result-title"><CheckCircle2/><div><b>Informações sincronizadas</b><small>Os metadados foram associados ao projeto local.</small></div></div>
      <h3>{result.title || result.resource.ref}</h3>
      {result.description && <p>{result.description}</p>}
      <div className="kaggle-meta-grid">{result.category&&<div><small>Categoria</small><b>{result.category}</b></div>}{result.metric&&<div><small>Métrica</small><b>{result.metric}</b></div>}{result.reward&&<div><small>Prêmio</small><b>{result.reward}</b></div>}{result.deadline&&<div><small>Prazo</small><b>{result.deadline}</b></div>}</div>
      <div className="kaggle-files-head"><Database size={17}/><b>Arquivos encontrados</b><span>{result.files?.length || 0}</span></div>
      {result.files?.length ? <div className="kaggle-files">{result.files.map(file=><div key={file.name}><span><FileIcon name={file.name}/>{file.name}</span><small>{typeof file.size==="number"?formatBytes(file.size):"Tamanho não informado"}</small></div>)}</div> : <p className="muted">Nenhum arquivo listado para este recurso.</p>}
      <p className="kaggle-result-footnote">A consulta lista arquivos e metadados. O download e a importação para Dados dependem de autorização e serão executados separadamente.</p>
    </section>}
    <section className="kaggle-howto"><div><BookOpen/><b>Como gerar seu token</b></div><ol><li>Abra as configurações da sua conta Kaggle.</li><li>Em API, gere um token pessoal (começa com <code>KGAT</code>).</li><li>Configure o endpoint PHP em uma hospedagem com HTTPS e cole o token somente no momento da consulta.</li></ol><a href="https://www.kaggle.com/settings" target="_blank" rel="noreferrer">Abrir configurações do Kaggle <ExternalLink size={13}/></a><p>O GitHub Pages hospeda apenas o frontend. O endpoint PHP precisa estar publicado em um servidor seu; não existe proxy de credenciais no site estático.</p></section>
  </div>;
}

function FileIcon({name}:{name:string}) { return /\.ipynb$/i.test(name)?<BookOpen size={16}/>:<Database size={16}/>; }
function formatBytes(size:number) { if(size<1024)return size+" B";if(size<1048576)return (size/1024).toFixed(1)+" KB";return (size/1048576).toFixed(1)+" MB"; }

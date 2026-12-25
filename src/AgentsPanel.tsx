import { useMemo, useState } from "react";
import { Bot, Copy, Download, KeyRound, LoaderCircle, MessageSquare, Send, ShieldAlert, Sparkles, Trash2, WandSparkles } from "lucide-react";
import type { Dataset, Project } from "./db";
import { extractCode, requestAgent, type AgentRole, type AIProvider, type ChatMessage } from "./agents";

interface Props {
  project: Project;
  datasets: Dataset[];
  onInsertCode: (code: string) => void;
}

const providerOptions: Array<{ id: AIProvider; label: string; model: string; keyUrl: string }> = [
  { id: "openai", label: "OpenAI / ChatGPT API", model: "gpt-4.1-mini", keyUrl: "https://platform.openai.com/api-keys" },
  { id: "gemini", label: "Google Gemini", model: "gemini-2.5-flash", keyUrl: "https://aistudio.google.com/app/apikey" },
  { id: "claude", label: "Anthropic Claude", model: "claude-sonnet-4-5", keyUrl: "https://console.anthropic.com/settings/keys" },
  { id: "deepseek", label: "DeepSeek", model: "deepseek-chat", keyUrl: "https://platform.deepseek.com/api_keys" },
  { id: "custom", label: "Outro provedor compatível", model: "", keyUrl: "" }
];
const roles: Array<{ id: AgentRole; label: string; description: string }> = [
  { id: "architect", label: "Arquiteto", description: "Estrutura do projeto, módulos e pipeline" },
  { id: "data", label: "Engenheiro de dados", description: "EDA, limpeza, qualidade e features" },
  { id: "ml", label: "Engenheiro de ML", description: "Modelos, validação, métricas e submissão" },
  { id: "reviewer", label: "Revisor de código", description: "Bugs, leakage, segurança e performance" },
  { id: "tutor", label: "Tutor", description: "Explicações e orientação passo a passo" }
];

export default function AgentsPanel({ project, datasets, onInsertCode }: Props) {
  const [provider, setProvider] = useState<AIProvider>("openai");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(providerOptions[0].model);
  const [customEndpoint, setCustomEndpoint] = useState("");
  const [role, setRole] = useState<AgentRole>("ml");
  const [includeSample, setIncludeSample] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showKey, setShowKey] = useState(false);
  const selectedProvider = providerOptions.find(item => item.id === provider)!;
  const code = useMemo(() => extractCode([...messages].reverse().find(message => message.role === "assistant")?.content || ""), [messages]);

  function changeProvider(next: AIProvider) {
    setProvider(next);
    setModel(providerOptions.find(item => item.id === next)?.model || "");
    setError("");
  }

  async function sendMessage() {
    const text = prompt.trim();
    if (!text || busy) return;
    if (!apiKey.trim() || !model.trim()) {
      setError("Informe a chave de API e o identificador do modelo.");
      return;
    }
    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setPrompt("");
    setBusy(true);
    setError("");
    try {
      const answer = await requestAgent({
        provider, apiKey, model, role, messages: nextMessages,
        project, datasets, includeSample, customEndpoint
      });
      setMessages(current => [...current, { role: "assistant", content: answer }]);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Falha ao consultar o agente.";
      setError(message.includes("Failed to fetch")
        ? "Não foi possível conectar. Verifique sua conexão, CORS do provedor e endpoint. Para produção, prefira um proxy backend próprio."
        : message);
    } finally {
      setBusy(false);
    }
  }

  function downloadCode() {
    if (!code) return;
    const url = URL.createObjectURL(new Blob([code], { type: "text/plain;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "kagglepilot-generated.py";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return <section className="agents-workspace">
    <div className="privacy agent-warning"><ShieldAlert size={18}/><div><b>Chaves e privacidade</b><span>A chave fica apenas na memória desta tela e não é gravada no IndexedDB. Porém, chamadas diretas pelo navegador expõem a chave ao ambiente do navegador e ao provedor. Use uma chave restrita, com limite de gastos. Para produção/uso compartilhado, configure um backend proxy seguro. A API é cobrada separadamente da assinatura ChatGPT/Claude etc.</span></div></div>
    <div className="panel agent-config">
      <div className="agent-section-title"><Sparkles size={17}/><b>Conectar modelo de IA</b></div>
      <div className="agent-grid">
        <label className="field"><span>Provedor</span><select value={provider} onChange={event => changeProvider(event.target.value as AIProvider)}>{providerOptions.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}</select></label>
        <label className="field"><span>Modelo (ID da API)</span><input value={model} onChange={event => setModel(event.target.value)} placeholder="Informe o identificador do modelo"/></label>
        <label className="field agent-key"><span>Chave de API</span><div className="key-input"><KeyRound size={15}/><input type={showKey ? "text" : "password"} autoComplete="off" value={apiKey} onChange={event => setApiKey(event.target.value)} placeholder="Cole sua chave de API"/><button type="button" className="ghost" onClick={() => setShowKey(value => !value)}>{showKey ? "Ocultar" : "Exibir"}</button></div></label>
        {provider === "custom" && <label className="field"><span>Endpoint HTTPS compatível com Chat Completions</span><input value={customEndpoint} onChange={event => setCustomEndpoint(event.target.value)} placeholder="https://seu-provedor/v1/chat/completions"/></label>}
      </div>
      <div className="agent-provider-footer"><span>Chave criada no painel do provedor:</span>{selectedProvider.keyUrl ? <a href={selectedProvider.keyUrl} target="_blank" rel="noreferrer">Abrir painel ↗</a> : <span>Informe endpoint e chave do seu serviço.</span>}</div>
    </div>

    <div className="panel agent-config">
      <div className="agent-section-title"><Bot size={17}/><b>Escolha seu agente especialista</b></div>
      <div className="agent-role-grid">{roles.map(item => <button type="button" key={item.id} className={role === item.id ? "agent-role selected" : "agent-role"} onClick={() => setRole(item.id)}><b>{item.label}</b><small>{item.description}</small></button>)}</div>
      <label className="agent-sample"><input type="checkbox" checked={includeSample} onChange={event => setIncludeSample(event.target.checked)}/><span><b>Incluir amostra dos dados no contexto</b><small>Envia até 10 linhas e 4 KB de cada CSV importado ao provedor. Desmarcado, envia somente nomes, dimensões e colunas.</small></span></label>
    </div>

    <div className="panel agent-chat">
      <div className="agent-chat-head"><div><div className="agent-section-title"><MessageSquare size={17}/><b>Assistente de desenvolvimento</b></div><small>{project.name} · {datasets.length} dataset(s) no contexto</small></div><button type="button" className="secondary" onClick={() => { setMessages([]); setError(""); }} disabled={busy}><Trash2 size={14}/> Limpar conversa</button></div>
      <div className="agent-messages" aria-live="polite">
        {!messages.length && <div className="agent-empty"><WandSparkles size={28}/><b>O que vamos construir hoje?</b><span>Peça para criar um pipeline, escrever código Python, estruturar um notebook, revisar um modelo ou investigar problemas de validação.</span><div className="agent-suggestions">{["Crie um baseline robusto para esta competição.","Analise o schema dos dados e proponha um plano de EDA.","Gere um pipeline com validação adequada e prevenção de leakage.","Revise meu código e sugira melhorias de performance."].map(item => <button type="button" key={item} className="secondary" onClick={() => setPrompt(item)}>{item}</button>)}</div></div>}
        {messages.map((message, index) => <article key={index} className={"agent-message " + message.role}><b>{message.role === "user" ? "Você" : selectedProvider.label + " · " + roles.find(item => item.id === role)?.label}</b><pre>{message.content}</pre>{message.role === "assistant" && extractCode(message.content) && <div className="agent-code-actions"><button type="button" className="secondary" onClick={() => onInsertCode(extractCode(message.content))}><WandSparkles size={14}/> Inserir código no editor Python</button><button type="button" className="secondary" onClick={() => {const url=URL.createObjectURL(new Blob([extractCode(message.content)],{type:"text/plain"}));const a=document.createElement("a");a.href=url;a.download="kagglepilot-code.py";a.click();URL.revokeObjectURL(url);}}><Download size={14}/> Baixar código</button><button type="button" className="ghost" onClick={() => void navigator.clipboard?.writeText(extractCode(message.content))}><Copy size={14}/></button></div>}</article>)}
        {busy && <div className="agent-loading"><LoaderCircle size={16} className="spin"/> O agente está analisando o contexto e preparando a resposta…</div>}
      </div>
      {error && <div className="error agent-error">{error}</div>}
      <div className="agent-compose"><textarea value={prompt} onChange={event => setPrompt(event.target.value)} onKeyDown={event => {if(event.key === "Enter" && !event.shiftKey){event.preventDefault();void sendMessage();}}} placeholder="Descreva o código, análise ou estrutura que deseja criar… (Enter envia, Shift+Enter quebra linha)" rows={3}/><button type="button" className="primary" disabled={busy || !prompt.trim()} onClick={() => void sendMessage()}>{busy ? <LoaderCircle size={16} className="spin"/> : <Send size={16}/>} Enviar</button></div>
      <small className="agent-footnote">O agente não acessa o Kaggle automaticamente nem executa o código gerado. Revise, teste no editor ou notebook e confira as regras da competição antes de submeter.</small>
    </div>
  </section>;
}

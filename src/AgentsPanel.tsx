import { useEffect, useState } from "react";
import { Bot, Copy, Download, KeyRound, LoaderCircle, LockKeyhole, MessageSquare, Send, ShieldAlert, Sparkles, Trash2, WandSparkles, Plus, Save, Check } from "lucide-react";
import type { Dataset, Project } from "./db";
import { extractCode, extractPythonCode, requestAgent, hasSavedAIVault, unlockAIVault, saveAIVault, deleteAIVault, type SavedAIConnection, type AgentRole, type AIProvider, type ChatMessage } from "./agents";

interface Props {
  project: Project;
  datasets: Dataset[];
  onInsertCode: (code: string) => void;
}

const providerOptions: Array<{ id: AIProvider; label: string; model: string; keyUrl: string }> = [
  { id: "openai", label: "OpenAI / ChatGPT API", model: "gpt-6.2-sol", keyUrl: "https://platform.openai.com/api-keys" },
  { id: "gemini", label: "Google Gemini", model: "gemini-3.8-flash", keyUrl: "https://aistudio.google.com/app/apikey" },
  { id: "claude", label: "Anthropic Claude", model: "claude-sonnet-5-6", keyUrl: "https://console.anthropic.com/settings/keys" },
  { id: "deepseek", label: "DeepSeek", model: "deepseek-flash", keyUrl: "https://platform.deepseek.com/api_keys" },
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
  const [vaultPassword, setVaultPassword] = useState("");
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const [vaultExists, setVaultExists] = useState(hasSavedAIVault);
  const [connections, setConnections] = useState<SavedAIConnection[]>([]);
  const [selectedConnectionId, setSelectedConnectionId] = useState("");
  const [connectionName, setConnectionName] = useState("");
  const [vaultError, setVaultError] = useState("");
  const [vaultNotice, setVaultNotice] = useState("");
  const selectedProvider = providerOptions.find(item => item.id === provider)!;
  const selectedConnection = connections.find(item => item.id === selectedConnectionId);
  useEffect(() => { if (!vaultUnlocked) return; const timeout = window.setTimeout(() => { setVaultUnlocked(false); setConnections([]); setApiKey(""); setSelectedConnectionId(""); setVaultPassword(""); }, 15 * 60 * 1000); return () => window.clearTimeout(timeout); }, [vaultUnlocked, selectedConnectionId]);

  async function unlockVault() {
    if (vaultPassword.length < 10) { setVaultError("Use uma senha com pelo menos 10 caracteres."); return; }
    try {
      const saved = vaultExists ? await unlockAIVault(vaultPassword) : [];
      if (!vaultExists) await saveAIVault(vaultPassword, []);
      setConnections(saved); setVaultUnlocked(true); setVaultExists(true); setVaultError(""); setVaultNotice(vaultExists ? "Cofre desbloqueado." : "Cofre seguro criado.");
    } catch (cause) { setVaultError(cause instanceof Error ? cause.message : "Não foi possível abrir o cofre."); }
  }
  async function persistConnections(next: SavedAIConnection[]): Promise<boolean> {
    try {
      await saveAIVault(vaultPassword, next);
      setConnections(next);
      setVaultError("");
      setVaultNotice("Conexão salva com sucesso e criptografada neste navegador.");
      return true;
    } catch (cause) {
      setVaultError(cause instanceof Error ? `Falha ao salvar: ${cause.message}` : "Falha ao salvar o cofre neste navegador.");
      setVaultNotice("");
      return false;
    }
  }
  function loadConnection(connection: SavedAIConnection) {
    setSelectedConnectionId(connection.id); setProvider(connection.provider); setModel(connection.model); setApiKey(connection.apiKey); setCustomEndpoint(connection.customEndpoint); setConnectionName(connection.name); setError("");
  }
  async function saveConnection() {
    if (!vaultUnlocked) { setVaultError("Desbloqueie o cofre antes de salvar."); return; }
    if (!apiKey.trim() || !model.trim() || !connectionName.trim()) { setVaultError("Informe nome, modelo e chave de API."); return; }
    if (provider === "custom" && !customEndpoint.trim().toLowerCase().startsWith("https://")) { setVaultError("O endpoint personalizado deve usar HTTPS."); return; }
    const id = selectedConnectionId || crypto.randomUUID();
    const next: SavedAIConnection = { id, name: connectionName.trim(), provider, model: model.trim(), apiKey: apiKey.trim(), customEndpoint: customEndpoint.trim(), updatedAt: Date.now() };
    const saved = await persistConnections(selectedConnectionId ? connections.map(item => item.id === id ? next : item) : [...connections, next]);
    if (saved) setSelectedConnectionId(id);
  }
  async function removeConnection(id: string) {
    const next = connections.filter(item => item.id !== id); await persistConnections(next);
    if (selectedConnectionId === id) { setSelectedConnectionId(""); setApiKey(""); setConnectionName(""); }
  }

  function changeProvider(next: AIProvider) {
    setProvider(next);
    setSelectedConnectionId("");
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

  return <section className="agents-workspace">
    <div className="privacy agent-warning"><ShieldAlert size={18}/><div><b>Segurança das credenciais</b><span>As chaves salvas ficam criptografadas neste navegador (AES-256-GCM). Use uma senha mestra forte e não a perca: não há recuperação. A criptografia local não substitui um backend proxy; chamadas diretas ainda expõem a chave ao navegador e ao provedor. API cobrada separadamente das assinaturas ChatGPT/Claude etc.</span></div></div>
    <div className="panel agent-config">
      <div className="agent-section-title"><Sparkles size={17}/><b>Conectar modelo de IA</b></div>
      <div className="ai-vault">
        <div className="ai-vault-head"><div><LockKeyhole size={18}/><div><b>Cofre de conexões</b><small>Guarde várias chaves, uma para cada conta ou provedor.</small></div></div><span className={vaultUnlocked ? "vault-status unlocked" : "vault-status"}>{vaultUnlocked ? "Desbloqueado" : "Bloqueado"}</span></div>
        {!vaultUnlocked ? <div className="vault-unlock"><label className="field"><span>{vaultExists ? "Senha do cofre" : "Crie uma senha mestra"}</span><input type="password" autoComplete="new-password" value={vaultPassword} onChange={event => setVaultPassword(event.target.value)} placeholder="Mínimo de 10 caracteres"/></label><button type="button" className="primary" onClick={() => void unlockVault()}><LockKeyhole size={15}/>{vaultExists ? "Desbloquear cofre" : "Criar cofre"}</button><small>A senha não é enviada nem armazenada. As chaves são criptografadas com AES-256-GCM no navegador.</small></div> : <>
          <div className="saved-connections">{connections.map(item => <div className={"saved-connection " + (selectedConnectionId === item.id ? "active" : "")} key={item.id}><button type="button" className="connection-select" onClick={() => loadConnection(item)}><span><b>{item.name}</b><small>{providerOptions.find(option => option.id === item.provider)?.label} · {item.model}</small></span>{selectedConnectionId === item.id && <Check size={16}/>}</button><button type="button" className="icon-danger" title="Excluir conexão" onClick={() => void removeConnection(item.id)}><Trash2 size={15}/></button></div>)}{!connections.length && <p className="vault-empty">Nenhuma conexão salva. Configure abaixo e clique em “Salvar conexão”.</p>}</div>
          <div className="vault-actions"><button type="button" className="secondary" onClick={() => { setSelectedConnectionId(""); setProvider("openai"); setModel(providerOptions[0].model); setApiKey(""); setCustomEndpoint(""); setConnectionName(""); }}><Plus size={15}/> Nova conexão</button><button type="button" className="ghost" onClick={() => { setVaultUnlocked(false); setConnections([]); setApiKey(""); setSelectedConnectionId(""); setVaultPassword(""); }}>Bloquear cofre</button><button type="button" className="ghost danger-text" onClick={() => { if (window.confirm("Excluir permanentemente todas as conexões salvas neste navegador?")) { deleteAIVault(); setVaultExists(false); setVaultUnlocked(false); setConnections([]); setApiKey(""); setVaultPassword(""); } }}>Apagar cofre</button></div>
        </>}
        {vaultError && <p className="vault-error">{vaultError}</p>}{vaultNotice && <p className="vault-notice">{vaultNotice}</p>}
      </div>
      <div className="agent-grid">
        <label className="field"><span>Nome da conexão</span><input value={connectionName} onChange={event => setConnectionName(event.target.value)} placeholder="Ex.: OpenAI pessoal, Gemini trabalho"/></label>
        <label className="field"><span>Provedor</span><select value={provider} onChange={event => changeProvider(event.target.value as AIProvider)}>{providerOptions.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}</select></label>
        <label className="field"><span>Modelo (ID da API)</span><input value={model} onChange={event => setModel(event.target.value)} placeholder="Informe o identificador do modelo"/></label>
        <label className="field agent-key"><span>Chave de API</span><div className="key-input"><KeyRound size={15}/><input type={showKey ? "text" : "password"} autoComplete="off" value={apiKey} onChange={event => setApiKey(event.target.value)} placeholder="Cole sua chave de API"/><button type="button" className="ghost" onClick={() => setShowKey(value => !value)}>{showKey ? "Ocultar" : "Exibir"}</button></div></label>
        {provider === "custom" && <label className="field"><span>Endpoint HTTPS compatível com Chat Completions</span><input value={customEndpoint} onChange={event => setCustomEndpoint(event.target.value)} placeholder="https://seu-provedor/v1/chat/completions"/></label>}
      </div>
      <div className="vault-save-row"><button type="button" className="primary" onClick={() => void saveConnection()} disabled={!vaultUnlocked}><Save size={15}/>{selectedConnectionId ? "Atualizar conexão" : "Salvar conexão"}</button><span>{!vaultUnlocked ? "Desbloqueie o cofre para habilitar o salvamento." : selectedConnection ? "Editando conexão salva." : "Informe um nome, provedor, modelo e chave para salvar."}</span></div>
      <div className="agent-provider-footer"><span>Chave criada no painel do provedor:</span>{selectedProvider.keyUrl ? <a href={selectedProvider.keyUrl} target="_blank" rel="noreferrer">Abrir painel ↗</a> : <span>Informe endpoint e chave do seu serviço.</span>}</div>
    </div>

    <div className="panel agent-config">
      <div className="agent-section-title"><Bot size={17}/><b>Escolha seu agente especialista</b></div>
      <div className="agent-role-grid">{roles.map(item => <button type="button" key={item.id} className={role === item.id ? "agent-role selected" : "agent-role"} onClick={() => setRole(item.id)}><b>{item.label}</b><small>{item.description}</small></button>)}</div>
      <label className="agent-sample"><input type="checkbox" checked={includeSample} onChange={event => setIncludeSample(event.target.checked)}/><span><b>Incluir amostra dos dados no contexto</b><small>Envia um trecho de até 4 KB por arquivo (até 10 linhas para CSV/TXT) ao provedor. JSON pode ser enviado parcialmente. Desmarcado, envia somente nomes, dimensões e colunas.</small></span></label>
    </div>

    <div className="panel agent-chat">
      <div className="agent-chat-head"><div><div className="agent-section-title"><MessageSquare size={17}/><b>Assistente de desenvolvimento</b></div><small>{project.name} · {datasets.length} dataset(s) no contexto</small></div><button type="button" className="secondary" onClick={() => { setMessages([]); setError(""); }} disabled={busy}><Trash2 size={14}/> Limpar conversa</button></div>
      <div className="agent-messages" aria-live="polite">
        {!messages.length && <div className="agent-empty"><WandSparkles size={28}/><b>O que vamos construir hoje?</b><span>Peça para criar um pipeline, escrever código Python, estruturar um notebook, revisar um modelo ou investigar problemas de validação.</span><div className="agent-suggestions">{["Crie um baseline robusto para esta competição.","Analise o schema dos dados e proponha um plano de EDA.","Gere um pipeline com validação adequada e prevenção de leakage.","Revise meu código e sugira melhorias de performance."].map(item => <button type="button" key={item} className="secondary" onClick={() => setPrompt(item)}>{item}</button>)}</div></div>}
        {messages.map((message, index) => <article key={index} className={"agent-message " + message.role}><b>{message.role === "user" ? "Você" : selectedProvider.label + " · " + roles.find(item => item.id === role)?.label}</b><pre>{message.content}</pre>{message.role === "assistant" && extractCode(message.content) && <div className="agent-code-actions">{extractPythonCode(message.content) && <button type="button" className="secondary" onClick={() => onInsertCode(extractPythonCode(message.content))}><WandSparkles size={14}/> Inserir Python no editor</button>}<button type="button" className="secondary" onClick={() => {const url=URL.createObjectURL(new Blob([message.content],{type:"text/markdown"}));const a=document.createElement("a");a.href=url;a.download="kagglepilot-resposta.md";a.click();URL.revokeObjectURL(url);}}><Download size={14}/> Baixar resposta</button><button type="button" className="ghost" onClick={() => void navigator.clipboard?.writeText(message.content)}><Copy size={14}/></button></div>}</article>)}
        {busy && <div className="agent-loading"><LoaderCircle size={16} className="spin"/> O agente está analisando o contexto e preparando a resposta…</div>}
      </div>
      {error && <div className="error agent-error">{error}</div>}
      <div className="agent-compose"><textarea value={prompt} onChange={event => setPrompt(event.target.value)} onKeyDown={event => {if(event.key === "Enter" && !event.shiftKey){event.preventDefault();void sendMessage();}}} placeholder="Descreva o código, análise ou estrutura que deseja criar… (Enter envia, Shift+Enter quebra linha)" rows={3}/><button type="button" className="primary" disabled={busy || !prompt.trim()} onClick={() => void sendMessage()}>{busy ? <LoaderCircle size={16} className="spin"/> : <Send size={16}/>} Enviar</button></div>
      <small className="agent-footnote">O agente não acessa o Kaggle automaticamente nem executa o código gerado. Revise, teste no editor ou notebook e confira as regras da competição antes de submeter.</small>
    </div>
  </section>;
}

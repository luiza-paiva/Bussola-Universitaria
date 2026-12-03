const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function apiGet(caminho) {
  const resposta = await fetch(`${API_URL}${caminho}`);
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    throw new Error(dados.detail || "Erro ao consultar a API.");
  }
  return dados;
}

export async function apiPost(caminho, corpo) {
  const resposta = await fetch(`${API_URL}${caminho}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });

  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    throw new Error(dados.detail || "Erro ao enviar dados para a API.");
  }
  return dados;
}

export async function apiPut(caminho, corpo) {
  const resposta = await fetch(`${API_URL}${caminho}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });

  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    throw new Error(dados.detail || "Erro ao atualizar dados na API.");
  }
  return dados;
}
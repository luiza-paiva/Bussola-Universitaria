const API_URL = "http://localhost:8000";

async function tratarResposta(resposta) {
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    throw new Error(dados.detail || "Erro na comunicação com o servidor.");
  }
  return dados;
}

export async function apiGet(rota) {
  const resposta = await fetch(`${API_URL}${rota}`);
  return tratarResposta(resposta);
}

export async function apiPost(rota, corpo) {
  const resposta = await fetch(`${API_URL}${rota}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });
  return tratarResposta(resposta);
}

export async function apiPut(rota, corpo) {
  const resposta = await fetch(`${API_URL}${rota}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });
  return tratarResposta(resposta);
}

export async function apiDelete(rota) {
  const resposta = await fetch(`${API_URL}${rota}`, {
    method: "DELETE",
  });
  return tratarResposta(resposta);
}

export async function apiUpload(rota, arquivo) {
  const formData = new FormData();
  formData.append("arquivo", arquivo);

  const resposta = await fetch(`${API_URL}${rota}`, {
    method: "POST",
    body: formData,
  });
  return tratarResposta(resposta);
}
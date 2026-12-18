/*
 * Publicações do site.
 *
 * Para adicionar uma publicação, copie o modelo abaixo e cole no início da lista
 * (as mais recentes aparecem primeiro pela data).
 *
 * Campos:
 *   id:         identificador curto, sem espaços ou acentos (usado no link direto)
 *   titulo:     título da publicação
 *   data:       data no formato "AAAA-MM-DD"
 *   categoria:  etiqueta curta (ex.: "Apuração", "Documento", "Editorial")
 *   resumo:     frase de resumo
 *   texto:      lista de parágrafos (texto simples, sem HTML)
 *   links:      lista de { rotulo, url }
 *   videos:     lista de { titulo, youtube: "ID_DO_VIDEO" }
 *               ou { titulo, arquivo: "midia/video.mp4" }
 *               ou { titulo, url: "https://..." }
 *   documentos: lista de { rotulo, url }
 *
 * Dica: para o YouTube, use só o ID do vídeo.
 * Ex.: https://www.youtube.com/watch?v=abc123XYZ  ->  youtube: "abc123XYZ"
 */
window.POSTS = [
  {
    id: "por-que-este-espaco-existe",
    titulo: "Por que este espaço existe",
    data: "2026-12-18",
    categoria: "Editorial",
    resumo: "Um espaço independente para reunir fatos, documentos e mobilização sobre a UNIOESTE — com apuração, direito de resposta e respeito à lei.",
    texto: [
      "Este site nasceu de uma constatação simples: informações sobre problemas na universidade muitas vezes circulam em mensagens soltas, prints e conversas que desaparecem. Nosso objetivo é dar permanência e organização a esses fatos.",
      "Não publicamos acusações sem apuração nem ataques pessoais. Cada publicação deve indicar fontes, documentos ou evidências, separar o que é fato do que é interpretação e abrir espaço para o contraditório.",
      "O anonimato aqui serve para proteger quem fala e quem apura, não para evitar responsabilidade. O coletivo mantém um processo editorial interno, corrige erros e publica direito de resposta."
    ],
    links: [
      { rotulo: "Política editorial e de privacidade", url: "politica.html" }
    ],
    videos: [],
    documentos: []
  }
];

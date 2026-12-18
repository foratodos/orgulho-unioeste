/*
 * Configuração do site — edite este arquivo para ativar os links externos.
 * Depois de publicar no GitHub Pages, preencha "urlPublica" com o endereço final
 * (ex.: "https://usuario.github.io/nome-do-repositorio/").
 */
window.SITE_CONFIG = {
  // Endereço público do site (usado nos botões de compartilhar).
  // Se ficar vazio, o site usa o endereço da página atual.
  urlPublica: "https://foratodos.github.io/orgulho-unioeste/",

  // Abaixo-assinado dinâmico via Supabase (recomendado).
  // Passo a passo no README.md ("Abaixo-assinado dinâmico").
  // Cole a Project URL e a chave PÚBLICA (anon / publishable). Nunca use a
  // chave service_role/secret aqui: ela dá acesso total ao banco.
  // Se deixar vazio, o site cai no link externo "urlAbaixoAssinado".
  supabaseUrl: "https://xkcdihjjfjxexqrlelcr.supabase.co",
  supabaseAnonKey: "sb_publishable_8fDPAEiEkRYJAC_OXsaiyQ_PKJInWd9",

  // Link do formulário externo do abaixo-assinado (alternativa ao Supabase:
  // Google Forms, Tally etc.). Usado só quando o Supabase não está configurado.
  // Deixe vazio para exibir "Em breve".
  urlAbaixoAssinado: "",

  // Link do formulário externo para envio anônimo de depoimentos.
  // Deixe vazio para exibir "Em breve".
  urlEnvioDepoimento: "",

  // E-mail de contato para direito de resposta, correções e privacidade (opcional).
  emailContato: "",

  // Contador manual exibido no modo de link externo (0 = não exibe).
  // Não é usado quando o abaixo-assinado dinâmico (Supabase) está ativo.
  assinaturasAtuais: 0,

  // Textos usados ao compartilhar o site.
  tituloCompartilhamento: "Orguho de ser UNIOESTE",
  textoCompartilhamento: "Transparência e apuração sobre a UNIOESTE: fatos, documentos e mobilização."
};

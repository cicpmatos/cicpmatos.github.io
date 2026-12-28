/** Public editor configuration. Credentials belong only in the OAuth service. */
export function createCmsConfig(authOrigin) {
  const origin = new URL(authOrigin);
  if (
    origin.protocol !== "https:" ||
    origin.username ||
    origin.password ||
    origin.pathname !== "/" ||
    origin.search ||
    origin.hash
  ) {
    throw new Error("O serviço de acesso precisa de uma origem HTTPS válida.");
  }

  return {
    load_config_file: false,
    locale: "pt",
    backend: {
      name: "github",
      repo: "cicpmatos/cicpmatos.github.io",
      branch: "main",
      base_url: origin.origin,
      auth_endpoint: "auth",
      auth_scope: "public_repo",
      site_domain: "caiomatos.com.br",
      squash_merges: true,
    },
    publish_mode: "editorial_workflow",
    media_folder: "assets/uploads",
    public_folder: "/assets/uploads",
    site_url: "https://caiomatos.com.br",
    display_url: "https://caiomatos.com.br",
    show_preview_links: false,
    slug: { encoding: "ascii", clean_accents: true, sanitize_replacement: "-" },
    collections: [
      {
        name: "posts",
        label: "Artigos e histórias",
        label_singular: "Post",
        description: "Textos técnicos e pessoais. Salve como rascunho, revise e publique quando estiver pronto. Rascunhos no GitHub são públicos.",
        folder: "content/posts",
        create: true,
        delete: false,
        extension: "md",
        format: "frontmatter",
        slug: "{{fields.slug}}",
        summary: "{{title}} · {{category}}",
        sortable_fields: ["title", "date", "category"],
        view_groups: [
          { label: "Tema", field: "category" },
        ],
        fields: [
          { label: "Título", name: "title", widget: "string", hint: "Uma frase clara que diga o que o leitor vai encontrar." },
          { label: "Resumo", name: "description", widget: "text", hint: "Uma ou duas frases para a lista de artigos e os resultados de busca." },
          {
            label: "Endereço do post",
            name: "slug",
            widget: "string",
            pattern: ["^(?!index$)[a-z0-9]+(?:-[a-z0-9]+)*$", "Use letras minúsculas sem acento, números e hífens. O nome index é reservado."],
            hint: "Exemplo: python-ambientes-virtuais. Deve ser único. Depois de publicar, mantenha este endereço para preservar os links compartilhados.",
          },
          {
            label: "Tema",
            name: "category",
            widget: "select",
            options: ["Python", "PostgreSQL", "Power BI", "Engenharia de Dados", "Pessoal"],
          },
          {
            label: "Seção em Além dos dados", name: "personal_section", widget: "select",
            options: ["Teologia", "Livros e ideias", "Xadrez"], required: false,
            hint: "Para textos do tema Pessoal. Se deixar em branco, o texto aparece em Outros.",
          },
          {
            label: "Gênero do texto pessoal", name: "genre", widget: "select",
            options: ["Poema", "Reflexão"], required: false,
            hint: "Escolha o filtro do texto em Além dos dados, se aplicável.",
          },
          {
            label: "Data do post",
            name: "date",
            widget: "datetime",
            format: "YYYY-MM-DD",
            date_format: "YYYY-MM-DD",
            time_format: false,
            default: "{{now}}",
            required: false,
            hint: "Data exibida no artigo. Não agenda a publicação automática. Posts antigos sem data podem manter este campo vazio.",
          },
          {
            label: "Imagem de capa",
            name: "image",
            widget: "image",
            required: false,
            choose_url: false,
            media_library: { config: { max_file_size: 5242880 } },
            hint: "Opcional. Use JPEG, PNG, WebP ou GIF, com até 5 MB. Envie apenas imagens que você pode publicar. Outros formatos não passam na verificação do site.",
          },
          {
            label: "Descrição da imagem",
            name: "image_alt",
            widget: "string",
            required: false,
            hint: "Descreva a informação visual para quem usa leitor de tela. Preencha quando incluir uma capa.",
          },
          {
            label: "Vídeo do YouTube",
            name: "youtube_url",
            widget: "string",
            required: false,
            hint: "Opcional. Cole o link do vídeo para exibir o player no fim do artigo.",
          },
          {
            label: "Repositório do exemplo",
            name: "repository",
            widget: "string",
            required: false,
            pattern: ["^https://github\\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+(?:/[^\\s]*)?$", "Cole o endereço completo de um repositório no GitHub, começando com https://github.com/."],
            hint: "Opcional. O link aparecerá junto ao artigo.",
          },
          {
            label: "Links de apoio",
            label_singular: "Link",
            name: "links",
            widget: "list",
            required: false,
            default: [],
            collapsed: true,
            summary: "{{fields.label}}",
            fields: [
              { label: "Nome do link", name: "label", widget: "string" },
              { label: "Endereço", name: "url", widget: "string", pattern: ["^https://[^\\s]+$", "Use um endereço completo começando com https://."] },
            ],
          },
          {
            label: "Texto",
            name: "body",
            widget: "markdown",
            hint: "Use subtítulos, listas, imagens e blocos de código. Comece direto pelo texto: o título já aparece no topo do artigo. HTML incorporado não é executado no site.",
          },
        ],
      },
      {
        name: "cases",
        label: "Cases e soluções",
        label_singular: "Case",
        description: "Relatos profissionais com contexto, arquitetura, tecnologias e resultados. Evite informações internas, números restritos e imagens confidenciais. Rascunhos do repositório público podem ser acessados.",
        folder: "content/cases",
        create: true,
        delete: false,
        extension: "md",
        format: "frontmatter",
        slug: "{{fields.slug}}",
        summary: "{{title}} · {{area}}",
        sortable_fields: ["title", "date"],
        fields: [
          { label: "Título do case", name: "title", widget: "string" },
          { label: "Resumo", name: "description", widget: "text", hint: "Descreva o problema, a intervenção e a finalidade, sem dados internos." },
          {
            label: "Endereço do case", name: "slug", widget: "string",
            pattern: ["^(?!index$)[a-z0-9]+(?:-[a-z0-9]+)*$", "Use minúsculas sem acento, números e hífens."],
            hint: "Exemplo: automacao-relatorios-portfolio. Depois de publicar, preserve este endereço."
          },
          { label: "Área ou contexto", name: "area", widget: "string", hint: "Exemplo: Governança de TI. Evite nomes de clientes se não tiver autorização." },
          { label: "Minha atuação", name: "role", widget: "string", hint: "Descreva sua participação efetiva no trabalho." },
          {
            label: "Tecnologias usadas", label_singular: "Tecnologia",
            name: "technologies", widget: "list", allow_add: true,
            hint: "Liste somente tecnologias realmente utilizadas. Entre 1 e 16."
          },
          {
            label: "Antes: etapas da arquitetura", name: "before_steps",
            widget: "list", required: false, allow_add: true,
            hint: "Opcional. Preencha entre 2 e 6 etapas e também o campo Depois para criar um diagrama ilustrativo."
          },
          {
            label: "Depois: etapas da arquitetura", name: "after_steps",
            widget: "list", required: false, allow_add: true,
            hint: "Opcional. Preencha entre 2 e 6 etapas. Não coloque sistemas, endereços ou configurações restritas."
          },
          {
            label: "Imagem de capa", name: "image", widget: "image", required: false, choose_url: false,
            media_library: { config: { max_file_size: 5242880 } },
            hint: "Opcional. JPG, PNG, WebP ou GIF de até 5 MB. Use somente imagens autorizadas e sem dados sensíveis."
          },
          { label: "Descrição da capa", name: "image_alt", widget: "string", required: false },
          {
            label: "Data do relato", name: "date", widget: "datetime",
            format: "YYYY-MM-DD", date_format: "YYYY-MM-DD", time_format: false,
            required: false, hint: "Opcional. Não representa a data de conclusão do projeto."
          },
          {
            label: "Referências públicas", name: "links", widget: "list", required: false, default: [],
            collapsed: true, summary: "{{fields.label}}",
            fields: [
              { label: "Nome do link", name: "label", widget: "string" },
              { label: "URL", name: "url", widget: "string", pattern: ["^https://[^\\s]+$", "Use uma URL HTTPS completa."] }
            ]
          },
          {
            label: "Relato e imagens", name: "body", widget: "markdown",
            hint: "Organize em Contexto, Problemas, Arquitetura, Implementação, Ganhos e Aprendizados. Insira imagens com o editor Markdown. HTML inserido no texto não é executado."
          }
        ]
      },
      {
        name: "videos",
        label: "Vídeos",
        label_singular: "Vídeo",
        description: "Cadastre o link do YouTube para exibir um player na seção Vídeos. Rascunhos no GitHub são públicos.",
        folder: "content/videos",
        create: true,
        delete: false,
        extension: "md",
        format: "frontmatter",
        slug: "{{fields.slug}}",
        summary: "{{title}} · {{category}}",
        sortable_fields: ["title", "date", "category"],
        view_groups: [{ label: "Tema", field: "category" }],
        fields: [
          { label: "Título", name: "title", widget: "string", hint: "O assunto ou a pergunta que o vídeo resolve." },
          { label: "Descrição", name: "description", widget: "text", hint: "Um resumo curto para acompanhar o player na lista de vídeos." },
          {
            label: "Endereço do vídeo no site", name: "slug", widget: "string",
            pattern: ["^(?!index$)[a-z0-9]+(?:-[a-z0-9]+)*$", "Use letras minúsculas sem acento, números e hífens. O nome index é reservado."],
            hint: "Exemplo: python-primeiro-csv. Depois de publicar, preserve este endereço.",
          },
          { label: "Tema", name: "category", widget: "select", options: ["Python", "PostgreSQL", "Power BI", "Engenharia de Dados", "Pessoal"] },
          {
            label: "Link do YouTube", name: "youtube_url", widget: "youtube-url",
            hint: "Cole o endereço de Compartilhar no YouTube. O vídeo precisa permitir incorporação. O player aparece no site após publicar; parâmetros de tempo e compartilhamento são ignorados.",
          },
          {
            label: "Data do vídeo", name: "date", widget: "datetime", format: "YYYY-MM-DD", date_format: "YYYY-MM-DD", time_format: false,
            default: "{{now}}", required: false, hint: "Data exibida no site. Não agenda a publicação automática.",
          },
          {
            label: "Notas e materiais de apoio", name: "body", widget: "markdown", required: false,
            hint: "Opcional: explicações, código e links para artigos ou repositórios. Aparecem na página individual do vídeo. HTML não é executado.",
          },
        ],
      },
    ],
  };
}

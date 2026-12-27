import { z } from "zod";
import { themeSchema } from "@/lib/theme";
import { localeSchema, type Locale } from "@/lib/locale";

export {
  alternatePath,
  defaultLocale,
  htmlLang,
  localePath,
  locales,
  localeSchema,
  localizedPathSchema,
  ogLocale,
  type Locale,
  type LocalizedPath,
} from "@/lib/locale";

const text = z.string().min(1);

export const projectEntrySchema = z
  .object({
    name: text,
    description: text,
    href: z.url(),
    linkLabel: text,
    docsHref: z.url().optional(),
    docsLabel: text.optional(),
  })
  .refine((entry) => (entry.docsHref === undefined) === (entry.docsLabel === undefined), {
    message: "docsHref and docsLabel must be set together",
    path: ["docsLabel"],
  });
export type ProjectEntry = z.infer<typeof projectEntrySchema>;

export const dictionarySchema = z.object({
  site: z.object({ tagline: text }),
  nav: z.object({
    home: text,
    about: text,
    blog: text,
    projects: text,
    contact: text,
    ariaLabel: text,
    skipToContent: text,
    nextPage: text,
    edition: z.object({
      label: text,
      options: z.record(themeSchema, z.object({ name: text, label: text })),
    }),
    pictures: z.object({ pause: text, play: text }),
    turnPicture: text,
  }),
  switchToThisLocale: z.object({ label: text, ariaLabel: text }),
  home: z.object({
    headline: text,
    intro: text,
    seeProjects: text,
    contactMe: text,
    latestPosts: text,
    allPosts: text,
    featuredProjects: text,
    allProjects: text,
  }),
  about: z.object({
    title: text,
    description: text,
    skillsTitle: text,
    skills: z.object({
      languages: text,
      web: text,
      platform: text,
      devsecops: text,
      cloud: text,
      data_ai: text,
    }),
  }),
  blog: z.object({
    title: text,
    description: text,
    backToAll: text,
    tagDescription: z.custom<(tag: string) => string>((value) => typeof value === "function"),
    minRead: z.custom<(minutes: number) => string>((value) => typeof value === "function"),
  }),
  projects: z.object({
    title: text,
    description: text,
    featured: text,
    more: text,
    entries: z.array(projectEntrySchema),
    stats: z.object({ stars: text, updated: text }),
  }),
  contact: z.object({
    title: text,
    description: text,
  }),
  notFound: z.object({ title: text, description: text, home: text }),
  footer: z.object({ rightsReserved: text, rss: text, source: text, artCredit: text }),
});
export type Dictionary = z.infer<typeof dictionarySchema>;

const dictionaryData: Record<Locale, Dictionary> = {
  en: {
    site: { tagline: "DevSecOps & Platform Engineer" },
    nav: {
      home: "Home",
      about: "About",
      blog: "Blog",
      projects: "Projects",
      contact: "Contact",
      ariaLabel: "Main",
      skipToContent: "Skip to content",
      nextPage: "Next page",
      edition: {
        label: "Edition",
        options: {
          light: { name: "Print", label: "Print edition" },
          dark: { name: "Night", label: "Night edition" },
          comic: { name: "Comic", label: "Comic edition" },
        },
      },
      pictures: { pause: "Stop changing pictures", play: "Keep changing pictures" },
      turnPicture: "Show the other picture",
    },
    switchToThisLocale: { label: "EN", ariaLabel: "Read in English" },
    home: {
      headline: "I build the software and the platform it runs on.",
      intro: "Cláudio Carneiro, DevSecOps and platform engineer in Brazil.",
      seeProjects: "See projects",
      contactMe: "Contact me",
      latestPosts: "Latest posts",
      allPosts: "All posts",
      featuredProjects: "Projects",
      allProjects: "All projects",
    },
    about: {
      title: "About",
      description:
        "Experience, skills, education and publications — from particle-accelerator control systems to enterprise DevSecOps and platform engineering.",
      skillsTitle: "Skills",
      skills: {
        languages: "Languages",
        web: "Web & Frameworks",
        platform: "Platform",
        devsecops: "DevSecOps",
        cloud: "Cloud",
        data_ai: "Data & AI",
      },
    },
    blog: {
      title: "Blog",
      description: "Notes on platform engineering, DevSecOps, and building software.",
      backToAll: "Back to all posts",
      tagDescription: (tag) => `Posts tagged #${tag}.`,
      minRead: (minutes) => `${minutes} min read`,
    },
    projects: {
      title: "Projects",
      description:
        "Tools I build, and forks I take my own way: hardened, trimmed and fitted to how I work. The rest is at github.com/carneirofc.",
      featured: "Featured projects",
      more: "More projects",
      stats: { stars: "stars", updated: "updated" },
      entries: [
        {
          name: "deedlit.dev",
          description:
            "My portal, and the base for everything I host myself. After one sign-in it shows a card for each service on my Kubernetes cluster and whether it is up. Sign-in is by allow-list and rate limited, and every page behind it needs a session. Built with Next.js and my own component library.",
          href: "https://github.com/carneirofc/deedlit.dev.portal",
          linkLabel: "Source on GitHub",
        },
        {
          name: "Archiver Viewer",
          description:
            "A web page to search, plot and export the data in an EPICS Archiver Appliance. It began at CNPEM/LNLS for the Sirius accelerator, where it is in daily use, and I now continue it in my own repository. Links shared from older versions still open the same view. Written in React and TypeScript, with browser tests in CI.",
          href: "https://github.com/carneirofc/archiver-viewer-next",
          linkLabel: "Source on GitHub",
          docsHref: "https://carneirofc.github.io/archiver-viewer-next/",
          docsLabel: "Docs",
        },
        {
          name: "ComfyHelper",
          description:
            "A self-hosted library for the images I generate with ComfyUI and Automatic1111. It reads the prompt, settings and models stored in each file, so I can filter by them or search for similar images. The backend is a set of FastAPI services behind one gateway.",
          href: "https://github.com/carneirofc/deedlit.dev.ui",
          linkLabel: "Source on GitHub",
          docsHref: "https://carneirofc.github.io/deedlit.dev.ui/",
          docsLabel: "Docs",
        },
        {
          name: "@carneirofc/ui",
          description:
            "My React component library, with light and dark themes. deedlit.dev is built on it.",
          href: "https://github.com/carneirofc/deedlit.dev.ui/tree/master/deedlit.dev.ui",
          linkLabel: "Source on GitHub",
          docsHref: "https://carneirofc.github.io/deedlit.dev.ui/ui/storybook/",
          docsLabel: "Storybook",
        },
        {
          name: "carneirofc.github.io",
          description:
            "This site: a Next.js static export with a blog written in MDX, in two languages. It only goes to GitHub Pages when every check passes, and git hooks strip the metadata from its images.",
          href: "https://github.com/carneirofc/carneirofc.github.io",
          linkLabel: "Source on GitHub",
        },
        {
          name: "Seanime",
          description:
            "My fork of 5rahim's Seanime, a self-hosted media server for anime and manga: a Go server with a React web UI. I added OIDC login, a local manga library and ComicInfo metadata in CBZ chapters. I also hardened the server, made library matching about six times faster in its benchmark, and made the first page load 22 to 27% smaller.",
          href: "https://github.com/carneirofc/seanime",
          linkLabel: "Source on GitHub",
        },
        {
          name: "Qt Task Manager",
          description:
            "A task manager for Windows, written in PySide6. It shows live processes and connections, and has read-only scanners for disk cleanup, the registry and signs of threats. An optional MCP server lets an AI read the machine's live metrics.",
          href: "https://github.com/carneirofc/qttaskmanager",
          linkLabel: "Source on GitHub",
          docsHref: "https://carneirofc.github.io/qttaskmanager/",
          docsLabel: "Docs",
        },
        {
          name: "devops-utils",
          description:
            "A Python toolbox for the DevOps chores I kept repeating: masking Secrets in Kubernetes manifests, and handling Azure DevOps work items, builds and pull requests. The core has no dependencies; a CLI, a TUI, a Qt UI, an MCP server and a Claude Code plugin sit on top of it. It is on PyPI.",
          href: "https://github.com/carneirofc/devops-utils",
          linkLabel: "Source on GitHub",
          docsHref: "https://carneirofc.github.io/devops-utils/",
          docsLabel: "Docs",
        },
        {
          name: "Local LLM Translate",
          description:
            "A browser extension that translates pages with a llama-server on your own machine, so no text goes to a cloud API. It starts with headings and the text on screen, and can cache translations locally. A hard fork of Eldoprano's offline-browser-translate.",
          href: "https://github.com/carneirofc/offline-browser-translate",
          linkLabel: "Source on GitHub",
          docsHref: "https://addons.mozilla.org/en-GB/firefox/addon/local-llm-translator/",
          docsLabel: "Firefox add-on",
        },
        {
          name: "2D game experiments",
          description:
            "I'm learning game development by writing a C++23 sidescroller on raylib, without an engine. So far it has a data-oriented world, spatial-grid collision and a lot of squash and stretch.",
          href: "https://github.com/carneirofc/raylib-2d-game-experiments",
          linkLabel: "Source on GitHub",
        },
        {
          name: "Saveroom (Baserow fork)",
          description:
            "Baserow, the no-code database, taken in another direction: only the MIT-licensed core, with no paid editions, AI features or telemetry. I wrote a hardened OpenID Connect login, teams with access levels, spreadsheet imports into existing tables and a Helm chart for locked-down clusters. CI blocks builds that carry serious vulnerabilities with a known fix. Django, Vue and PostgreSQL.",
          href: "https://github.com/carneirofc/saveroom",
          linkLabel: "Source on GitHub",
          docsHref: "https://carneirofc.github.io/saveroom/",
          docsLabel: "Docs",
        },
        {
          name: "linux-diagnostics",
          description:
            "One command collects a Linux machine's troubleshooting data (kernel, drivers, network, services, storage) into a folder a person or an LLM can read. It writes a triage summary with file:line references and can mask MACs, public IPs and serials. Standard-library Python only.",
          href: "https://github.com/carneirofc/linux-diagnostics",
          linkLabel: "Source on GitHub",
        },
        {
          name: "Next.js template for LLMs",
          description:
            "A small Next.js 16 starter for working with coding agents. It has AGENTS.md rules for each source tree, reusable Claude Code skills, Lefthook and CI checks, typed translations and an embedded PGlite database, so it runs with no setup.",
          href: "https://github.com/carneirofc/a-simple-nextjs-for-llm-template",
          linkLabel: "Source on GitHub",
        },
        {
          name: "BookOrbit (fork)",
          description:
            "My take on BookOrbit, a self-hosted library for ebooks, comics and audiobooks, with security first. It treats every book file as untrusted: unpacking has hard limits, media decoders time out and can't reach the network, and EPUB pages open in a sandbox. Large uploads go in verified chunks that resume after a failure. I also added a tag browser and a way to replace a file without losing reading progress.",
          href: "https://github.com/carneirofc/bookorbit",
          linkLabel: "Source on GitHub",
        },
        {
          name: "Readest",
          description:
            "My fork of Readest, a cross-platform ebook reader. Mine browses my BookOrbit library, sends the open book to it, and opens right-to-left manga in the right direction. I also package it for Arch Linux and as an AppImage.",
          href: "https://github.com/carneirofc/readest",
          linkLabel: "Source on GitHub",
        },
        {
          name: "More on GitHub",
          description:
            "Everything else: control-system software, command-line tools, infrastructure, and experiments in Go, TypeScript, Python, .NET and C/C++.",
          href: "https://github.com/carneirofc",
          linkLabel: "github.com/carneirofc",
        },
      ],
    },
    contact: {
      title: "Contact",
      description:
        "The fastest way to reach me is email. For code, issues, and PRs, GitHub works best.",
    },
    notFound: {
      title: "Page not found",
      description: "There's nothing at this address. It may have moved, or never existed.",
      home: "Back to home",
    },
    footer: {
      rightsReserved: "All rights reserved.",
      rss: "RSS",
      source: "Site source",
      artCredit: "Artwork generated locally with ComfyUI.",
    },
  },
  "pt-br": {
    site: { tagline: "Engenheiro DevSecOps e de Plataforma" },
    nav: {
      home: "Início",
      about: "Sobre",
      blog: "Blog",
      projects: "Projetos",
      contact: "Contato",
      ariaLabel: "Principal",
      skipToContent: "Pular para o conteúdo",
      nextPage: "Próxima página",
      edition: {
        label: "Edição",
        options: {
          light: { name: "P&B", label: "P&B: edição impressa" },
          dark: { name: "Noite", label: "Noite: edição noturna" },
          comic: { name: "HQ", label: "HQ: edição em quadrinhos" },
        },
      },
      pictures: { pause: "Parar de trocar as imagens", play: "Voltar a trocar as imagens" },
      turnPicture: "Mostrar a outra imagem",
    },
    switchToThisLocale: { label: "PT-BR", ariaLabel: "Ler em português" },
    home: {
      headline: "Construo o software e a plataforma em que ele roda.",
      intro: "Cláudio Carneiro, engenheiro DevSecOps e de plataforma no Brasil.",
      seeProjects: "Ver projetos",
      contactMe: "Fale comigo",
      latestPosts: "Últimos posts",
      allPosts: "Todos os posts",
      featuredProjects: "Projetos",
      allProjects: "Todos os projetos",
    },
    about: {
      title: "Sobre",
      description:
        "Experiência, competências, formação e publicações — de sistemas de controle de acelerador de partículas a DevSecOps e engenharia de plataforma corporativa.",
      skillsTitle: "Competências",
      skills: {
        languages: "Linguagens",
        web: "Web & Frameworks",
        platform: "Plataforma",
        devsecops: "DevSecOps",
        cloud: "Cloud",
        data_ai: "Dados & IA",
      },
    },
    blog: {
      title: "Blog",
      description: "Notas sobre engenharia de plataforma, DevSecOps e construção de software.",
      backToAll: "Voltar para todos os posts",
      tagDescription: (tag) => `Posts com a tag #${tag}.`,
      minRead: (minutes) => `${minutes} min de leitura`,
    },
    projects: {
      title: "Projetos",
      description:
        "Ferramentas que eu crio, e forks que levo do meu jeito: mais seguros, mais enxutos e ajustados ao meu uso. O resto está em github.com/carneirofc.",
      featured: "Projetos em destaque",
      more: "Mais projetos",
      stats: { stars: "estrelas", updated: "atualizado" },
      entries: [
        {
          name: "deedlit.dev",
          description:
            "Meu portal, e a base de tudo o que eu mesmo hospedo. Depois de um único login, ele mostra um cartão para cada serviço do meu cluster Kubernetes e se está no ar. Só entra quem está na lista, as tentativas de login têm limite e toda página depois dele exige sessão. Feito com Next.js e com a minha própria biblioteca de componentes.",
          href: "https://github.com/carneirofc/deedlit.dev.portal",
          linkLabel: "Código no GitHub",
        },
        {
          name: "Archiver Viewer",
          description:
            "Uma página web para buscar, plotar e exportar os dados de um EPICS Archiver Appliance. Nasceu no CNPEM/LNLS para o acelerador Sirius, onde é usada todo dia, e agora eu continuo o projeto no meu próprio repositório. Links compartilhados de versões antigas ainda abrem a mesma visualização. Feito em React e TypeScript, com testes de navegador na CI.",
          href: "https://github.com/carneirofc/archiver-viewer-next",
          linkLabel: "Código no GitHub",
          docsHref: "https://carneirofc.github.io/archiver-viewer-next/",
          docsLabel: "Documentação",
        },
        {
          name: "ComfyHelper",
          description:
            "Uma biblioteca self-hosted para as imagens que eu gero com ComfyUI e Automatic1111. Ela lê o prompt, os parâmetros e os modelos gravados em cada arquivo, e aí dá para filtrar por eles ou buscar imagens parecidas. O backend são serviços FastAPI atrás de um único gateway.",
          href: "https://github.com/carneirofc/deedlit.dev.ui",
          linkLabel: "Código no GitHub",
          docsHref: "https://carneirofc.github.io/deedlit.dev.ui/",
          docsLabel: "Documentação",
        },
        {
          name: "@carneirofc/ui",
          description:
            "Minha biblioteca de componentes React, com temas claro e escuro. O deedlit.dev é feito com ela.",
          href: "https://github.com/carneirofc/deedlit.dev.ui/tree/master/deedlit.dev.ui",
          linkLabel: "Código no GitHub",
          docsHref: "https://carneirofc.github.io/deedlit.dev.ui/ui/storybook/",
          docsLabel: "Storybook",
        },
        {
          name: "carneirofc.github.io",
          description:
            "Este site: um export estático de Next.js com blog em MDX, em dois idiomas. Só vai para o GitHub Pages quando todas as verificações passam, e hooks de git removem os metadados das imagens.",
          href: "https://github.com/carneirofc/carneirofc.github.io",
          linkLabel: "Código no GitHub",
        },
        {
          name: "Seanime",
          description:
            "Meu fork do Seanime (o original é do 5rahim), um servidor de mídia self-hosted para anime e mangá, com servidor em Go e interface web em React. Adicionei login com OIDC, uma biblioteca local de mangás e metadados ComicInfo nos capítulos em CBZ. Também reforcei a segurança do servidor, deixei a identificação da biblioteca umas seis vezes mais rápida no benchmark e o primeiro carregamento da página de 22 a 27% menor.",
          href: "https://github.com/carneirofc/seanime",
          linkLabel: "Código no GitHub",
        },
        {
          name: "Qt Task Manager",
          description:
            "Um gerenciador de tarefas para Windows, escrito em PySide6. Mostra processos e conexões ao vivo e tem scanners somente leitura para limpeza de disco, registro e sinais de ameaça. Um servidor MCP opcional deixa uma IA ler as métricas da máquina.",
          href: "https://github.com/carneirofc/qttaskmanager",
          linkLabel: "Código no GitHub",
          docsHref: "https://carneirofc.github.io/qttaskmanager/",
          docsLabel: "Documentação",
        },
        {
          name: "devops-utils",
          description:
            "Uma caixa de ferramentas em Python para as tarefas de DevOps que eu vivia repetindo: mascarar Secrets em manifestos Kubernetes e cuidar de work items, builds e pull requests do Azure DevOps. O núcleo não tem dependências; em cima dele há CLI, TUI, interface Qt, servidor MCP e plugin do Claude Code. Está no PyPI.",
          href: "https://github.com/carneirofc/devops-utils",
          linkLabel: "Código no GitHub",
          docsHref: "https://carneirofc.github.io/devops-utils/",
          docsLabel: "Documentação",
        },
        {
          name: "Local LLM Translate",
          description:
            "Uma extensão de navegador que traduz páginas com um llama-server na sua própria máquina, sem mandar texto para uma API na nuvem. Começa pelos títulos e pelo que está na tela, e pode guardar as traduções em cache local. É um hard fork do offline-browser-translate, do Eldoprano.",
          href: "https://github.com/carneirofc/offline-browser-translate",
          linkLabel: "Código no GitHub",
          docsHref: "https://addons.mozilla.org/pt-BR/firefox/addon/local-llm-translator/",
          docsLabel: "Extensão para Firefox",
        },
        {
          name: "Experimentos de jogo 2D",
          description:
            "Estou aprendendo a fazer jogos escrevendo um sidescroller em C++23 com raylib, sem engine. Por enquanto tem um mundo orientado a dados, colisão por grade espacial e bastante squash and stretch.",
          href: "https://github.com/carneirofc/raylib-2d-game-experiments",
          linkLabel: "Código no GitHub",
        },
        {
          name: "Saveroom (Baserow fork)",
          description:
            "O Baserow, banco de dados no-code, levado para outro caminho: só o núcleo com licença MIT, sem edições pagas, recursos de IA ou telemetria. Escrevi um login OpenID Connect reforçado, equipes com níveis de acesso, importação de planilhas para tabelas que já existem e um Helm chart para clusters com segurança restrita. A CI bloqueia builds com vulnerabilidades graves que já têm correção. Django, Vue e PostgreSQL.",
          href: "https://github.com/carneirofc/saveroom",
          linkLabel: "Código no GitHub",
          docsHref: "https://carneirofc.github.io/saveroom/",
          docsLabel: "Documentação",
        },
        {
          name: "linux-diagnostics",
          description:
            "Um comando junta os dados de diagnóstico de um Linux (kernel, drivers, rede, serviços, discos) numa pasta que uma pessoa ou um LLM consegue ler. Gera um resumo de triagem com referências arquivo:linha e pode mascarar MACs, IPs públicos e números de série. Só usa a biblioteca padrão do Python.",
          href: "https://github.com/carneirofc/linux-diagnostics",
          linkLabel: "Código no GitHub",
        },
        {
          name: "Template Next.js para LLMs",
          description:
            "Um ponto de partida enxuto em Next.js 16 para trabalhar com agentes de código. Traz regras em AGENTS.md para cada árvore do código, skills reutilizáveis do Claude Code, verificações com Lefthook e CI, traduções tipadas e um banco PGlite embutido. Roda sem configurar nada.",
          href: "https://github.com/carneirofc/a-simple-nextjs-for-llm-template",
          linkLabel: "Código no GitHub",
        },
        {
          name: "BookOrbit (fork)",
          description:
            "Minha versão do BookOrbit, uma biblioteca self-hosted de ebooks, quadrinhos e audiolivros, com segurança em primeiro lugar. Todo arquivo de livro é tratado como não confiável: a descompactação tem limites rígidos, os decodificadores de mídia têm tempo máximo e não acessam a rede, e as páginas EPUB abrem em sandbox. Uploads grandes vão em partes verificadas, que continuam depois de uma falha. Também adicionei navegação por tags e troca de arquivo sem perder o progresso de leitura.",
          href: "https://github.com/carneirofc/bookorbit",
          linkLabel: "Código no GitHub",
        },
        {
          name: "Readest",
          description:
            "Meu fork do Readest, um leitor de ebooks multiplataforma. O meu navega pela minha biblioteca no BookOrbit, manda para lá o livro aberto e já abre mangás da direita para a esquerda. Também empacoto para Arch Linux e como AppImage.",
          href: "https://github.com/carneirofc/readest",
          linkLabel: "Código no GitHub",
        },
        {
          name: "Mais no GitHub",
          description:
            "Todo o resto: software de sistemas de controle, ferramentas de linha de comando, infraestrutura e experimentos em Go, TypeScript, Python, .NET e C/C++.",
          href: "https://github.com/carneirofc",
          linkLabel: "github.com/carneirofc",
        },
      ],
    },
    contact: {
      title: "Contato",
      description:
        "O jeito mais rápido de falar comigo é por e-mail. Para código, issues e PRs, o GitHub funciona melhor.",
    },
    notFound: {
      title: "Página não encontrada",
      description: "Não há nada neste endereço. Talvez tenha mudado de lugar, ou nunca existiu.",
      home: "Voltar para o início",
    },
    footer: {
      rightsReserved: "Todos os direitos reservados.",
      rss: "RSS",
      source: "Código do site",
      artCredit: "Arte gerada localmente com o ComfyUI.",
    },
  },
};

export const dictionaries = z.record(localeSchema, dictionarySchema).parse(dictionaryData);

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

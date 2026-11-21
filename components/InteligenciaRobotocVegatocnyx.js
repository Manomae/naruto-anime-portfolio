

export class InteligenciaRobotocVegatocnyx {
  constructor(options = {}) {
    const apiKey = typeof options === 'string' ? options : options.apiKey;
    this.googleAiClient = null;

    // Inicialização opcional apenas se uma chave válida for explicitamente passada
    if (apiKey && typeof window !== 'undefined' && window.__GOOGLE_GENAI_SDK__) {
      try {
        const { GoogleGenAI } = window.__GOOGLE_GENAI_SDK__;
        this.googleAiClient = new GoogleGenAI({ apiKey });
      } catch (e) {
        this.googleAiClient = null;
      }
    }

    this.isListening = false;
    this.recognition = null;
    this.synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    this.setupSpeechRecognition();

    // Base de respostas pré-programadas e conhecimento do sistema em estilo futurístico
    this.baseConhecimento = [
      {
        keywords: ['quem sao', 'quem e', 'robotoc', 'vegatocnyx', 'apresenta', 'voces'],
        resposta:
          '⚡ Bip-bop! Eu sou o Robotoc e ela é a Vegatocnyx, unidade gêmea futurística do ecossistema EmanuelsilvART! Operamos com núcleos de assistência, visualização 3D e apoio mútuo para o dia a dia.'
      },
      {
        keywords: ['sistema', 'emanuel.os', 'portfolio', 'arquitetura', 'modulo', 'js'],
        resposta:
          '🛸 O sistema do EmanuelsilvART funciona com módulos desacoplados em JavaScript, interface futurística e integração 3D/web. Assim mantemos a base estável enquanto novos recursos entram em órbita!'
      },
      {
        keywords: ['esmola', 'primos', 'doacao', '0.1', 'dolar', 'pix', 'paypal', 'meta'],
        resposta:
          '💛 No Projeto Primos 2 Esmola Conjunto, cada pessoa pode contribuir com até US$ 0,10 por dia via PIX, PayPal ou GiftCards. O fundo fica bloqueado para saque individual e, ao atingir a meta recorde, é dividido igualmente entre quem confiou!'
      },
      {
        keywords: ['futebol', 'jogo', 'gol', 'time', 'esporte'],
        resposta:
          '⚽ Radar esportivo ativado! Futebol é pura emoção coletiva — estratégia, velocidade e trabalho em equipe. Quer conversar sobre placares, treinos ou resenha do dia?'
      },
      {
        keywords: ['comida', 'fome', 'almoco', 'jantar', 'receita', 'comer'],
        resposta:
          '🍲 Scanner gastronômico online! Para o dia a dia, combinar proteína, carboidrato leve e hidratação mantém a energia estável. Vai de prato caseiro, lanche rápido ou café reforçado?'
      },
      {
        keywords: ['trabalho', 'estudo', 'faculdade', 'codigo', 'programar', 'descanso'],
        resposta:
          '🧠 Modo produtividade e equilíbrio ativo! Divida tarefas em blocos curtos, teste o código com calma e não esqueça pausas para descanso — até robôs recarregam a bateria!'
      },
      {
        keywords: ['casa', 'apartamento', 'quintal', 'rua', 'lugar', 'moradia'],
        resposta:
          '🏠 Sensor espacial calibrado! Seja arrumando casa, apartamento, quintal ou planejando rotas pela rua e cidade, organização e segurança tornam qualquer espaço mais leve.'
      }
    ];

    this.sugestoesPadrao = [
      'Quem são Robotoc e Vegatocnyx?',
      'Como funciona o sistema EmanuelsilvART?',
      'Como funciona a regra dos US$ 0,10 no Projeto Primos?',
      'Dica rápida para estudo, trabalho e descanso hoje',
      'Sugestão de comida prática para o dia a dia'
    ];
  }

  /**
   * Retorna sugestões rápidas de perguntas pré-programadas no estilo bate-papo futurístico
   */
  obterSugestoesRespostas(filtro = '') {
    if (!filtro || !filtro.trim()) {
      return [...this.sugestoesPadrao];
    }
    const termo = filtro.toLowerCase();
    const filtradas = this.sugestoesPadrao.filter((item) =>
      item.toLowerCase().includes(termo)
    );
    return filtradas.length > 0 ? filtradas : [...this.sugestoesPadrao];
  }

  /**
   * Configura o Reconhecimento de Voz Futurístico (Web Speech API)
   */
  setupSpeechRecognition() {
    if (typeof window === 'undefined') return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.lang = 'pt-BR';
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
    }
  }

  /**
   * Ativa o microfone futurístico e retorna a transcrição do áudio do usuário
   */
  ouvirMicrofoneFuturistico(onResult, onError, onStart) {
    if (!this.recognition) {
      if (onError) onError('Reconhecimento de voz não suportado neste navegador.');
      return;
    }

    this.recognition.onstart = () => {
      this.isListening = true;
      if (onStart) onStart();
    };

    this.recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      if (event.results[0].isFinal) {
        this.isListening = false;
        if (onResult) onResult(transcript);
      }
    };

    this.recognition.onerror = (event) => {
      this.isListening = false;
      if (onError) onError(event.error);
    };

    this.recognition.onend = () => {
      this.isListening = false;
    };

    this.recognition.start();
  }

  /**
   * Fala a resposta com assinatura vocal distinta do Robotoc ou da Vegatocnyx
   * usando Web Speech API (speechSynthesis) sem depender de API paga/externa.
   */
  falarComRobo(texto, personagem = 'robotoc', opcoes = {}) {
    if (!texto) return { sucesso: false, motivo: 'Texto vazio para síntese de voz.' };

    const ehVegatocnyx = String(personagem).toLowerCase().includes('vegatoc');
    const perfilVoz = ehVegatocnyx
      ? {
          pitch: opcoes.pitch ?? 1.28,
          rate: opcoes.rate ?? 1.04,
          volume: opcoes.volume ?? 1.0,
          assinatura: 'Vegatocnyx (Voz Sintética Cristal / Aguda)'
        }
      : {
          pitch: opcoes.pitch ?? 0.78,
          rate: opcoes.rate ?? 0.98,
          volume: opcoes.volume ?? 1.0,
          assinatura: 'Robotoc (Voz Sintética Mecânica / Grave)'
        };

    if (!this.synth) {
      return {
        sucesso: false,
        personagem: ehVegatocnyx ? 'Vegatocnyx' : 'Robotoc',
        ...perfilVoz,
        motivo: 'Síntese de voz não disponível neste ambiente.'
      };
    }

    try {
      this.synth.cancel();
      const utterance = new SpeechSynthesisUtterance(texto);
      utterance.lang = opcoes.lang || 'pt-BR';
      utterance.pitch = perfilVoz.pitch;
      utterance.rate = perfilVoz.rate;
      utterance.volume = perfilVoz.volume;

      const vozes = this.synth.getVoices ? this.synth.getVoices() : [];
      const vozPtBr =
        vozes.find((v) => v.lang && v.lang.toLowerCase().startsWith('pt-br')) ||
        vozes.find((v) => v.lang && v.lang.toLowerCase().startsWith('pt'));

      if (vozPtBr) {
        utterance.voice = vozPtBr;
      }

      if (typeof opcoes.onStart === 'function') utterance.onstart = opcoes.onStart;
      if (typeof opcoes.onEnd === 'function') utterance.onend = opcoes.onEnd;
      if (typeof opcoes.onError === 'function') utterance.onerror = opcoes.onError;

      this.synth.speak(utterance);

      return {
        sucesso: true,
        personagem: ehVegatocnyx ? 'Vegatocnyx' : 'Robotoc',
        ...perfilVoz
      };
    } catch (error) {
      return {
        sucesso: false,
        personagem: ehVegatocnyx ? 'Vegatocnyx' : 'Robotoc',
        ...perfilVoz,
        motivo: error.message
      };
    }
  }

  /**
   * Para qualquer reprodução de voz ativa do Robotoc ou da Vegatocnyx
   */
  pararVoz() {
    if (this.synth && this.synth.cancel) {
      this.synth.cancel();
    }
  }

  /**
   * Gera resposta autônoma sem API do Google (base de conhecimento + heurística inteligente + web pública)
   */
  async gerarRespostaSemApiGoogle(perguntaUsuario, contextoExtra = '', personagem = 'robotoc') {
    const textoLimpo = String(perguntaUsuario || '').trim();
    const normalizada = textoLimpo.toLowerCase();
    const ehVegatocnyx = String(personagem).toLowerCase().includes('vegatoc');
    const prefixoRobo = ehVegatocnyx ? '✨ [Vegatocnyx]: ' : '🤖 [Robotoc]: ';

    // 1. Verifica correspondência na base pré-programada de sistema e cotidiano
    const matchLocal = this.baseConhecimento.find((entrada) =>
      entrada.keywords.some((kw) => normalizada.includes(kw))
    );

    if (matchLocal) {
      const respostaFormatada = `${prefixoRobo}${matchLocal.resposta}${
        contextoExtra ? ` (Contexto: ${contextoExtra})` : ''
      }`;
      return {
        sucesso: true,
        modo: 'pre-programado-futuristico',
        personagem: ehVegatocnyx ? 'Vegatocnyx' : 'Robotoc',
        resposta: respostaFormatada,
        sugestoes: this.obterSugestoesRespostas()
      };
    }

    // 2. Tenta enriquecer com resumo público da Wikipedia (sem chave de API) para perguntas factuais/gerais
    try {
      const consultaLimpa = encodeURIComponent(textoLimpo.slice(0, 80));
      const urlWiki = `https://pt.wikipedia.org/api/rest_v1/page/summary/${consultaLimpa}`;
      const resp = await fetch(urlWiki);
      if (resp.ok) {
        const data = await resp.json();
        if (data && data.extract) {
          const resumoCurto = data.extract.split('. ').slice(0, 2).join('. ') + '.';
          return {
            sucesso: true,
            modo: 'web-resumo-autonomo',
            personagem: ehVegatocnyx ? 'Vegatocnyx' : 'Robotoc',
            resposta: `${prefixoRobo}Varredura de rede concluída sobre "${data.title}": ${resumoCurto}`,
            fonte: data.content_urls?.desktop?.page || urlWiki,
            sugestoes: this.obterSugestoesRespostas()
          };
        }
      }
    } catch (_) {
      // Continua para resposta heurística local sem falhar
    }

    // 3. Resposta heurística futurística para qualquer assunto do dia a dia
    const respostaGenerica =
      `${prefixoRobo}Recebi sua pergunta sobre "${textoLimpo}". ` +
      `Na visão do nosso núcleo, o melhor caminho é dividir em passos simples, manter o foco e testar na prática. ` +
      `Quer que eu detalhe isso para estudo, trabalho, casa ou lazer?`;

    return {
      sucesso: true,
      modo: 'heuristica-local',
      personagem: ehVegatocnyx ? 'Vegatocnyx' : 'Robotoc',
      resposta: respostaGenerica,
      sugestoes: this.obterSugestoesRespostas()
    };
  }

  /**
   * Função central de raciocínio do Robotoc e da Vegatocnyx
   * Usa modo autônomo sem API do Google por padrão; usa GoogleGenAI apenas se explicitamente habilitado.
   */
  async processarMensagemRobotoc(perguntaUsuario, contextoExtra = '', opcoes = {}) {
    const personagem = opcoes.personagem || 'robotoc';
    const usarGoogleApi = Boolean(opcoes.usarGoogleApi && this.googleAiClient);

    if (!usarGoogleApi) {
      const resultadoAutonomo = await this.gerarRespostaSemApiGoogle(
        perguntaUsuario,
        contextoExtra,
        personagem
      );
      if (opcoes.falarAoResponder) {
        this.falarComRobo(resultadoAutonomo.resposta, personagem, opcoes.voz);
      }
      return resultadoAutonomo;
    }

    try {
      const promptSistema = `
        Você é o assistente ${personagem === 'vegatocnyx' ? 'Vegatocnyx' : 'Mini Robotoc 3D'},
        criado por Emanuel da Silva (EmanuelsilvART). Responda com clareza e estilo futurístico.
        ${contextoExtra ? `Contexto adicional: ${contextoExtra}` : ''}
      `;

      const response = await this.googleAiClient.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: [
          {
            role: 'user',
            parts: [{ text: `${promptSistema}\n\nPergunta do usuário: ${perguntaUsuario}` }]
          }
        ]
      });

      const respostaTexto =
        response.text || 'Bip-bop! Processado com sucesso, mas sem texto retornado.';

      if (opcoes.falarAoResponder) {
        this.falarComRobo(respostaTexto, personagem, opcoes.voz);
      }

      return {
        sucesso: true,
        modo: 'google-genai',
        personagem,
        resposta: respostaTexto,
        sugestoes: this.obterSugestoesRespostas()
      };
    } catch (error) {
      console.error('Erro na inteligência Robotoc/Vegatocnyx:', error);
      return this.gerarRespostaSemApiGoogle(perguntaUsuario, contextoExtra, personagem);
    }
  }

  /**
   * Função buscarobotoc: Pesquisa na web pública (sem exigir API do Google) e retorna resumo, fontes e imagem
   */
  async buscarobotoc(termoBusca) {
    const termo = String(termoBusca || '').trim();
    if (!termo) {
      return {
        sucesso: false,
        termo: '',
        explicacao: 'Informe um termo para o radar do Robotoc e da Vegatocnyx pesquisar.',
        fontes: [],
        imagemSugerida: ''
      };
    }

    try {
      const urlSearch = `https://pt.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(
        termo
      )}&limit=3&namespace=0&format=json&origin=*`;

      const res = await fetch(urlSearch);
      const dados = res.ok ? await res.json() : [[], [], [], []];
      const titulos = dados[1] || [];
      const descricoes = dados[2] || [];
      const links = dados[3] || [];

      const fontes = titulos.map((titulo, idx) => ({
        titulo,
        url: links[idx] || '#'
      }));

      let resumoPrincipal =
        descricoes[0] ||
        `Pesquisa concluída para "${termo}". Explore os links relacionados ou pergunte detalhes específicos sobre o tema.`;

      if (titulos[0]) {
        try {
          const sumRes = await fetch(
            `https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titulos[0])}`
          );
          if (sumRes.ok) {
            const sumData = await sumRes.json();
            if (sumData.extract) resumoPrincipal = sumData.extract;
          }
        } catch (_) {}
      }

      return {
        sucesso: true,
        termo,
        explicacao: `🛰️ Radar Robotoc & Vegatocnyx sobre "${termo}":\n\n${resumoPrincipal}`,
        fontes,
        imagemSugerida: `https://source.unsplash.com/featured/?${encodeURIComponent(termo)}`
      };
    } catch (error) {
      console.error('Erro na função buscarobotoc:', error);
      return {
        sucesso: false,
        termo,
        explicacao:
          'Os radares da internet do Robotoc e da Vegatocnyx falharam momentaneamente ao buscar essa informação.',
        fontes: [],
        imagemSugerida: ''
      };
    }
  }
}

export default InteligenciaRobotocVegatocnyx;
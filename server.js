const express = require("express");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const app = express();
const PORT = process.env.PORT || 3000;

const publicDir = path.join(__dirname, "public");
const databaseDir = path.join(__dirname, "database");
const databasePath = path.join(databaseDir, "jogo.db");

const db = new DatabaseSync(databasePath);

app.use(express.json());
app.use(express.static(publicDir));

function criarBanco() {
    db.exec(`
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS temas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL UNIQUE,
            descricao TEXT
        );

        CREATE TABLE IF NOT EXISTS problematicas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tema_id INTEGER NOT NULL,
            nome TEXT NOT NULL,
            descricao TEXT,
            FOREIGN KEY (tema_id) REFERENCES temas(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS intervencoes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL UNIQUE,
            descricao TEXT,
            categorias TEXT,
            impacto INTEGER DEFAULT 5,
            viabilidade INTEGER DEFAULT 5
        );

        CREATE TABLE IF NOT EXISTS rodadas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tema_id INTEGER NOT NULL,
            problematica_id INTEGER NOT NULL,
            intervencao_1 INTEGER NOT NULL,
            intervencao_2 INTEGER NOT NULL,
            intervencao_3 INTEGER NOT NULL,
            nota REAL,
            analise TEXT,
            criada_em TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (tema_id) REFERENCES temas(id),
            FOREIGN KEY (problematica_id) REFERENCES problematicas(id),
            FOREIGN KEY (intervencao_1) REFERENCES intervencoes(id),
            FOREIGN KEY (intervencao_2) REFERENCES intervencoes(id),
            FOREIGN KEY (intervencao_3) REFERENCES intervencoes(id)
        );
    `);

    const temaExiste = db.prepare("SELECT id FROM temas WHERE nome = ?").get("Desemprego entre jovens");

    let temaId;

    if (!temaExiste) {
        const result = db.prepare(`
            INSERT INTO temas (nome, descricao)
            VALUES (?, ?)
        `).run(
            "Desemprego entre jovens",
            "Dificuldade de inserção e permanência dos jovens no mercado de trabalho."
        );

        temaId = Number(result.lastInsertRowid);

        const problemas = [
            [
                "Falta de qualificação profissional",
                "Baixo acesso a formação técnica e profissional."
            ],
            [
                "Falta de oportunidades de primeiro emprego",
                "Dificuldade de conseguir a primeira experiência profissional."
            ],
            [
                "Desigualdade de acesso ao mercado de trabalho",
                "Diferenças de acesso a oportunidades, redes profissionais e empregos."
            ]
        ];

        const inserirProblema = db.prepare(`
            INSERT INTO problematicas (tema_id, nome, descricao)
            VALUES (?, ?, ?)
        `);

        for (const problema of problemas) {
            inserirProblema.run(temaId, problema[0], problema[1]);
        }
    } else {
        temaId = temaExiste.id;
    }

    const intervencoes = [
        ["Criar cursos profissionalizantes gratuitos", "Capacitação e educação.", "educacao,qualificacao,emprego", 8, 8],
        ["Criar programas de estágio", "Ampliação da experiência profissional.", "emprego,experiencia,juventude", 8, 8],
        ["Oferecer incentivos para empresas contratarem jovens", "Estimular novas contratações.", "emprego,economia,empresas", 9, 7],
        ["Criar feiras de emprego", "Aproximar candidatos e empregadores.", "emprego,oportunidades", 7, 9],
        ["Ampliar programas de aprendizagem", "Aumentar oportunidades de formação prática.", "educacao,emprego,juventude", 8, 8],
        ["Criar centros públicos de capacitação", "Disponibilizar formação profissional.", "educacao,qualificacao", 8, 6],
        ["Oferecer orientação profissional", "Ajudar jovens na escolha e preparação profissional.", "orientacao,emprego", 6, 9],
        ["Facilitar o acesso ao primeiro emprego", "Reduzir barreiras de entrada no mercado.", "emprego,juventude", 8, 7],
        ["Criar parcerias entre escolas e empresas", "Conectar formação e mercado de trabalho.", "educacao,empresas,emprego", 9, 8],
        ["Ampliar cursos técnicos gratuitos", "Aumentar a formação técnica disponível.", "educacao,qualificacao", 9, 7],
        ["Criar bolsas de capacitação", "Apoiar financeiramente a formação.", "educacao,financiamento", 7, 7],
        ["Criar programas de empreendedorismo", "Estimular criação de negócios e renda.", "empreendedorismo,economia", 7, 7],
        ["Apoiar pequenas empresas", "Fortalecer empresas que podem gerar empregos.", "economia,empresas,emprego", 7, 7],
        ["Criar plataformas de vagas", "Facilitar a conexão entre candidatos e vagas.", "tecnologia,emprego", 7, 9],
        ["Promover oficinas de currículo", "Melhorar a preparação para processos seletivos.", "qualificacao,emprego", 6, 9],
        ["Oferecer cursos de tecnologia", "Desenvolver competências digitais.", "tecnologia,educacao,qualificacao", 8, 8],
        ["Criar programas de mentoria profissional", "Aproximar jovens de profissionais experientes.", "mentoria,emprego", 7, 8],
        ["Ampliar acesso à internet", "Reduzir barreiras digitais de acesso a oportunidades.", "tecnologia,inclusao", 7, 7],
        ["Criar programas de trabalho temporário", "Criar portas de entrada para experiência profissional.", "emprego,experiencia", 7, 7],
        ["Criar incentivos para contratação de aprendizes", "Estimular empresas a contratar jovens aprendizes.", "emprego,juventude,empresas", 8, 8],
        ["Ampliar atendimento de agências de emprego", "Facilitar encaminhamento para oportunidades.", "emprego,servicos", 6, 8],
        ["Criar programas de formação continuada", "Permitir atualização permanente de competências.", "educacao,qualificacao", 8, 7],
        ["Apoiar projetos de inovação juvenil", "Estimular soluções criadas por jovens.", "inovacao,juventude", 7, 6],
        ["Criar espaços de coworking público", "Oferecer infraestrutura para projetos e trabalho.", "empreendedorismo,infraestrutura", 6, 6],
        ["Oferecer capacitação financeira", "Desenvolver conhecimentos de gestão financeira.", "educacao,financas", 5, 8],
        ["Criar programas de intercâmbio profissional", "Ampliar experiências e competências.", "experiencia,educacao", 7, 5],
        ["Ampliar vagas de estágio no setor público", "Criar mais oportunidades de experiência.", "emprego,setor-publico,juventude", 8, 7],
        ["Promover campanhas de inclusão profissional", "Combater barreiras e ampliar conscientização.", "inclusao,emprego", 6, 8],
        ["Criar incentivos ao trabalho remoto", "Ampliar possibilidades de contratação fora do mercado local.", "tecnologia,emprego", 6, 6],
        ["Criar programas de preparação para entrevistas", "Melhorar desempenho em processos seletivos.", "qualificacao,emprego", 6, 9]
    ];

    const inserirIntervencao = db.prepare(`
        INSERT OR IGNORE INTO intervencoes
        (nome, descricao, categorias, impacto, viabilidade)
        VALUES (?, ?, ?, ?, ?)
    `);

    for (const item of intervencoes) {
        inserirIntervencao.run(...item);
    }
}

criarBanco();

app.get("/api/tema", (req, res) => {
    const tema = db.prepare(`
        SELECT id, nome, descricao
        FROM temas
        ORDER BY RANDOM()
        LIMIT 1
    `).get();

    if (!tema) {
        return res.status(404).json({ erro: "Nenhum tema cadastrado." });
    }

    const problematicas = db.prepare(`
        SELECT id, nome, descricao
        FROM problematicas
        WHERE tema_id = ?
        ORDER BY id
        LIMIT 3
    `).all(tema.id);

    const intervencoes = db.prepare(`
        SELECT id, nome, descricao, categorias, impacto, viabilidade
        FROM intervencoes
        ORDER BY RANDOM()
        LIMIT 30
    `).all();

    res.json({
        tema,
        problematicas,
        intervencoes
    });
});

app.post("/api/rodada", (req, res) => {
    const { temaId, problematicaId, intervencoes } = req.body;

    if (!temaId || !problematicaId || !Array.isArray(intervencoes)) {
        return res.status(400).json({
            erro: "Dados da rodada incompletos."
        });
    }

    if (intervencoes.length !== 3) {
        return res.status(400).json({
            erro: "A rodada precisa conter exatamente 3 intervenções."
        });
    }

    const tema = db.prepare("SELECT id, nome FROM temas WHERE id = ?").get(temaId);
    const problematica = db.prepare("SELECT id, nome FROM problematicas WHERE id = ?").get(problematicaId);

    if (!tema || !problematica) {
        return res.status(404).json({
            erro: "Tema ou problemática não encontrada."
        });
    }

    const selecionadas = intervencoes.map(Number);

    const placeholders = selecionadas.map(() => "?").join(",");
    const encontradas = db.prepare(`
        SELECT id, nome, descricao, categorias, impacto, viabilidade
        FROM intervencoes
        WHERE id IN (${placeholders})
    `).all(...selecionadas);

    if (encontradas.length !== 3) {
        return res.status(400).json({
            erro: "Uma ou mais intervenções não foram encontradas."
        });
    }

    const result = db.prepare(`
        INSERT INTO rodadas
        (tema_id, problematica_id, intervencao_1, intervencao_2, intervencao_3)
        VALUES (?, ?, ?, ?, ?)
    `).run(tema.id, problematica.id, selecionadas[0], selecionadas[1], selecionadas[2]);

    res.status(201).json({
        rodadaId: Number(result.lastInsertRowid),
        tema,
        problematica,
        intervencoes: encontradas,
        status: "aguardando_avaliacao"
    });
});

app.get("/api/rodada/:id", (req, res) => {
    const id = Number(req.params.id);

    const rodada = db.prepare(`
        SELECT
            r.id,
            r.nota,
            r.analise,
            r.criada_em,
            t.nome AS tema,
            p.nome AS problematica
        FROM rodadas r
        JOIN temas t ON t.id = r.tema_id
        JOIN problematicas p ON p.id = r.problematica_id
        WHERE r.id = ?
    `).get(id);

    if (!rodada) {
        return res.status(404).json({ erro: "Rodada não encontrada." });
    }

    const intervencoes = db.prepare(`
        SELECT i.id, i.nome, i.descricao, i.categorias, i.impacto, i.viabilidade
        FROM intervencoes i
        JOIN rodadas r
        ON i.id IN (r.intervencao_1, r.intervencao_2, r.intervencao_3)
        WHERE r.id = ?
    `).all(id);

    res.json({
        ...rodada,
        intervencoes
    });
});

// Função de avaliação baseada nos 5 critérios
function avaliarEstrategia(tema, problematica, intervencoes) {
    // Dicionários de relacionamento para análise
    const palavrasChaveTema = {
        "desemprego": ["emprego", "trabalho", "contratação", "oportunidades", "renda"],
        "juventude": ["jovem", "juventude", "geração"],
        "qualificação": ["qualificação", "educacao", "capacitação", "formação", "conhecimento"]
    };

    const palavrasChaveProblematica = {
        "qualificação": ["qualificação", "capacitação", "educacao", "formação", "conhecimento", "técnico"],
        "oportunidades": ["oportunidade", "experiência", "primeiro emprego", "entrada", "acesso"],
        "desigualdade": ["desigualdade", "acesso", "rede", "diferença", "inclusão"]
    };

    // CRITÉRIO 1: RELAÇÃO COM O TEMA
    function avaliarRelacaoTema() {
        let score = 0;
        let relacoesEncontradas = 0;

        for (let i = 0; i < intervencoes.length; i++) {
            const intervencao = intervencoes[i];
            const texto = (intervencao.nome + " " + intervencao.descricao + " " + intervencao.categorias).toLowerCase();

            // Verifica se há palavras-chave relacionadas a emprego e juventude
            if (texto.includes("emprego") || texto.includes("trabalho") || texto.includes("contratação")) {
                relacoesEncontradas++;
            }
            if (texto.includes("jovem") || texto.includes("juventude")) {
                relacoesEncontradas++;
            }
        }

        if (relacoesEncontradas >= 5) score = 2; // Todas 3 com relação clara
        else if (relacoesEncontradas >= 2) score = 1; // Relação parcial
        else score = 0;

        return score;
    }

    // CRITÉRIO 2: COMBATE À PROBLEMÁTICA
    function avaliarCombateProblematica() {
        const problematicaLower = problematica.nome.toLowerCase();
        let score = 0;
        let ataques = 0;

        for (let i = 0; i < intervencoes.length; i++) {
            const intervencao = intervencoes[i];
            const texto = (intervencao.nome + " " + intervencao.descricao + " " + intervencao.categorias).toLowerCase();

            if (problematicaLower.includes("qualificação")) {
                if (texto.includes("qualificação") || texto.includes("capacitação") || texto.includes("educacao") || 
                    texto.includes("formação") || texto.includes("técnico") || texto.includes("cursos") || texto.includes("conhecimento")) {
                    ataques++;
                }
            } else if (problematicaLower.includes("oportunidade") || problematicaLower.includes("primeiro emprego")) {
                if (texto.includes("emprego") || texto.includes("experiência") || texto.includes("estágio") || 
                    texto.includes("oportunidade") || texto.includes("contratação") || texto.includes("aprendiz")) {
                    ataques++;
                }
            } else if (problematicaLower.includes("desigualdade") || problematicaLower.includes("acesso")) {
                if (texto.includes("acesso") || texto.includes("inclusão") || texto.includes("rede") || 
                    texto.includes("parceria") || texto.includes("plataforma") || texto.includes("amplia")) {
                    ataques++;
                }
            }
        }

        if (ataques >= 2) score = 2; // Ataque direto
        else if (ataques >= 1) score = 1; // Ajuda parcial
        else score = 0;

        return score;
    }

    // CRITÉRIO 3: EFETIVIDADE
    function avaliarEfetividade() {
        let score = 0;
        let impactoTotal = 0;

        for (let i = 0; i < intervencoes.length; i++) {
            impactoTotal += intervencoes[i].impacto || 5;
        }

        const impactoMedio = impactoTotal / 3;

        if (impactoMedio >= 7.5) score = 2; // Alto potencial
        else if (impactoMedio >= 6) score = 1; // Moderado
        else score = 0; // Baixo

        return score;
    }

    // CRITÉRIO 4: COMPLEMENTARIDADE
    function avaliarComplementaridade() {
        let score = 0;
        let categoriasCombinadas = new Set();

        for (let i = 0; i < intervencoes.length; i++) {
            const categorias = (intervencoes[i].categorias || "").split(",");
            categorias.forEach(cat => categoriasCombinadas.add(cat.trim()));
        }

        // Verifica se as categorias são diferentes (complementaridade)
        let categoriasUnicas = 0;
        intervencoes.forEach(i => {
            const cats = (i.categorias || "").split(",").length;
            categoriasUnicas += cats;
        });

        const mediaCategoriasUniques = categoriasUnicas / 3;

        // Verifica se há repetição excessiva
        let nomesSimilares = 0;
        for (let i = 0; i < intervencoes.length; i++) {
            for (let j = i + 1; j < intervencoes.length; j++) {
                const palavras1 = intervencoes[i].nome.toLowerCase().split(" ");
                const palavras2 = intervencoes[j].nome.toLowerCase().split(" ");
                const intersecao = palavras1.filter(p => palavras2.includes(p));
                if (intersecao.length >= 2) nomesSimilares++;
            }
        }

        if (nomesSimilares === 0 && categoriasCombinadas.size >= 4) score = 2; // Bem complementares
        else if (nomesSimilares <= 1 && categoriasCombinadas.size >= 3) score = 1; // Alguma complementaridade
        else score = 0; // Desconexas ou repetitivas

        return score;
    }

    // CRITÉRIO 5: VIABILIDADE
    function avaliarViabilidade() {
        let score = 0;
        let viabilidadeTotal = 0;

        for (let i = 0; i < intervencoes.length; i++) {
            viabilidadeTotal += intervencoes[i].viabilidade || 5;
        }

        const viabilidadeMedia = viabilidadeTotal / 3;

        if (viabilidadeMedia >= 7.5) score = 2; // Altamente viável
        else if (viabilidadeMedia >= 6) score = 1; // Possível com dificuldades
        else score = 0; // Muito difícil

        return score;
    }

    // Calcula todas as notas
    const relacao_tema = avaliarRelacaoTema();
    const combate_problematica = avaliarCombateProblematica();
    const efetividade = avaliarEfetividade();
    const complementaridade = avaliarComplementaridade();
    const viabilidade = avaliarViabilidade();

    const nota_final = Math.max(1, Math.min(10, relacao_tema + combate_problematica + efetividade + complementaridade + viabilidade));

    // Gera análise geral
    let analiseGeral = "";
    if (nota_final >= 9) {
        analiseGeral = "Estratégia excepcional. As três intervenções formam uma resposta extremamente coerente, abrangente, efetiva e viável para a problemática e o tema.";
    } else if (nota_final >= 7) {
        analiseGeral = "Boa estratégia. As intervenções apresentam boa relação com o problema e formam uma solução relativamente consistente.";
    } else if (nota_final >= 5) {
        analiseGeral = "Estratégia razoável. Existem boas ideias, mas a estratégia possui limitações importantes.";
    } else if (nota_final >= 3) {
        analiseGeral = "Estratégia fraca. Existem algumas relações, mas a solução é pouco adequada.";
    } else {
        analiseGeral = "Estratégia muito fraca. As intervenções possuem pouca relação com o problema.";
    }

    // Identifica pontos fortes e fracos
    const pontos_fortes = [];
    const pontos_fracos = [];

    if (relacao_tema === 2) pontos_fortes.push("Todas as intervenções possuem relação clara com o tema");
    if (combate_problematica === 2) pontos_fortes.push("As intervenções atacam diretamente a problemática");
    if (efetividade === 2) pontos_fortes.push("Alto potencial de impacto e resultados");
    if (complementaridade === 2) pontos_fortes.push("As intervenções se complementam formando uma estratégia integrada");
    if (viabilidade === 2) pontos_fortes.push("Todas as intervenções são realisticamente aplicáveis");

    if (relacao_tema === 0) pontos_fracos.push("Intervenções com pouca relação com o tema");
    if (combate_problematica === 0) pontos_fracos.push("As intervenções não atacam diretamente a problemática");
    if (efetividade === 0) pontos_fracos.push("Baixo potencial de impacto e mudança");
    if (complementaridade === 0) pontos_fracos.push("Intervenções desconectadas ou repetitivas");
    if (viabilidade === 0) pontos_fracos.push("Dificuldade significativa de implementação");

    // Sugestão de melhoria
    let sugestao = "Considere ";
    if (combate_problematica < 2) {
        sugestao += "substituir uma intervenção para melhor abordar a problemática específica. ";
    }
    if (complementaridade < 2) {
        sugestao += "diversificar as intervenções para formarem uma estratégia mais integrada. ";
    }
    if (viabilidade < 2) {
        sugestao += "avaliar a viabilidade de implementação com recursos reais. ";
    }
    if (sugestao === "Considere ") {
        sugestao = "A estratégia está bem construída. Continue explorando diferentes combinações.";
    } else {
        sugestao += "Isso pode elevar significativamente a qualidade da estratégia.";
    }

    return {
        nota_final,
        criterios: {
            relacao_tema: {
                nota: relacao_tema,
                justificativa: relacao_tema === 2 ? "As três intervenções possuem relação clara e relevante com o tema de desemprego e qualificação de jovens." :
                               relacao_tema === 1 ? "As intervenções possuem alguma relação, mas a conexão é parcial ou indireta com o tema." :
                               "As intervenções praticamente não possuem relação com o tema."
            },
            combate_problematica: {
                nota: combate_problematica,
                justificativa: combate_problematica === 2 ? "As intervenções atacam diretamente uma ou mais causas importantes da problemática." :
                              combate_problematica === 1 ? "As intervenções ajudam parcialmente a enfrentar a problemática." :
                              "As intervenções não atacam diretamente a problemática."
            },
            efetividade: {
                nota: efetividade,
                justificativa: efetividade === 2 ? "Alto potencial de impacto. Se implementadas, as intervenções poderiam produzir resultados positivos significativos." :
                              efetividade === 1 ? "Impacto moderado. As intervenções podem gerar alguma mudança, mas com limitações." :
                              "Baixo potencial de impacto prático."
            },
            complementaridade: {
                nota: complementaridade,
                justificativa: complementaridade === 2 ? "As três intervenções se complementam e formam uma estratégia integrada e bem organizada." :
                              complementaridade === 1 ? "Existe alguma conexão entre elas, mas a estratégia poderia ser melhor organizada." :
                              "As intervenções são desconectadas, repetitivas ou contraditórias."
            },
            viabilidade: {
                nota: viabilidade,
                justificativa: viabilidade === 2 ? "Realisticamente aplicável dentro de um contexto adequado com recursos planejados." :
                              viabilidade === 1 ? "Possível, mas apresenta dificuldades relevantes de implementação." :
                              "Muito difícil ou praticamente inviável de ser implementada."
            }
        },
        analise_geral: analiseGeral,
        pontos_fortes,
        pontos_fracos,
        sugestao_melhoria: sugestao
    };
}

// Rota para avaliar uma rodada
app.post("/api/avaliacao", (req, res) => {
    const { rodadaId } = req.body;

    if (!rodadaId) {
        return res.status(400).json({ erro: "ID da rodada é obrigatório." });
    }

    const rodada = db.prepare(`
        SELECT
            r.id,
            t.nome AS tema,
            t.descricao AS descricao_tema,
            p.nome AS problematica,
            p.descricao AS descricao_problematica,
            r.intervencao_1,
            r.intervencao_2,
            r.intervencao_3
        FROM rodadas r
        JOIN temas t ON t.id = r.tema_id
        JOIN problematicas p ON p.id = r.problematica_id
        WHERE r.id = ?
    `).get(rodadaId);

    if (!rodada) {
        return res.status(404).json({ erro: "Rodada não encontrada." });
    }

    const intervencoes = db.prepare(`
        SELECT id, nome, descricao, categorias, impacto, viabilidade
        FROM intervencoes
        WHERE id IN (?, ?, ?)
    `).all(rodada.intervencao_1, rodada.intervencao_2, rodada.intervencao_3);

    if (intervencoes.length !== 3) {
        return res.status(404).json({ erro: "Intervenções não encontradas." });
    }

    const avaliacao = avaliarEstrategia(
        { nome: rodada.tema, descricao: rodada.descricao_tema },
        { nome: rodada.problematica, descricao: rodada.descricao_problematica },
        intervencoes
    );

    // Atualiza a rodada com a avaliação
    db.prepare(`
        UPDATE rodadas
        SET nota = ?, analise = ?
        WHERE id = ?
    `).run(avaliacao.nota_final, JSON.stringify(avaliacao), rodadaId);

    res.json(avaliacao);
});

app.use((req, res) => {
    res.sendFile(path.join(publicDir, "index.html"));
});

app.listen(PORT, () => {
    console.log(`Jogo de Intervenção rodando em http://localhost:${PORT}`);
    console.log(`Banco SQLite: ${databasePath}`);
});

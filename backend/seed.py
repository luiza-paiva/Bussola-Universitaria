from pathlib import Path
import sys

BACKEND_DIR = str(Path(__file__).resolve().parent)
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from database import Base, SessionLocal, engine
import models


def upsert_usuario(db, email, **kwargs):
    existente = db.query(models.Usuario).filter_by(email=email).first()
    if existente:
        for chave, valor in kwargs.items():
            setattr(existente, chave, valor)
        db.commit()
        db.refresh(existente)
        return existente
    novo = models.Usuario(email=email, **kwargs)
    db.add(novo)
    db.commit()
    db.refresh(novo)
    return novo


def upsert_grupo(db, sigla, **kwargs):
    existente = db.query(models.GrupoPesquisa).filter_by(sigla=sigla).first()
    if existente:
        for chave, valor in kwargs.items():
            setattr(existente, chave, valor)
        db.commit()
        db.refresh(existente)
        return existente
    novo = models.GrupoPesquisa(sigla=sigla, **kwargs)
    db.add(novo)
    db.commit()
    db.refresh(novo)
    return novo


def upsert_noticia(db, titulo, **kwargs):
    existente = db.query(models.Noticia).filter_by(titulo=titulo).first()
    if existente:
        for chave, valor in kwargs.items():
            setattr(existente, chave, valor)
        db.commit()
        db.refresh(existente)
        return existente
    novo = models.Noticia(titulo=titulo, **kwargs)
    db.add(novo)
    db.commit()
    db.refresh(novo)
    return novo


def run_seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # 1. Docentes (Fulano, Ciclana, Beltrano, Deltrano) e Discentes
        fulano = upsert_usuario(
            db,
            email="coordenacao@ufpi.edu.br",
            nome="Prof. Dr. Fulano de Tal (Coordenação)",
            senha_hash="hash_admin123",
            perfil="coordenador",
            bio=(
                "Doutor em Ciência da Computação e atual coordenador do curso de Sistemas de Informação "
                "no CSHNB/UFPI. Atua nas linhas de Engenharia de Software, Arquitetura de Sistemas Web "
                "e Governança de Tecnologia da Informação, orientando projetos de PIBIC e TCC."
            ),
            lattes_url="http://lattes.cnpq.br/1000000000000001",
        )

        ciclana = upsert_usuario(
            db,
            email="ciclana.silva@ufpi.edu.br",
            nome="Profa. Dra. Ciclana Silva",
            senha_hash="hash_docente123",
            perfil="docente",
            bio=(
                "Doutora em Inteligência Computacional e docente efetiva do curso de Sistemas de Informação. "
                "Coordena pesquisas aplicadas em Aprendizado de Máquina, Processamento de Linguagem Natural "
                "e Mineração de Dados Educacionais voltados à redução da evasão universitária."
            ),
            lattes_url="http://lattes.cnpq.br/1000000000000002",
        )

        beltrano = upsert_usuario(
            db,
            email="beltrano.souza@ufpi.edu.br",
            nome="Prof. Dr. Beltrano Souza",
            senha_hash="hash_docente123",
            perfil="docente",
            bio=(
                "Doutor em Engenharia Elétrica e Computação, responsável pelas disciplinas de Redes de "
                "Computadores e Sistemas Embarcados. Desenvolve soluções de Internet das Coisas (IoT), "
                "monitoramento ambiental e computação distribuída de baixo consumo energético."
            ),
            lattes_url="http://lattes.cnpq.br/1000000000000003",
        )

        deltrana = upsert_usuario(
            db,
            email="deltrana.costa@ufpi.edu.br",
            nome="Profa. Ma. Deltrana Costa",
            senha_hash="hash_docente123",
            perfil="docente",
            bio=(
                "Mestra em Ciência de Dados e Banco de Dados. Ministra disciplinas de Modelagem de Dados, "
                "Engenharia Analítica e Visualização da Informação, liderando projetos de extensão com "
                "dados abertos governamentais e indicadores regionais."
            ),
            lattes_url="http://lattes.cnpq.br/1000000000000004",
        )

        discente1 = upsert_usuario(
            db,
            email="luiza.paiva@ufpi.edu.br",
            nome="Luiza Paiva",
            senha_hash="hash_123456",
            perfil="discente",
            bio="Discente de Sistemas de Informação, interessada em Redes e Avaliação de Desempenho.",
        )

        discente2 = upsert_usuario(
            db,
            email="victor@ufpi.edu.br",
            nome="Victor",
            senha_hash="hash_123456",
            perfil="discente",
            bio="Discente de Sistemas de Informação, foco em Engenharia de Software.",
        )

        # 2. Grupos de Pesquisa (com professores fictícios e quantidade de membros)
        grupos_iniciais = [
            {
                "nome": "Laboratório de Sistemas Distribuídos e Redes",
                "sigla": "LSDR",
                "area_codigo": "sd",
                "area_label": "Sistemas Distribuídos",
                "status_vagas": "Vagas abertas",
                "descricao": (
                    "Equipe composta por 12 membros (2 docentes e 10 discentes de graduação). "
                    "Desenvolve pesquisas em avaliação de desempenho, redes de computadores, "
                    "tolerância a falhas e computação em nuvem."
                ),
                "contato_email": "lsdr@ufpi.edu.br",
                "lattes_url": "http://dgp.cnpq.br/dgp/espelhogrupo/1001",
                "coordenador_id": beltrano.id,
            },
            {
                "nome": "Núcleo de Engenharia de Software Aplicada",
                "sigla": "NESA",
                "area_codigo": "es",
                "area_label": "Engenharia de Software",
                "status_vagas": "Seleção em breve",
                "descricao": (
                    "Equipe composta por 15 membros (3 docentes e 12 discentes). Foco em arquitetura "
                    "de sistemas web, engenharia de requisitos, testes automatizados, DevOps e "
                    "qualidade de software em projetos institucionais."
                ),
                "contato_email": "nesa@ufpi.edu.br",
                "lattes_url": "http://dgp.cnpq.br/dgp/espelhogrupo/1002",
                "coordenador_id": fulano.id,
            },
            {
                "nome": "Grupo de Inteligência Artificial e Aprendizado",
                "sigla": "GIAA",
                "area_codigo": "ia",
                "area_label": "Inteligência Artificial",
                "status_vagas": "Vagas abertas",
                "descricao": (
                    "Equipe composta por 9 membros (1 docente e 8 discentes). Dedicado a estudos em "
                    "aprendizado de máquina, processamento de linguagem natural, visão computacional "
                    "e modelos preditivos aplicados à educação e saúde."
                ),
                "contato_email": "giaa@ufpi.edu.br",
                "lattes_url": "http://dgp.cnpq.br/dgp/espelhogrupo/1003",
                "coordenador_id": ciclana.id,
            },
            {
                "nome": "Laboratório de Internet das Coisas e Sistemas Embarcados",
                "sigla": "LIoT",
                "area_codigo": "iot",
                "area_label": "Internet of Things",
                "status_vagas": "Vagas abertas",
                "descricao": (
                    "Equipe composta por 11 membros (2 docentes e 9 discentes). Prototipagem com "
                    "microcontroladores, automação inteligente, agricultura de precisão e protocolos "
                    "de comunicação de baixo consumo."
                ),
                "contato_email": "liot@ufpi.edu.br",
                "lattes_url": "http://dgp.cnpq.br/dgp/espelhogrupo/1004",
                "coordenador_id": beltrano.id,
            },
            {
                "nome": "Núcleo de Ciência de Dados e Engenharia Analítica",
                "sigla": "NCDEA",
                "area_codigo": "dados",
                "area_label": "Ciência de Dados",
                "status_vagas": "Sem vagas no momento",
                "descricao": (
                    "Equipe composta por 8 membros (1 docente e 7 discentes). Análise exploratória de "
                    "dados públicos, construção de pipelines ETL, painéis interativos e estatística "
                    "aplicada à gestão acadêmica."
                ),
                "contato_email": "ncdea@ufpi.edu.br",
                "lattes_url": "http://dgp.cnpq.br/dgp/espelhogrupo/1005",
                "coordenador_id": deltrana.id,
            },
        ]

        for g in grupos_iniciais:
            sigla = g["sigla"]
            dados_g = {k: v for k, v in g.items() if k != "sigla"}
            upsert_grupo(db, sigla, **dados_g)

        # 3. Notícias com descrições detalhadas
        noticias_iniciais = [
            {
                "titulo": "Edital PIBIC 2026/2027 Aberto",
                "resumo": (
                    "Estão abertas as inscrições para o Programa Institucional de Bolsas de Iniciação "
                    "Científica (PIBIC e PIBITI) referentes ao ciclo 2026/2027. Os discentes interessados "
                    "devem procurar os professores orientadores dos grupos de pesquisa até o dia 25 para "
                    "definir o plano de trabalho e anexar o histórico escolar atualizado."
                ),
                "conteudo_completo": (
                    "Os discentes interessados devem procurar os orientadores credenciados para submissão "
                    "via sistema institucional, anexando plano de trabalho, currículo Lattes e histórico."
                ),
                "tem_anexo": True,
                "anexo_url": "https://ufpi.br/editais-pibic-2026.pdf",
                "autor_id": fulano.id,
            },
            {
                "titulo": "Inscrições para Monitoria Acadêmica",
                "resumo": (
                    "A coordenação divulgou o quadro de vagas remuneradas e voluntárias para monitoria nas "
                    "disciplinas de Algoritmos, Estrutura de Dados, Banco de Dados e Engenharia de Software. "
                    "Podem se inscrever alunos que já cursaram a disciplina com média igual ou superior a 7,0 "
                    "e tenham disponibilidade de 12 horas semanais para atendimento aos colegas."
                ),
                "conteudo_completo": (
                    "Confira os pré-requisitos, valores das bolsas e datas das provas de seleção no mural "
                    "da coordenação do curso."
                ),
                "tem_anexo": False,
                "autor_id": fulano.id,
            },
            {
                "titulo": "Cronograma de Defesa de TCC I e TCC II",
                "resumo": (
                    "Foram publicadas as datas oficiais para entrega da versão prévia da monografia, "
                    "indicação dos membros da banca examinadora e realização das defesas públicas de TCC I "
                    "e TCC II deste semestre letivo. O envio do termo de aceite assinado pelo orientador "
                    "deve ser protocolado com no mínimo 15 dias de antecedência da data agendada."
                ),
                "conteudo_completo": (
                    "O envio do termo de aceite do orientador e da monografia em PDF deve ser protocolado "
                    "com 15 dias de antecedência junto à coordenação."
                ),
                "tem_anexo": True,
                "anexo_url": "https://ufpi.br/calendario-tcc.pdf",
                "autor_id": fulano.id,
            },
            {
                "titulo": "VIII Semana Acadêmica de Sistemas de Informação",
                "resumo": (
                    "A comissão organizadora convida toda a comunidade acadêmica para participar da VIII "
                    "Semana Acadêmica de Sistemas de Informação do CSHNB. A programação inclui minicursos "
                    "práticos de desenvolvimento web e ciência de dados, palestras com egressos atuantes no "
                    "mercado, mostra de iniciação científica e certificação de 30 horas complementares."
                ),
                "conteudo_completo": (
                    "O evento contará com palestras de egressos, workshops de desenvolvimento web e "
                    "certificação de 30 horas complementares para participantes credenciados."
                ),
                "tem_anexo": False,
                "autor_id": ciclana.id,
            },
        ]

        for n in noticias_iniciais:
            titulo = n["titulo"]
            dados_n = {k: v for k, v in n.items() if k != "titulo"}
            upsert_noticia(db, titulo, **dados_n)

        # 4. Fórum e FAQ
        topicos_iniciais = [
            {
                "titulo": "Como funciona o aproveitamento de horas complementares?",
                "descricao": "Certificados de eventos online contam para a carga horária complementar do curso?",
                "autor_id": discente1.id,
                "anonimo": False,
                "resposta": "Sim, desde que possuam carga horária especificada e código de validação emitido pela instituição organizadora.",
                "autor_resposta_id": fulano.id,
            },
            {
                "titulo": "Qual o prazo para solicitar trancamento parcial de disciplina?",
                "descricao": "Gostaria de saber até quando posso trancar uma optativa sem prejuízo no IRA.",
                "autor_id": discente2.id,
                "anonimo": False,
                "resposta": "O trancamento parcial pode ser solicitado diretamente no SIGAA até a data limite prevista no Calendário Universitário (geralmente antes da segunda avaliação).",
                "autor_resposta_id": fulano.id,
            },
            {
                "titulo": "Preciso ter cursado Estrutura de Dados para entrar em iniciação científica?",
                "descricao": "Estou no 3º período e tenho interesse nos laboratórios de IA e IoT, mas ainda estou cursando ED.",
                "autor_id": discente1.id,
                "anonimo": True,
                "resposta": "Não é obrigatório ter concluído todas as disciplinas do núcleo básico. Entre em contato com o coordenador do grupo para conversar sobre o plano de trabalho.",
                "autor_resposta_id": ciclana.id,
            },
            {
                "titulo": "Como validar estágio não obrigatório como atividade complementar?",
                "descricao": "Realizo estágio na área de desenvolvimento web há 6 meses. Quais documentos preciso anexar?",
                "autor_id": discente2.id,
                "anonimo": False,
                "resposta": "Anexe o Termo de Compromisso de Estágio assinado e a declaração de conclusão/carga horária emitida pela empresa concedente.",
                "autor_resposta_id": fulano.id,
            },
        ]

        for item in topicos_iniciais:
            existente = db.query(models.TopicoForum).filter_by(titulo=item["titulo"]).first()
            if not existente:
                topico = models.TopicoForum(
                    titulo=item["titulo"],
                    descricao=item["descricao"],
                    autor_id=item["autor_id"],
                    anonimo=item["anonimo"],
                )
                db.add(topico)
                db.commit()
                db.refresh(topico)

                if item.get("resposta"):
                    resp = models.RespostaForum(
                        conteudo=item["resposta"],
                        topico_id=topico.id,
                        autor_id=item["autor_resposta_id"],
                    )
                    db.add(resp)
                    db.commit()

        print("Seed atualizado com sucesso!")
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()
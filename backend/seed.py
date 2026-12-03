from pathlib import Path
import sys

BACKEND_DIR = str(Path(__file__).resolve().parent)
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from database import Base, SessionLocal, engine
import models


def run_seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # 1. Usuários
        if db.query(models.Usuario).count() == 0:
            coord = models.Usuario(
                nome="Prof. Coordenação",
                email="coordenacao@universidade.edu.br",
                senha_hash="hash_admin123",
                perfil="coordenador",
                bio="Coordenação do curso de Sistemas de Informação.",
            )
            discente1 = models.Usuario(
                nome="Luiza Paiva",
                email="luiza.paiva@universidade.edu.br",
                senha_hash="hash_123456",
                perfil="discente",
                bio="Discente de Sistemas de Informação, interessada em Redes e Avaliação de Desempenho.",
            )
            discente2 = models.Usuario(
                nome="Victor",
                email="victor@universidade.edu.br",
                senha_hash="hash_123456",
                perfil="discente",
                bio="Discente de Sistemas de Informação, foco em Engenharia de Software.",
            )
            db.add_all([coord, discente1, discente2])
            db.commit()
            db.refresh(coord)
            db.refresh(discente1)
        else:
            coord = db.query(models.Usuario).filter_by(perfil="coordenador").first()
            discente1 = db.query(models.Usuario).filter_by(perfil="discente").first()

        # 2. Grupos de Pesquisa
        if db.query(models.GrupoPesquisa).count() == 0:
            grupos = [
                models.GrupoPesquisa(
                    nome="Laboratório de Sistemas Distribuídos e Redes",
                    sigla="LSDR",
                    area_codigo="sd",
                    area_label="Sistemas Distribuídos",
                    status_vagas="Vagas abertas",
                    descricao="Pesquisa em avaliação de desempenho, redes de computadores e computação em nuvem.",
                    contato_email="lsdr@universidade.edu.br",
                    coordenador_id=coord.id if coord else None,
                ),
                models.GrupoPesquisa(
                    nome="Núcleo de Engenharia de Software Aplicada",
                    sigla="NESA",
                    area_codigo="es",
                    area_label="Engenharia de Software",
                    status_vagas="Seleção em breve",
                    descricao="Desenvolvimento de sistemas web, arquitetura de software e qualidade de código.",
                    contato_email="nesa@universidade.edu.br",
                    coordenador_id=coord.id if coord else None,
                ),
            ]
            db.add_all(grupos)
            db.commit()

        # 3. Notícias
        if db.query(models.Noticia).count() == 0:
            noticias = [
                models.Noticia(
                    titulo="Edital PIBIC 2026/2027 Aberto",
                    resumo="Submissão de planos de trabalho para iniciação científica até o final do mês.",
                    conteudo_completo="Os discentes interessados devem procurar os orientadores credenciados para submissão via sistema institucional.",
                    tem_anexo=True,
                    anexo_url="/editais/pibic-2026.pdf",
                    autor_id=coord.id if coord else None,
                ),
                models.Noticia(
                    titulo="Inscrições para Monitoria Acadêmica",
                    resumo="Vagas remuneradas e voluntárias para disciplinas do ciclo básico.",
                    conteudo_completo="Confira os pré-requisitos e datas das provas de seleção no mural da coordenação.",
                    tem_anexo=False,
                    autor_id=coord.id if coord else None,
                ),
            ]
            db.add_all(noticias)
            db.commit()

        # 4. Fórum / Dúvidas
        if db.query(models.TopicoForum).count() == 0 and discente1:
            topico = models.TopicoForum(
                titulo="Como funciona o aproveitamento de horas complementares?",
                descricao="Certificados de eventos online contam para a carga horária complementar do curso?",
                autor_id=discente1.id,
            )
            db.add(topico)
            db.commit()
            db.refresh(topico)

            if coord:
                resposta = models.RespostaForum(
                    conteudo="Sim, desde que possuam carga horária especificada e código de validação emitido pela instituição organizadora.",
                    topico_id=topico.id,
                    autor_id=coord.id,
                )
                db.add(resposta)
                db.commit()

        print("Seed concluído com sucesso!")
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()
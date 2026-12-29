"""Verificação local e prévia do Banco para as sessões remotas do Antigravity."""
import argparse
import json
import subprocess
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BANCO = "dados/banco.json"


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True).strip()


def indice(banco):
    itens = {}
    for q in banco["questoes"]:
        chave = q["id"]
        if not chave or chave in itens:
            raise ValueError(f"ID ausente ou duplicado: {chave!r}")
        if not isinstance(q["o"], list) or len(q["o"]) != 5:
            raise ValueError(f"{chave}: esperadas cinco alternativas")
        itens[chave] = (q["prova"], q["num"], q["gabarito_original"])
    if not itens:
        raise ValueError("Banco vazio")
    return itens


def verificar(base):
    ref = git("rev-parse", "--verify", "--end-of-options", base + "^{commit}")
    anterior = indice(json.loads(git("show", f"{ref}:{BANCO}")))
    atual = indice(json.loads((ROOT / BANCO).read_text(encoding="utf-8")))
    for chave, dados in anterior.items():
        if atual.get(chave) != dados:
            raise ValueError(f"{chave}: remoção ou mudança de ID, prova, número ou gabarito original")
    print(f"Base {ref[:12]} · {len(atual)} questões · {len(atual)-len(anterior)} novas")
    print("Estrutura e identificadores conferidos. A revisão de conteúdo é separada.")


class Previa(SimpleHTTPRequestHandler):
    # Use a mesma tradução de URL do servidor e restrinja a prévia ao app.
    def send_head(self):
        arq = Path(self.translate_path(self.path))
        if arq == ROOT:
            arq = ROOT / "index.html"
            self.path = "/index.html"
        if arq not in self.server.arquivos or arq.resolve() != arq or not arq.is_file():
            self.send_error(404)
            return None
        return super().send_head()


def servir():
    nomes = git("ls-files", "-z", "--", "*.html", "*.css", "*.js", "*.webmanifest",
                "*.svg", "*.webp", "*.png", "dados").split("\0")
    arquivos = {ROOT / nome for nome in nomes if (nome and "/" not in nome) or
                nome.startswith(("dados/", "pag/"))}
    arquivos = {p for p in arquivos if not any(t.startswith(".") for t in p.relative_to(ROOT).parts)}
    with ThreadingHTTPServer(("127.0.0.1", 8000), partial(Previa, directory=str(ROOT))) as server:
        server.arquivos = arquivos
        print("Prévia em http://localhost:8000/", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="HEAD", help="Commit anterior às edições")
    parser.add_argument("--servir", action="store_true", help="Abrir prévia local")
    args = parser.parse_args()
    if args.servir:
        servir()
    else:
        verificar(args.base)

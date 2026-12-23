# Configurador Fly 62
Estudo visual em 3D ao vivo, com a organização do configurador da Porsche.

- Abrir: `npm run preview` nesta pasta (ou `npm run dev` para editar) e entrar em http://127.0.0.1:8470
- Gerar para publicar: `npm run build` (sai em `dist/`, site estático; precisa de servidor, não abre com dois cliques)
- `src/opcoes.js`: catálogo (cores, materiais, equipamentos). `src/cena.js`: câmeras (`VISTAS`) e controle 3D. `src/materiais.js`: aparência das peças. `src/ceu.js` e `src/agua.js`: cenários.
- Refazer o 3D depois de mudar o modelo: `scripts/exportar_web.py` no Mac mini e `scripts/empacotar_web.sh pasta`.
- Motorização e dados técnicos: https://azimutyachts.com/en/yachts/fly/fly-62/ (23/12/2026). Nomes de cores e acabamentos são ilustrativos: a cartela oficial não é publicada.
- Uso comercial depende de autorização: o nome e o logotipo no costado são da Azimut.
- Publicação: cada envio para a branch `main` atualiza o site no GitHub Pages (`.github/workflows/publicar.yml`).

Estudo visual independente, sem vínculo com a Azimut Yachts.

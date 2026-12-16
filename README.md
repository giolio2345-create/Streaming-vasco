# CineLink — Central de mídia modular

## Requisitos
- Node.js 20.19+ (ou versão LTS compatível com Vite 6)
- npm
- Navegador moderno

## Instalação
```bash
npm install
npm run dev
```
Abra o endereço local mostrado pelo Vite (normalmente http://localhost:5173).

## Build de produção
```bash
npm run build
npm run preview
```

## Testar o add-on de demonstração
1. Abra a aba **Add-ons**.
2. O catálogo inicial já aparece na interface.
3. Adicione `/addons/demo-manifest.json` para testar o carregamento de manifesto.
4. Vá a Descobrir e abra Big Buck Bunny. Selecione a fonte MP4 para testar o player.

O vídeo de exemplo é um arquivo público de demonstração hospedado no Google Cloud sample bucket. Troque por mídia que você tenha autorização para transmitir.

## TMDB
1. Crie uma chave de API em https://www.themoviedb.org/settings/api.
2. Copie `.env.example` para `.env`.
3. Defina `VITE_TMDB_API_KEY=sua_chave`.
4. Reinicie `npm run dev`.

A chave VITE_* fica exposta no bundle do navegador. Para um produto público, implemente um backend/proxy que proteja credenciais e aplique cache/limites.

## Contrato de manifesto
Veja `public/addons/demo-manifest.json`. Estrutura mínima:
- `id`, `name`, `version`, `description`
- `catalogs[]`: cada catálogo tem `id`, `type`, `name`, `items[]`
- cada item pode conter `id`, `title`, `type`, `year`, `genres`, `rating`, `poster`, `backdrop`, `overview`, `cast`, `streams[]`
- cada stream tem `name`, `url`, `type` (`mp4` ou `hls`) e opcionalmente `subtitles[]`.

Add-ons remotos precisam servir JSON com `Content-Type: application/json` e permitir CORS para a origem do CineLink. O app não executa JavaScript fornecido por add-ons; ele apenas interpreta dados JSON. Use URLs HTTPS confiáveis.

## Limitações e próximos passos de produção
- O estado fica no LocalStorage do navegador; não sincroniza entre dispositivos.
- A busca TMDB usa o endpoint de pesquisa multi e retorna metadados; o app não consulta automaticamente créditos completos, temporadas ou streams.
- A reprodução depende de URL direta acessível por CORS e permissões do servidor de mídia. Alguns HLS podem não permitir reprodução no navegador.
- O seletor de legenda aceita VTT e SRT local; o SRT é convertido para VTT no navegador. Streams remotos podem fornecer `subtitles` no manifesto, mas a interface atual oferece upload local de legenda.
- Em produção, valide manifestos com schema, restrinja protocolos/origens se necessário, trate URLs expiradas, use backend para proxy/caching e implemente autenticação/contas.

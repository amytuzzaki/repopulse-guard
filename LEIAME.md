![RepoPulse Guard](banner.svg)

[English](README.md) · [Como contribuir](CONTRIBUTING.md) · [Testes no GitHub](https://github.com/amytuzzaki/repopulse-guard/actions)

# RepoPulse Guard em português

Se você apagar um guia, o link no README pode quebrar mesmo que ninguém tenha editado o README. O RepoPulse Guard compara o projeto inteiro com um commit do Git e mostra quais links locais e variáveis de ambiente passaram a ter problemas.

## Instalar em outro projeto

Na raiz Git do outro projeto, com Node.js 24 ou superior, use a versão do GitHub. A instalação compila o código TypeScript.

```powershell
npm.cmd install --save-dev github:amytuzzaki/repopulse-guard#v0.1.0
npx.cmd repopulse-guard scan
npx.cmd repopulse-guard scan --base HEAD --json
```

Depois da publicação no registro npm, a alternativa é `npm.cmd install --save-dev repopulse-guard@0.1.0`. A análise ignora pastas chamadas `node_modules`. Para automatizar as verificações em pull requests, copie o [exemplo de GitHub Actions](README.md#github-actions) para `.github/workflows/guard.yml` no seu projeto.

## Demonstração no Windows

Com Git e Node.js 24 ou superior, abra o PowerShell em uma pasta onde deseja clonar o projeto. Se já estiver na pasta do projeto, use apenas os dois últimos comandos.

```powershell
git clone https://github.com/amytuzzaki/repopulse-guard.git
cd repopulse-guard
npm.cmd ci --ignore-scripts
node demo.mjs
```

A [demonstração](demo.mjs) cria um repositório temporário, apaga um guia e adiciona uma variável chamada APP_PORT. A primeira análise encontra duas falhas novas. Depois das correções, a segunda mostra zero. O link que já estava quebrado fica fora dos dois resultados. O programa remove a pasta temporária ao terminar.

## Analisar a cópia local

Se baixou o ZIP, extraia primeiro e execute `git init` na pasta extraída. O ZIP não inclui o histórico do Git.

```powershell
npm.cmd ci --ignore-scripts
npm.cmd run scan
npm.cmd test
```

A instalação usa o npm. Depois disso, a análise funciona offline. Para ver um alerta de exemplo, crie um arquivo chamado teste.md com o texto abaixo, salve e rode a análise novamente.

```md
[Guia](guia-inexistente.md)
```

O aviso broken-link indica o arquivo e a linha a corrigir. Apague o exemplo após o teste. Para missing-env, acrescente o nome seguido de = ao .env.example, sem credenciais.

## Comparar alterações

Em um repositório com pelo menos um commit, use `npm.cmd run scan -- --base HEAD`. O RepoPulse Guard ignora falhas que já existiam no mesmo arquivo para o mesmo destino, mesmo que a linha tenha mudado. Uma ocorrência extra conta como nova. Renomear o arquivo pode fazer um aviso antigo reaparecer.

Para verificar outro projeto, abra o PowerShell na raiz Git dele e execute `node "C:\caminho\repopulse-guard\src\cli.ts" scan`, ajustando o caminho. Acrescente `--json` para integrar com outras ferramentas.

A saída 0 significa que a análise passou, 1 indica problemas e 2 indica erro de execução. A análise não valida sites externos, âncoras nem nomes dinâmicos de variáveis. Consulte o [README](README.md) para os demais limites e instruções de contribuição.
